import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing unsubscribe token." }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, message: "Unsubscribe request recorded (preview mode)." });
  }

  try {
    await prisma.emailPreference.update({
      where: { unsubscribeToken: token },
      data: { promotionalOptIn: false, unsubscribedAt: new Date() },
    });
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><head><title>Unsubscribed — Ali's Hair Salon</title></head><body style="background:#101010;color:#F5F1E8;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:24px;"><div><h1 style="font-family:Georgia,serif;color:#C8A76B;">Preferences Updated</h1><p>You have been unsubscribed from promotional emails from Ali's Hair Salon. Transactional booking emails will still be sent if you submit a booking request.</p></div></body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  } catch {
    return NextResponse.json({ error: "Invalid or expired unsubscribe token." }, { status: 404 });
  }
}
