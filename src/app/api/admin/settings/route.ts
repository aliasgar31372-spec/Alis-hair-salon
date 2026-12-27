import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getBusinessSettings } from "@/lib/data";
import { businessSettingsSchema } from "@/lib/validation";
import { sanitizeText } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  const settings = await getBusinessSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const parsed = businessSettingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid settings." }, { status: 400 });
  }

  const saved = await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {
      businessName: sanitizeText(parsed.data.businessName, 120),
      tagline: sanitizeText(parsed.data.tagline, 200),
      addressLine1: sanitizeText(parsed.data.addressLine1, 200),
      addressLine2: sanitizeText(parsed.data.addressLine2, 200),
      country: sanitizeText(parsed.data.country, 100),
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone ? sanitizeText(parsed.data.phone, 40) : null,
      mapsEmbedUrl: parsed.data.mapsEmbedUrl,
      mapsDirectionsUrl: parsed.data.mapsDirectionsUrl,
      hoursJson: parsed.data.hoursJson,
    },
    create: {
      id: "default",
      businessName: sanitizeText(parsed.data.businessName, 120),
      tagline: sanitizeText(parsed.data.tagline, 200),
      addressLine1: sanitizeText(parsed.data.addressLine1, 200),
      addressLine2: sanitizeText(parsed.data.addressLine2, 200),
      country: sanitizeText(parsed.data.country, 100),
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone ? sanitizeText(parsed.data.phone, 40) : null,
      mapsEmbedUrl: parsed.data.mapsEmbedUrl || undefined,
      mapsDirectionsUrl: parsed.data.mapsDirectionsUrl || undefined,
      hoursJson: parsed.data.hoursJson,
    },
  });

  return NextResponse.json({ settings: saved });
}
