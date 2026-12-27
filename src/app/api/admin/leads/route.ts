import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ leads: [] });

  const category = req.nextUrl.searchParams.get("category");
  const leads = await prisma.lead.findMany({
    where: category && category !== "ALL" ? { category: category as never } : undefined,
    orderBy: [{ totalScore: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ leads });
}
