import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { parseTorontoSlotToUtc, sanitizeText } from "@/lib/utils";
import { sendAppointmentStatusEmail } from "@/lib/email";

const patchSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "RESCHEDULED", "COMPLETED", "CANCELLED"]).optional(),
  barberId: z.string().nullable().optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  preferredTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  ownerNotes: z.string().max(1000).nullable().optional(),
  notifyCustomer: z.boolean().optional().default(true),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const existing = await prisma.appointment.findUnique({
    where: { id },
    include: { customer: true, service: true, barber: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }

  const nextDate = parsed.data.preferredDate ?? existing.preferredDate;
  const nextTime = parsed.data.preferredTime ?? existing.preferredTime;
  const nextBarberId =
    parsed.data.barberId !== undefined ? parsed.data.barberId : existing.barberId;
  const { startAtUtc, endAtUtc } = parseTorontoSlotToUtc(
    nextDate,
    nextTime,
    existing.service.durationMinutes
  );

  // Conflict check when confirming or rescheduling with a specific barber
  const nextStatus = parsed.data.status ?? existing.status;
  if (
    nextBarberId &&
    (nextStatus === "CONFIRMED" || nextStatus === "RESCHEDULED")
  ) {
    const conflict = await prisma.appointment.findFirst({
      where: {
        id: { not: existing.id },
        barberId: nextBarberId,
        status: { in: ["CONFIRMED", "RESCHEDULED"] },
        startAtUtc: { lt: endAtUtc },
        endAtUtc: { gt: startAtUtc },
      },
    });
    if (conflict) {
      return NextResponse.json(
        { error: "Scheduling conflict detected for the assigned barber at that date/time." },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: {
      status: nextStatus,
      barberId: nextBarberId,
      preferredDate: nextDate,
      preferredTime: nextTime,
      startAtUtc,
      endAtUtc,
      ownerNotes:
        parsed.data.ownerNotes !== undefined
          ? parsed.data.ownerNotes
            ? sanitizeText(parsed.data.ownerNotes, 1000)
            : null
          : existing.ownerNotes,
    },
    include: { customer: true, service: true, barber: true },
  });

  if (
    parsed.data.notifyCustomer &&
    (nextStatus === "CONFIRMED" ||
      nextStatus === "RESCHEDULED" ||
      nextStatus === "CANCELLED" ||
      nextStatus === "COMPLETED")
  ) {
    await sendAppointmentStatusEmail({
      referenceNumber: updated.referenceNumber,
      customerName: updated.customer.fullName,
      customerEmail: updated.customer.email,
      serviceName: updated.service.name,
      barberName: updated.barber?.name || "Assigned Barber",
      preferredDate: updated.preferredDate,
      preferredTime: updated.preferredTime,
      status: nextStatus,
      ownerNotes: updated.ownerNotes,
      appointmentId: updated.id,
    });
  }

  return NextResponse.json({ appointment: updated });
}
