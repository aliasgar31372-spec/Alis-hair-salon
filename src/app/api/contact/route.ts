import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { contactFormSchema } from "@/lib/validation";
import { normalizeEmail, normalizePhone, sanitizeText } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { qualifyLeadWithGemini } from "@/lib/gemini";
import { sendOwnerLeadAlertEmail } from "@/lib/email";
import { syncLeadToGoogleSheets } from "@/lib/sheets";
import { triggerN8nWebhook } from "@/lib/n8n";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`contact:${ip}`, 8, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages submitted. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (parsed.data.website) {
      return NextResponse.json({ ok: true });
    }

    const fullName = sanitizeText(parsed.data.fullName, 120);
    const email = normalizeEmail(parsed.data.email);
    const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : null;
    const subject = sanitizeText(parsed.data.subject, 140);
    const message = sanitizeText(parsed.data.message, 2000);

    const dbReady = isDatabaseConfigured();
    const n8nConfigured = Boolean(process.env.N8N_WEBHOOK_URL?.trim());

    if (!dbReady && !n8nConfigured) {
      return NextResponse.json(
        {
          ok: true,
          previewMode: true,
          message:
            "Thank you for contacting Ali's Hair Salon. In preview mode, connect PostgreSQL and SMTP credentials to store and deliver messages.",
        },
        { status: 201 }
      );
    }

    let leadId: string | null = null;
    let createdAtIso = new Date().toISOString();

    if (dbReady) {
      try {
        await prisma.contactMessage.create({
          data: {
            fullName,
            email,
            phone,
            subject,
            message,
            contactConsent: true,
          },
        });
      } catch (dbErr) {
        console.error("[Contact POST] contactMessage.create failed:", dbErr);
      }
    }

    let qualification: Awaited<ReturnType<typeof qualifyLeadWithGemini>>;
    try {
      qualification = await qualifyLeadWithGemini({
        fullName,
        email,
        phone,
        message: `${subject}: ${message}`,
        source: "contact_form",
      });
    } catch (aiErr) {
      console.error("[Contact POST] qualifyLeadWithGemini failed:", aiErr);
      qualification = {
        requestedService: subject || "General Enquiry",
        preferredBarber: null,
        preferredDate: null,
        preferredTime: null,
        aiIntent: "inquiry",
        aiBookingInterest: false,
        aiSummary: message.slice(0, 240),
        aiRecommendedAction: "Follow up via email",
        scoreBookingIntent: 0,
        scoreDateClarity: 0,
        scoreServiceClarity: 0,
        scoreContactCompleteness: 0,
        scoreUrgency: 0,
        totalScore: 0,
        category: "cold",
      } as Awaited<ReturnType<typeof qualifyLeadWithGemini>>;
    }

    if (dbReady) {
      try {
        const lead = await prisma.lead.create({
          data: {
            source: "contact_form",
            fullName,
            email,
            phone,
            contactConsent: true,
            marketingOptIn: parsed.data.marketingOptIn,
            requestedService: qualification.requestedService,
            preferredBarber: qualification.preferredBarber,
            preferredDate: qualification.preferredDate,
            preferredTime: qualification.preferredTime,
            message: `${subject}\n\n${message}`,
            aiIntent: qualification.aiIntent,
            aiBookingInterest: qualification.aiBookingInterest,
            aiSummary: qualification.aiSummary,
            aiRecommendedAction: qualification.aiRecommendedAction,
            scoreBookingIntent: qualification.scoreBookingIntent,
            scoreDateClarity: qualification.scoreDateClarity,
            scoreServiceClarity: qualification.scoreServiceClarity,
            scoreContactCompleteness: qualification.scoreContactCompleteness,
            scoreUrgency: qualification.scoreUrgency,
            totalScore: qualification.totalScore,
            category: qualification.category,
          },
        });
        leadId = lead.id;
        createdAtIso = lead.createdAt.toISOString();
      } catch (dbErr) {
        console.error("[Contact POST] lead.create failed:", dbErr);
      }
    }

    const sideEffects: Promise<unknown>[] = [
      triggerN8nWebhook({
        event: "contact.submitted",
        timestamp: new Date().toISOString(),
        lead: { leadId, fullName, email, phone, subject, message, ...qualification },
      }),
    ];

    if (process.env.SMTP_HOST || process.env.EMAIL_SERVER) {
      sideEffects.push(
        sendOwnerLeadAlertEmail({
          leadId: leadId ?? "webhook-only",
          fullName,
          email,
          phone,
          subject,
          message,
          totalScore: qualification.totalScore,
          category: qualification.category,
          aiSummary: qualification.aiSummary,
        })
      );
    }

    if (dbReady) {
      sideEffects.push(
        syncLeadToGoogleSheets({
          leadId: leadId ?? "webhook-only",
          createdAt: createdAtIso,
          fullName,
          email,
          phone: phone || "",
          source: "contact_form",
          requestedService: qualification.requestedService || "",
          preferredBarber: qualification.preferredBarber || "",
          preferredDate: qualification.preferredDate || "",
          preferredTime: qualification.preferredTime || "",
          totalScore: qualification.totalScore,
          category: qualification.category,
          aiIntent: qualification.aiIntent,
          aiBookingInterest: qualification.aiBookingInterest,
          aiRecommendedAction: qualification.aiRecommendedAction,
          aiSummary: qualification.aiSummary,
          consent: "YES",
        })
      );
    }

    const results = await Promise.allSettled(sideEffects);
    results.forEach((res, idx) => {
      if (res.status === "rejected") {
        console.error(`[Contact POST] side effect ${idx} failed:`, res.reason);
      }
    });

    return NextResponse.json(
      {
        ok: true,
        message:
          "Thank you for reaching out. Our team has received your message and will respond via email.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Contact POST]", err);
    return NextResponse.json({ error: "Unable to send message right now." }, { status: 500 });
  }
}
