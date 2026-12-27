import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validation";
import { sanitizeText } from "@/lib/utils";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const { id } = await context.params;
  const parsed = serviceSchema.partial().safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid update." }, { status: 400 });
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.name) data.name = sanitizeText(parsed.data.name, 120);
  if (parsed.data.shortDescription) data.shortDescription = sanitizeText(parsed.data.shortDescription, 320);
  if (parsed.data.priceLabel) data.priceLabel = sanitizeText(parsed.data.priceLabel, 120);

  const updated = await prisma.service.update({ where: { id }, data });
  return NextResponse.json({ service: updated });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const { id } = await context.params;
  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
