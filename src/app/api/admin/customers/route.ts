import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function GET() {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!isDatabaseConfigured()) return NextResponse.json({ customers: [] });

  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      appointments: {
        orderBy: { createdAt: "desc" },
        include: { service: true },
      },
      leads: { orderBy: { createdAt: "desc" } },
    },
  });

  return NextResponse.json({ customers });
}
