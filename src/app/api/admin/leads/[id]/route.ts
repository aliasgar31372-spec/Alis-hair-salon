import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { syncLeadToGoogleSheets } from "@/lib/sheets";
import { sanitizeText } from "@/lib/utils";

const patchSchema = z.object({
  category: z
    .enum(["NEW_LEAD", "QUALIFIED_LEAD", "BOOKED_APPOINTMENT", "FOLLOW_UP", "LOST_INACTIVE"])
    .optional(),
  notes: z.string().max(1500).nullable().optional(),
  followUpAt: z.string().nullable().optional(),
  resyncSheets: z.boolean().optional(),
});

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lead update." }, { status: 400 });

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(parsed.data.category ? { category: parsed.data.category } : {}),
      ...(parsed.data.notes !== undefined
        ? { notes: parsed.data.notes ? sanitizeText(parsed.data.notes, 1500) : null }
        : {}),
      ...(parsed.data.followUpAt !== undefined
        ? { followUpAt: parsed.data.followUpAt ? new Date(parsed.data.followUpAt) : null }
        : {}),
    },
  });

  let sheetSync = null;
  if (parsed.data.resyncSheets) {
    sheetSync = await syncLeadToGoogleSheets({
      leadId: updated.id,
      createdAt: updated.createdAt.toISOString(),
      fullName: updated.fullName,
      email: updated.email,
      phone: updated.phone || "",
      source: updated.source,
      requestedService: updated.requestedService || "",
      preferredBarber: updated.preferredBarber || "",
      preferredDate: updated.preferredDate || "",
      preferredTime: updated.preferredTime || "",
      totalScore: updated.totalScore,
      category: updated.category,
      aiIntent: updated.aiIntent || "",
      aiBookingInterest: updated.aiBookingInterest || "",
      aiRecommendedAction: updated.aiRecommendedAction || "",
      aiSummary: updated.aiSummary || "",
      consent: updated.contactConsent ? "YES" : "NO",
    });
    if (sheetSync.synced) {
      await prisma.lead.update({
        where: { id },
        data: { syncedToSheets: true, sheetRowId: sheetSync.sheetRowId },
      });
    }
  }

  return NextResponse.json({ lead: updated, sheetSync });
}
