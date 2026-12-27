import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { DEFAULT_TIME_SLOTS, SEED_SERVICES } from "@/lib/constants";
import { parseTorontoSlotToUtc, TORONTO_TIMEZONE } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  const barberId = req.nextUrl.searchParams.get("barberId");
  const serviceId = req.nextUrl.searchParams.get("serviceId");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "A valid date (YYYY-MM-DD) is required." }, { status: 400 });
  }

  let durationMinutes = 30;
  if (serviceId) {
    if (isDatabaseConfigured()) {
      const svc = await prisma.service.findUnique({ where: { id: serviceId } }).catch(() => null);
      if (svc) durationMinutes = svc.durationMinutes;
    } else {
      const fallback = SEED_SERVICES.find((s) => s.id === serviceId || s.slug === serviceId);
      if (fallback) durationMinutes = fallback.durationMinutes;
    }
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      date,
      timezone: TORONTO_TIMEZONE,
      durationMinutes,
      slots: DEFAULT_TIME_SLOTS.map((time) => ({ time, available: true })),
      databaseConnected: false,
    });
  }

  try {
    const dayStart = parseTorontoSlotToUtc(date, "00:00", 1440).startAtUtc;
    const dayEnd = parseTorontoSlotToUtc(date, "23:59", 1).endAtUtc;

    const existing = await prisma.appointment.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] },
        startAtUtc: { lt: dayEnd },
        endAtUtc: { gt: dayStart },
        ...(barberId && barberId !== "any" ? { barberId } : {}),
      },
      select: { startAtUtc: true, endAtUtc: true, barberId: true },
    });

    const activeBarbersCount =
      !barberId || barberId === "any"
        ? Math.max(1, await prisma.barber.count({ where: { active: true } }))
        : 1;

    const slots = DEFAULT_TIME_SLOTS.map((time) => {
      const { startAtUtc, endAtUtc } = parseTorontoSlotToUtc(date, time, durationMinutes);
      const overlapping = existing.filter(
        (appt) => appt.startAtUtc < endAtUtc && appt.endAtUtc > startAtUtc
      );
      const available = overlapping.length < activeBarbersCount;
      return { time, available };
    });

    return NextResponse.json({
      date,
      timezone: TORONTO_TIMEZONE,
      durationMinutes,
      slots,
      databaseConnected: true,
    });
  } catch (err) {
    console.error("[Availability GET]", err);
    return NextResponse.json({ error: "Unable to check availability." }, { status: 500 });
  }
}
