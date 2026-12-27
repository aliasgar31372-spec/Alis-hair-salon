import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { attachSessionCookie, createSessionToken, verifyPassword } from "@/lib/auth";
import { normalizeEmail } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 10, 60_000 * 10);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 10 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const password = parsed.data.password;

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database not connected yet. Set DATABASE_URL in .env, run Prisma migrations & seed, then sign in.",
        },
        { status: 503 }
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user || !user.active) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
    return attachSessionCookie(res, token);
  } catch (err) {
    console.error("[Auth Login]", err);
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
