import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { bookingRequestSchema } from "@/lib/validation";
import {
  generateBookingReference,
  getTodayTorontoDateString,
  normalizeEmail,
  normalizePhone,
  parseTorontoSlotToUtc,
  sanitizeText,
  TORONTO_TIMEZONE,
} from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { SEED_BARBERS, SEED_SERVICES } from "@/lib/constants";
import { qualifyLeadWithGemini } from "@/lib/gemini";
import { syncLeadToGoogleSheets } from "@/lib/sheets";
import { triggerN8nWebhook } from "@/lib/n8n";
import { sendBookingRequestEmails } from "@/lib/email";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`booking:${ip}`, 10, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = bookingRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please review your booking information.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    // Honeypot check
    if (parsed.data.website) {
      return NextResponse.json({ ok: true, referenceNumber: generateBookingReference() });
    }

    const fullName = sanitizeText(parsed.data.fullName, 120);
    const email = normalizeEmail(parsed.data.email);
    const phone = normalizePhone(parsed.data.phone);
    const instructions = parsed.data.instructions
      ? sanitizeText(parsed.data.instructions, 1000)
      : null;
    const preferredDate = parsed.data.preferredDate;
    const preferredTime = parsed.data.preferredTime;

    // Prevent booking dates in the past (Toronto timezone)
    const todayToronto = getTodayTorontoDateString();
    if (preferredDate < todayToronto) {
      return NextResponse.json(
        { error: "Please choose today or a future date (Toronto time)." },
        { status: 400 }
      );
    }

    // Safe preview fallback when PostgreSQL is not yet configured
    if (!isDatabaseConfigured()) {
      const svc = SEED_SERVICES.find(
        (s) => s.id === parsed.data.serviceId || s.slug === parsed.data.serviceId
      );
      const barber = SEED_BARBERS.find((b) => b.id === parsed.data.barberId);
      const referenceNumber = generateBookingReference();

      return NextResponse.json(
        {
          ok: true,
          status: "PENDING",
          referenceNumber,
          timezone: TORONTO_TIMEZONE,
          previewMode: true,
          summary: {
            serviceName: svc?.name || "Selected Service",
            barberName: barber?.name || "First Available Barber",
            preferredDate,
            preferredTime,
          },
          message:
            "Your booking request passed validation (Preview Mode: connect DATABASE_URL to persist bookings in PostgreSQL and trigger live emails/CRM).",
        },
        { status: 201 }
      );
    }

    // Duplicate submission protection via idempotencyKey
    if (parsed.data.idempotencyKey) {
      const dup = await prisma.appointment.findUnique({
        where: { idempotencyKey: parsed.data.idempotencyKey },
        include: { service: true, barber: true },
      });
      if (dup) {
        return NextResponse.json({
          ok: true,
          duplicatePrevented: true,
          status: dup.status,
          referenceNumber: dup.referenceNumber,
          timezone: dup.timezone,
          summary: {
            serviceName: dup.service.name,
            barberName: dup.barber?.name || "First Available Barber",
            preferredDate: dup.preferredDate,
            preferredTime: dup.preferredTime,
          },
          message:
            "This booking request was already received. Your reference number is shown below.",
        });
      }
    }

    // Validate service exists and is active
    const service = await prisma.service.findFirst({
      where: {
        OR: [{ id: parsed.data.serviceId }, { slug: parsed.data.serviceId }],
        active: true,
      },
    });
    if (!service) {
      return NextResponse.json({ error: "Selected service is unavailable." }, { status: 404 });
    }

    // Validate barber if specified
    let barber = null as { id: string; name: string } | null;
    if (parsed.data.barberId && parsed.data.barberId !== "any") {
      barber = await prisma.barber.findFirst({
        where: {
          OR: [{ id: parsed.data.barberId }, { slug: parsed.data.barberId }],
          active: true,
        },
        select: { id: true, name: true },
      });
      if (!barber) {
        return NextResponse.json({ error: "Selected barber is unavailable." }, { status: 404 });
      }
    }

    // Convert Toronto local time slot to UTC
    const { startAtUtc, endAtUtc } = parseTorontoSlotToUtc(
      preferredDate,
      preferredTime,
      service.durationMinutes
    );

    // Check appointment conflicts
    if (barber) {
      const conflict = await prisma.appointment.findFirst({
        where: {
          barberId: barber.id,
          status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] },
          startAtUtc: { lt: endAtUtc },
          endAtUtc: { gt: startAtUtc },
        },
      });
      if (conflict) {
        return NextResponse.json(
          {
            error: `${barber.name} already has a booking request overlapping ${preferredTime} on ${preferredDate}. Please select another time or barber.`,
          },
          { status: 409 }
        );
      }
    } else {
      const activeBarbersCount = Math.max(1, await prisma.barber.count({ where: { active: true } }));
      const overlappingCount = await prisma.appointment.count({
        where: {
          status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] },
          startAtUtc: { lt: endAtUtc },
          endAtUtc: { gt: startAtUtc },
        },
      });
      if (overlappingCount >= activeBarbersCount) {
        return NextResponse.json(
          {
            error: `All barbers are currently booked or pending at ${preferredTime} on ${preferredDate}. Please select another time slot.`,
          },
          { status: 409 }
        );
      }
    }

    // Upsert customer
    const customer = await prisma.customer.upsert({
      where: { email },
      update: {
        fullName,
        phone,
        contactConsent: true,
        ...(parsed.data.marketingOptIn ? { marketingOptIn: true } : {}),
      },
      create: {
        fullName,
        email,
        phone,
        contactConsent: true,
        marketingOptIn: parsed.data.marketingOptIn,
      },
    });

    // Update email promotional preferences independently
    await prisma.emailPreference.upsert({
      where: { email },
      update: parsed.data.marketingOptIn
        ? { promotionalOptIn: true, unsubscribedAt: null }
        : {},
      create: {
        email,
        promotionalOptIn: parsed.data.marketingOptIn,
      },
    });

    const referenceNumber = generateBookingReference();

    const appointment = await prisma.appointment.create({
      data: {
        referenceNumber,
        customerId: customer.id,
        serviceId: service.id,
        barberId: barber?.id ?? null,
        preferredDate,
        preferredTime,
        startAtUtc,
        endAtUtc,
        timezone: TORONTO_TIMEZONE,
        instructions,
        contactConsent: true,
        status: "PENDING", // NEVER auto-confirmed
        idempotencyKey: parsed.data.idempotencyKey || undefined,
      },
    });

    // Gemini AI qualification (scored strictly on provided data)
    const qualification = await qualifyLeadWithGemini(
      {
        fullName,
        email,
        phone,
        requestedService: service.name,
        preferredBarber: barber?.name || "Any Available Barber",
        preferredDate,
        preferredTime,
        message: instructions,
        source: "online_booking",
      },
      { hasAppointment: true }
    );

    const lead = await prisma.lead.create({
      data: {
        customerId: customer.id,
        appointmentId: appointment.id,
        source: "online_booking",
        fullName,
        email,
        phone,
        contactConsent: true,
        marketingOptIn: parsed.data.marketingOptIn,
        requestedService: service.name,
        preferredBarber: barber?.name || "Any Available Barber",
        preferredDate,
        preferredTime,
        message: instructions,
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
        category: "BOOKED_APPOINTMENT",
      },
    });

    // Async-safe integrations (never block customer response on external timeout)
    const [sheetResult, n8nResult] = await Promise.all([
      syncLeadToGoogleSheets({
        leadId: lead.id,
        createdAt: lead.createdAt.toISOString(),
        fullName,
        email,
        phone,
        source: "online_booking",
        requestedService: service.name,
        preferredBarber: barber?.name || "Any Available Barber",
        preferredDate,
        preferredTime,
        totalScore: lead.totalScore,
        category: "BOOKED_APPOINTMENT",
        aiIntent: qualification.aiIntent,
        aiBookingInterest: qualification.aiBookingInterest,
        aiRecommendedAction: qualification.aiRecommendedAction,
        aiSummary: qualification.aiSummary,
        consent: "YES",
      }),
      triggerN8nWebhook({
        event: "appointment.requested",
        timestamp: new Date().toISOString(),
        lead: {
          leadId: lead.id,
          referenceNumber,
          fullName,
          email,
          phone,
          requestedService: service.name,
          preferredBarber: barber?.name || "Any Available Barber",
          preferredDate,
          preferredTime,
          timezone: TORONTO_TIMEZONE,
          status: "PENDING",
          totalScore: qualification.totalScore,
          category: "BOOKED_APPOINTMENT",
          aiSummary: qualification.aiSummary,
          contactConsent: true,
        },
      }),
      sendBookingRequestEmails({
        referenceNumber,
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        serviceName: service.name,
        barberName: barber?.name || "First Available Barber",
        preferredDate,
        preferredTime,
        instructions,
        appointmentId: appointment.id,
      }),
    ]);

    if (sheetResult.synced || n8nResult.triggered) {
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
    }

    return NextResponse.json(
      {
        ok: true,
        status: "PENDING",
        referenceNumber,
        timezone: TORONTO_TIMEZONE,
        summary: {
          serviceName: service.name,
          barberName: barber?.name || "First Available Barber",
          preferredDate,
          preferredTime,
        },
        message:
          "Your booking request has been received and marked as PENDING. Our team will verify availability and send a confirmation email.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Bookings POST]", err);
    return NextResponse.json(
      { error: "Unable to process booking request right now. Please try again." },
      { status: 500 }
    );
  }
}
