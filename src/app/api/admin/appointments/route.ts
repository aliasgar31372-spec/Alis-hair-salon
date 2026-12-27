import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ appointments: [] });

  const status = req.nextUrl.searchParams.get("status");
  const appointments = await prisma.appointment.findMany({
    where: status && status !== "ALL" ? { status: status as never } : undefined,
    orderBy: [{ preferredDate: "asc" }, { preferredTime: "asc" }],
    include: { customer: true, service: true, barber: true },
  });

  return NextResponse.json({ appointments });
}
