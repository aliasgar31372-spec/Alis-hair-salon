import { NextRequest, NextResponse } from "next/server";
import { getPublicTestimonials } from "@/lib/data";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { testimonialSubmitSchema } from "@/lib/validation";
import { sanitizeText } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { formatInTimeZone } from "date-fns-tz";

export async function GET() {
  const testimonials = await getPublicTestimonials();
  return NextResponse.json({ testimonials });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`testimonial:${ip}`, 5, 60_000 * 10);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = testimonialSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review submission." },
        { status: 400 }
      );
    }

    if (parsed.data.website) {
      return NextResponse.json({ ok: true });
    }

    const displayName = sanitizeText(parsed.data.displayName, 80);
    const comment = sanitizeText(parsed.data.comment, 1000);
    const reviewDate = formatInTimeZone(new Date(), "America/Toronto", "MMMM yyyy");

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        pendingApproval: true,
        message:
          "Thank you! In preview mode your review is validated and ready. Connect PostgreSQL to persist reviews for admin approval.",
      });
    }

    const created = await prisma.testimonial.create({
      data: {
        displayName,
        rating: parsed.data.rating,
        comment,
        reviewDate,
        isPlaceholder: false,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        pendingApproval: true,
        message:
          "Thank you for sharing your feedback. Reviews are published after verification by our salon team.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Testimonials POST]", err);
    return NextResponse.json({ error: "Unable to submit review right now." }, { status: 500 });
  }
}
