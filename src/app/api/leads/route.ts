import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { leadSubmissionSchema } from "@/lib/validation";
import { normalizeEmail, normalizePhone, sanitizeText } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { qualifyLeadWithGemini } from "@/lib/gemini";
import { syncLeadToGoogleSheets } from "@/lib/sheets";
import { triggerN8nWebhook } from "@/lib/n8n";
import { sendOwnerLeadAlertEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  // Optional shared secret validation when called externally by n8n or server automation
  const providedSecret = req.headers.get("x-webhook-secret");
  const expectedSecret = process.env.N8N_WEBHOOK_SECRET;
  const isAuthenticatedWebhook = Boolean(
    expectedSecret && providedSecret && providedSecret === expectedSecret
  );

  if (!isAuthenticatedWebhook) {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`leads:${ip}`, 10, 60_000 * 5);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again shortly." },
        { status: 429 }
      );
    }
  }

  try {
    const body = await req.json();
    const parsed = leadSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid lead submission.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    if (parsed.data.website) {
      return NextResponse.json({ ok: true });
    }

    const fullName = sanitizeText(parsed.data.fullName, 120);
    const email = normalizeEmail(parsed.data.email);
    const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : null;
    const requestedService = parsed.data.requestedService
      ? sanitizeText(parsed.data.requestedService, 120)
      : null;
    const preferredBarber = parsed.data.preferredBarber
      ? sanitizeText(parsed.data.preferredBarber, 120)
      : null;
    const preferredDate = parsed.data.preferredDate
      ? sanitizeText(parsed.data.preferredDate, 40)
      : null;
    const preferredTime = parsed.data.preferredTime
      ? sanitizeText(parsed.data.preferredTime, 40)
      : null;
    const message = parsed.data.message ? sanitizeText(parsed.data.message, 2000) : null;
    const source = sanitizeText(parsed.data.source || "website", 60);

    // Qualify with Gemini AI (or deterministic 100-pt rubric fallback)
    const qualification = await qualifyLeadWithGemini({
      fullName,
      email,
      phone,
      requestedService,
      preferredBarber,
      preferredDate,
      preferredTime,
      message,
      source,
    });

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          ok: true,
          previewMode: true,
          qualification,
          message:
            "Lead validated and scored. Connect PostgreSQL, Gemini, Google Sheets, and n8n environment variables for live sync.",
        },
        { status: 201 }
      );
    }

    // Duplicate detection within last 10 minutes
    const tenMinAgo = new Date(Date.now() - 10 * 60_000);
    const existingRecent = await prisma.lead.findFirst({
      where: {
        email,
        requestedService,
        createdAt: { gte: tenMinAgo },
      },
    });
    if (existingRecent) {
      return NextResponse.json({
        ok: true,
        duplicateDetected: true,
        leadId: existingRecent.id,
        category: existingRecent.category,
        totalScore: existingRecent.totalScore,
      });
    }

    const lead = await prisma.lead.create({
      data: {
        source,
        fullName,
        email,
        phone,
        contactConsent: true,
        marketingOptIn: parsed.data.marketingOptIn,
        requestedService: qualification.requestedService,
        preferredBarber: qualification.preferredBarber,
        preferredDate: qualification.preferredDate,
        preferredTime: qualification.preferredTime,
        message,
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

    const [sheetResult, n8nResult] = await Promise.all([
      syncLeadToGoogleSheets({
        leadId: lead.id,
        createdAt: lead.createdAt.toISOString(),
        fullName,
        email,
        phone: phone || "",
        source,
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
      }),
      isAuthenticatedWebhook
        ? Promise.resolve({ triggered: false })
        : triggerN8nWebhook({
            event: "lead.created",
            timestamp: new Date().toISOString(),
            lead: {
              leadId: lead.id,
              fullName,
              email,
              phone,
              source,
              contactConsent: true,
              ...qualification,
            },
          }),
      sendOwnerLeadAlertEmail({
        leadId: lead.id,
        fullName,
        email,
        phone,
        message,
        totalScore: qualification.totalScore,
        category: qualification.category,
        aiSummary: qualification.aiSummary,
      }),
    ]);

    await prisma.lead
      .update({
        where: { id: lead.id },
        data: {
          syncedToSheets: sheetResult.synced,
          sheetRowId: sheetResult.sheetRowId,
          n8nTriggered: n8nResult.triggered,
        },
      })
      .catch(() => {});

    return NextResponse.json(
      {
        ok: true,
        leadId: lead.id,
        category: qualification.category,
        totalScore: qualification.totalScore,
        syncedToSheets: sheetResult.synced,
        n8nTriggered: n8nResult.triggered,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Leads POST]", err);
    return NextResponse.json({ error: "Unable to process lead right now." }, { status: 500 });
  }
}
