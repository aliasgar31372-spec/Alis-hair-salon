import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validation";
import { sanitizeText, slugify } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ services: [] });
  const services = await prisma.service.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const parsed = serviceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid service data." }, { status: 400 });
  }

  const name = sanitizeText(parsed.data.name, 120);
  const slug = parsed.data.slug ? slugify(parsed.data.slug) : slugify(name);

  const created = await prisma.service.create({
    data: {
      name,
      slug,
      shortDescription: sanitizeText(parsed.data.shortDescription, 320),
      description: parsed.data.description ? sanitizeText(parsed.data.description, 1500) : null,
      durationMinutes: parsed.data.durationMinutes,
      priceCents: parsed.data.priceCents ?? null,
      priceLabel: sanitizeText(parsed.data.priceLabel, 120),
      isPlaceholderPrice: parsed.data.isPlaceholderPrice,
      category: sanitizeText(parsed.data.category, 60),
      imageUrl: parsed.data.imageUrl.trim(),
      featured: parsed.data.featured,
      active: parsed.data.active,
      sortOrder: parsed.data.sortOrder,
    },
  });

  return NextResponse.json({ service: created }, { status: 201 });
}
