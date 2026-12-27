import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { barberSchema } from "@/lib/validation";
import { sanitizeText } from "@/lib/utils";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const { id } = await context.params;
  const parsed = barberSchema.partial().safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid update." }, { status: 400 });
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.name) data.name = sanitizeText(parsed.data.name, 120);
  if (parsed.data.title) data.title = sanitizeText(parsed.data.title, 120);
  if (parsed.data.specialization) data.specialization = sanitizeText(parsed.data.specialization, 200);
  if (parsed.data.experienceLabel) data.experienceLabel = sanitizeText(parsed.data.experienceLabel, 120);
  if (parsed.data.bio) data.bio = sanitizeText(parsed.data.bio, 1200);

  const updated = await prisma.barber.update({ where: { id }, data });
  return NextResponse.json({ barber: updated });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const { id } = await context.params;
  await prisma.barber.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
