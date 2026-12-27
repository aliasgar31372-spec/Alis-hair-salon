import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) {
    return <AdminDashboardClient initialUser={null} />;
  }
  if (!["OWNER", "ADMIN", "STAFF"].includes(session.role)) {
    redirect("/");
  }
  return <AdminDashboardClient initialUser={session} />;
}
