import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { galleryItemSchema } from "@/lib/validation";
import { sanitizeText } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ items: [] });
  const items = await prisma.galleryItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const parsed = galleryItemSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid gallery item." }, { status: 400 });
  }

  const created = await prisma.galleryItem.create({
    data: {
      title: sanitizeText(parsed.data.title, 120),
      category: parsed.data.category,
      imageUrl: parsed.data.imageUrl.trim(),
      altText: sanitizeText(parsed.data.altText, 240),
      featured: parsed.data.featured,
      sortOrder: parsed.data.sortOrder,
    },
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
