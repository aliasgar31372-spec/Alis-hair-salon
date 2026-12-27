import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { barberSchema } from "@/lib/validation";
import { sanitizeText, slugify } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ barbers: [] });
  const barbers = await prisma.barber.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return NextResponse.json({ barbers });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const parsed = barberSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid barber profile." }, { status: 400 });
  }

  const name = sanitizeText(parsed.data.name, 120);
  const slug = parsed.data.slug ? slugify(parsed.data.slug) : `${slugify(name)}-${Date.now().toString(36)}`;

  const created = await prisma.barber.create({
    data: {
      name,
      slug,
      title: sanitizeText(parsed.data.title, 120),
      specialization: sanitizeText(parsed.data.specialization, 200),
      experienceLabel: sanitizeText(parsed.data.experienceLabel, 120),
      bio: sanitizeText(parsed.data.bio, 1200),
      imageUrl: parsed.data.imageUrl.trim(),
      isPlaceholder: parsed.data.isPlaceholder,
      featured: parsed.data.featured,
      active: parsed.data.active,
      sortOrder: parsed.data.sortOrder,
      availability: parsed.data.availability ?? undefined,
    },
  });

  return NextResponse.json({ barber: created }, { status: 201 });
}
