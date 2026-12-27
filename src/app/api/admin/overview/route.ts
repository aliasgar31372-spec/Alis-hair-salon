import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getTodayTorontoDateString } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin(["OWNER", "ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  try {
    const today = getTodayTorontoDateString();

    const [
      totalEnquiries,
      todayAppointments,
      pendingRequests,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      totalCustomers,
      leadsByCategory,
      recentAppointments,
      recentLeads,
    ] = await Promise.all([
      prisma.lead.count(),
      prisma.appointment.count({ where: { preferredDate: today } }),
      prisma.appointment.count({ where: { status: "PENDING" } }),
      prisma.appointment.count({ where: { status: "CONFIRMED" } }),
      prisma.appointment.count({ where: { status: "COMPLETED" } }),
      prisma.appointment.count({ where: { status: "CANCELLED" } }),
      prisma.customer.count(),
      prisma.lead.groupBy({ by: ["category"], _count: { category: true } }),
      prisma.appointment.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { customer: true, service: true, barber: true },
      }),
      prisma.lead.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const bookedLeadsCount =
      leadsByCategory.find((g) => g.category === "BOOKED_APPOINTMENT")?._count.category ?? 0;
    const conversionRate =
      totalEnquiries > 0 ? Math.round((bookedLeadsCount / totalEnquiries) * 100) : 0;

    return NextResponse.json({
      stats: {
        totalEnquiries,
        todayAppointments,
        pendingRequests,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        totalCustomers,
        conversionRate,
      },
      leadsByCategory: leadsByCategory.reduce<Record<string, number>>((acc, item) => {
        acc[item.category] = item._count.category;
        return acc;
      }, {}),
      recentAppointments,
      recentLeads,
    });
  } catch (err) {
    console.error("[Admin Overview]", err);
    return NextResponse.json({ error: "Failed to load overview metrics." }, { status: 500 });
  }
}
