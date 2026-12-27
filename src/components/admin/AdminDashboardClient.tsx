"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Scissors,
  Settings,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { AdminLogin } from "./AdminLogin";
import { LEAD_CATEGORIES } from "@/lib/constants";

interface AdminUser {
  userId: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN" | "STAFF";
}

type TabKey =
  | "overview"
  | "appointments"
  | "customers"
  | "services"
  | "team"
  | "gallery"
  | "testimonials"
  | "leads"
  | "settings";

const TABS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "appointments", label: "Appointments", icon: Calendar },
  { key: "customers", label: "Customers", icon: Users },
  { key: "services", label: "Services", icon: Scissors },
  { key: "team", label: "Team", icon: Users },
  { key: "gallery", label: "Gallery", icon: ImageIcon },
  { key: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { key: "leads", label: "AI Leads", icon: Sparkles },
  { key: "settings", label: "Hours & Settings", icon: Settings },
];

export function AdminDashboardClient({ initialUser }: { initialUser: AdminUser | null }) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [overview, setOverview] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);

  // Quick-add form states
  const [newService, setNewService] = useState({
    name: "",
    shortDescription: "",
    durationMinutes: 30,
    priceLabel: "Price TBD — Owner to confirm",
    priceCents: "",
    isPlaceholderPrice: true,
    category: "Haircuts",
    imageUrl: "/images/service-classic-haircut.jpg",
  });

  const [newBarber, setNewBarber] = useState({
    name: "",
    title: "Barber",
    specialization: "",
    experienceLabel: "",
    bio: "",
    imageUrl: "/images/hero-barber.jpg",
    isPlaceholder: false,
  });

  const [newGallery, setNewGallery] = useState({
    title: "",
    category: "SKIN_FADES",
    imageUrl: "/images/service-skin-fade.jpg",
    altText: "",
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchTabData = useCallback(async (tab: TabKey) => {
    setLoading(true);
    try {
      const endpointMap: Record<TabKey, string> = {
        overview: "/api/admin/overview",
        appointments: "/api/admin/appointments",
        customers: "/api/admin/customers",
        services: "/api/admin/services",
        team: "/api/admin/barbers",
        gallery: "/api/admin/gallery",
        testimonials: "/api/admin/testimonials",
        leads: "/api/admin/leads",
        settings: "/api/admin/settings",
      };
      const res = await fetch(endpointMap[tab]);
      if (!res.ok) return;
      const data = await res.json();
      if (tab === "overview") setOverview(data);
      if (tab === "appointments") {
        setAppointments(data.appointments || []);
        // Load barbers so reassignment dropdown is populated
        fetch("/api/admin/barbers")
          .then((r) => r.json())
          .then((d) => setBarbers(d.barbers || []))
          .catch(() => {});
      }
      if (tab === "customers") setCustomers(data.customers || []);
      if (tab === "services") setServices(data.services || []);
      if (tab === "team") setBarbers(data.barbers || []);
      if (tab === "gallery") setGallery(data.items || []);
      if (tab === "testimonials") setTestimonials(data.testimonials || []);
      if (tab === "leads") setLeads(data.leads || []);
      if (tab === "settings") setSettings(data.settings || null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchTabData(activeTab);
  }, [user, activeTab, fetchTabData]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  if (!user) {
    return <AdminLogin onSuccess={(u) => setUser(u)} />;
  }

  async function updateAppointment(id: string, payload: Record<string, unknown>) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Update failed.");
      return;
    }
    notify("Appointment updated.");
    fetchTabData("appointments");
  }

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newService,
        durationMinutes: Number(newService.durationMinutes),
        priceCents: newService.priceCents ? Math.round(Number(newService.priceCents) * 100) : null,
      }),
    });
    if (res.ok) {
      setNewService({
        name: "",
        shortDescription: "",
        durationMinutes: 30,
        priceLabel: "Price TBD — Owner to confirm",
        priceCents: "",
        isPlaceholderPrice: true,
        category: "Haircuts",
        imageUrl: "/images/service-classic-haircut.jpg",
      });
      notify("Service added.");
      fetchTabData("services");
    } else notify("Failed to add service.");
  }

  async function toggleServiceActive(svc: any) {
    await fetch(`/api/admin/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !svc.active }),
    });
    fetchTabData("services");
  }

  async function deleteService(id: string) {
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    notify("Service removed.");
    fetchTabData("services");
  }

  async function addBarber(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/barbers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBarber),
    });
    if (res.ok) {
      setNewBarber({
        name: "",
        title: "Barber",
        specialization: "",
        experienceLabel: "",
        bio: "",
        imageUrl: "/images/hero-barber.jpg",
        isPlaceholder: false,
      });
      notify("Barber profile created.");
      fetchTabData("team");
    } else notify("Failed to create barber.");
  }

  async function deleteBarber(id: string) {
    await fetch(`/api/admin/barbers/${id}`, { method: "DELETE" });
    notify("Barber removed.");
    fetchTabData("team");
  }

  async function addGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newGallery),
    });
    if (res.ok) {
      setNewGallery({
        title: "",
        category: "SKIN_FADES",
        imageUrl: "/images/service-skin-fade.jpg",
        altText: "",
      });
      notify("Gallery item added.");
      fetchTabData("gallery");
    } else notify("Failed to add gallery item.");
  }

  async function deleteGalleryItem(id: string) {
    await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    notify("Gallery item deleted.");
    fetchTabData("gallery");
  }

  async function updateTestimonial(id: string, status: "APPROVED" | "REJECTED") {
    await fetch(`/api/admin/testimonials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    notify(`Review ${status.toLowerCase()}.`);
    fetchTabData("testimonials");
  }

  async function deleteTestimonial(id: string) {
    await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    notify("Review deleted.");
    fetchTabData("testimonials");
  }

  async function updateLead(id: string, payload: Record<string, unknown>) {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify("Lead updated.");
      fetchTabData("leads");
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) notify("Business settings saved.");
    else notify("Failed to save settings.");
  }

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#0C0C0C] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col">
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between lg:block">
          <Logo compact href="/" />
          <p className="hidden lg:block text-[10px] uppercase tracking-[0.22em] text-ivory/40 mt-3">
            Admin Console &bull; {user.role}
          </p>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto p-3 gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.16em] whitespace-nowrap transition-colors ${
                  active
                    ? "bg-gold text-obsidian font-semibold"
                    : "text-ivory/65 hover:bg-white/[0.04] hover:text-ivory"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden lg:flex flex-col p-5 border-t border-white/[0.08] gap-3 text-xs">
          <div className="text-ivory/60 truncate">{user.email}</div>
          <div className="flex items-center justify-between">
            <Link href="/" className="text-ivory/45 hover:text-gold">
              View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-red-300 hover:text-red-200"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full overflow-x-hidden">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-white/[0.08]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-gold">
              Ali&apos;s Hair Salon Management
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-soft-white mt-1 capitalize">
              {TABS.find((t) => t.key === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchTabData(activeTab)}
              className="btn-outline px-4 py-2 text-[11px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {toast && (
          <div className="mb-6 p-3.5 bg-gold/15 border border-gold/45 text-gold text-xs uppercase tracking-[0.16em]">
            {toast}
          </div>
        )}

        {loading && !overview && activeTab === "overview" ? (
          <div className="py-20 flex items-center justify-center text-gold gap-2 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading dashboard...
          </div>
        ) : null}

        {/* A. OVERVIEW */}
        {activeTab === "overview" && overview?.stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Total Enquiries", value: overview.stats.totalEnquiries },
                { label: "Today (Toronto)", value: overview.stats.todayAppointments },
                { label: "Pending", value: overview.stats.pendingRequests, accent: true },
                { label: "Confirmed", value: overview.stats.confirmedAppointments },
                { label: "Completed", value: overview.stats.completedAppointments },
                { label: "Conversion", value: `${overview.stats.conversionRate}%`, accent: true },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-charcoal/70 border border-white/[0.08] p-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/50">{kpi.label}</p>
                  <p
                    className={`font-serif text-3xl mt-2 ${
                      kpi.accent ? "text-gold" : "text-soft-white"
                    }`}
                  >
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-charcoal/65 border border-white/[0.08] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-soft-white">Google Sheets CRM Funnel</h2>
                <div className="space-y-2.5 text-xs">
                  {LEAD_CATEGORIES.map((cat) => (
                    <div
                      key={cat.key}
                      className="flex items-center justify-between p-3 bg-obsidian/70 border border-white/[0.06]"
                    >
                      <span className="text-ivory/80">{cat.sheetName}</span>
                      <span className="font-serif text-xl text-gold">
                        {overview.leadsByCategory?.[cat.key] || 0}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-charcoal/65 border border-white/[0.08] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-soft-white">Recent Booking Requests</h2>
                <div className="space-y-2.5 text-xs">
                  {(overview.recentAppointments || []).length === 0 && (
                    <p className="text-ivory/45 py-4">No appointment requests yet.</p>
                  )}
                  {(overview.recentAppointments || []).map((a: any) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between p-3 bg-obsidian/70 border border-white/[0.06] gap-3"
                    >
                      <div>
                        <p className="text-soft-white font-medium">
                          {a.customer?.fullName} &bull;{" "}
                          <span className="text-gold">{a.referenceNumber}</span>
                        </p>
                        <p className="text-ivory/50 mt-0.5">
                          {a.service?.name} — {a.preferredDate} {a.preferredTime}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 border border-gold/35 text-gold text-[10px] uppercase tracking-wider shrink-0">
                        {a.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* B. APPOINTMENTS */}
        {activeTab === "appointments" && (
          <div className="space-y-4">
            {appointments.length === 0 && (
              <div className="p-10 text-center bg-charcoal/50 border border-white/10 text-sm text-ivory/50">
                No appointment requests recorded yet.
              </div>
            )}
            {appointments.map((a) => (
              <div
                key={a.id}
                className="bg-charcoal/65 border border-white/[0.08] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-xl text-soft-white">{a.customer?.fullName}</span>
                    <span className="text-gold font-mono">{a.referenceNumber}</span>
                    <span className="px-2 py-0.5 border border-white/20 text-[10px] uppercase tracking-wider">
                      {a.status}
                    </span>
                  </div>
                  <p className="text-ivory/70">
                    {a.service?.name} &bull; {a.preferredDate} at {a.preferredTime} (Toronto)
                  </p>
                  <p className="text-ivory/45">
                    {a.customer?.email} &bull; {a.customer?.phone}
                  </p>
                  {a.instructions && (
                    <p className="text-ivory/60 italic pt-1">&ldquo;{a.instructions}&rdquo;</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Assign barber"
                    value={a.barberId || ""}
                    onChange={(e) =>
                      updateAppointment(a.id, {
                        barberId: e.target.value || null,
                        notifyCustomer: false,
                      })
                    }
                    className="bg-obsidian border border-white/15 px-3 py-2 text-xs text-ivory"
                  >
                    <option value="">Unassigned</option>
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => updateAppointment(a.id, { status: "CONFIRMED" })}
                    className="px-3 py-2 bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-[10px] uppercase tracking-wider hover:bg-emerald-600/40"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAppointment(a.id, { status: "COMPLETED" })}
                    className="px-3 py-2 bg-gold/20 border border-gold/40 text-gold text-[10px] uppercase tracking-wider hover:bg-gold/30"
                  >
                    Complete
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAppointment(a.id, { status: "CANCELLED" })}
                    className="px-3 py-2 bg-red-600/20 border border-red-500/40 text-red-200 text-[10px] uppercase tracking-wider hover:bg-red-600/35"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* C. CUSTOMERS */}
        {activeTab === "customers" && (
          <div className="overflow-x-auto bg-charcoal/65 border border-white/[0.08]">
            <table className="w-full text-left text-xs">
              <thead className="bg-obsidian/80 border-b border-white/[0.08] uppercase tracking-[0.18em] text-gold">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Appointments</th>
                  <th className="p-4">Enquiries</th>
                  <th className="p-4">Promo Opt-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <td className="p-4 text-soft-white font-medium">{c.fullName}</td>
                    <td className="p-4 text-ivory/70">{c.email}</td>
                    <td className="p-4 text-ivory/70">{c.phone}</td>
                    <td className="p-4 text-gold">{c.appointments?.length || 0}</td>
                    <td className="p-4 text-ivory/70">{c.leads?.length || 0}</td>
                    <td className="p-4 text-ivory/60">{c.marketingOptIn ? "Yes" : "No"}</td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-ivory/45">
                      No customer records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* D. SERVICES */}
        {activeTab === "services" && (
          <div className="space-y-8">
            <form
              onSubmit={addService}
              className="bg-charcoal/65 border border-white/[0.08] p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <h2 className="md:col-span-3 font-serif text-2xl text-soft-white">Add Service</h2>
              <input
                required
                placeholder="Service Name"
                value={newService.name}
                onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                className="editorial-input"
              />
              <input
                type="number"
                min={10}
                placeholder="Duration (min)"
                value={newService.durationMinutes}
                onChange={(e) =>
                  setNewService({ ...newService, durationMinutes: Number(e.target.value) })
                }
                className="editorial-input"
              />
              <input
                placeholder="Price Label (or CAD amount below)"
                value={newService.priceLabel}
                onChange={(e) => setNewService({ ...newService, priceLabel: e.target.value })}
                className="editorial-input"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Exact Price CAD (optional)"
                value={newService.priceCents}
                onChange={(e) =>
                  setNewService({
                    ...newService,
                    priceCents: e.target.value,
                    isPlaceholderPrice: e.target.value === "",
                  })
                }
                className="editorial-input"
              />
              <input
                placeholder="Image URL (/images/...)"
                value={newService.imageUrl}
                onChange={(e) => setNewService({ ...newService, imageUrl: e.target.value })}
                className="editorial-input md:col-span-2"
              />
              <input
                required
                placeholder="Short description"
                value={newService.shortDescription}
                onChange={(e) => setNewService({ ...newService, shortDescription: e.target.value })}
                className="editorial-input md:col-span-2"
              />
              <button type="submit" className="btn-gold">
                <Plus className="w-4 h-4" /> Add Service
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="bg-charcoal/65 border border-white/[0.08] p-5 flex justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <h3 className="font-serif text-xl text-soft-white">{s.name}</h3>
                    <p className="text-gold">
                      {s.durationMinutes} min &bull; {s.priceLabel}
                    </p>
                    <p className="text-ivory/60">{s.shortDescription}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleServiceActive(s)}
                      className="px-3 py-1 border border-white/20 text-[10px] uppercase"
                    >
                      {s.active ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(s.id)}
                      className="px-3 py-1 border border-red-500/35 text-red-300 text-[10px] uppercase flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* E. TEAM */}
        {activeTab === "team" && (
          <div className="space-y-8">
            <form
              onSubmit={addBarber}
              className="bg-charcoal/65 border border-white/[0.08] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <h2 className="md:col-span-2 font-serif text-2xl text-soft-white">Add Barber Profile</h2>
              <input
                required
                placeholder="Full Name"
                value={newBarber.name}
                onChange={(e) => setNewBarber({ ...newBarber, name: e.target.value })}
                className="editorial-input"
              />
              <input
                required
                placeholder="Job Title"
                value={newBarber.title}
                onChange={(e) => setNewBarber({ ...newBarber, title: e.target.value })}
                className="editorial-input"
              />
              <input
                required
                placeholder="Specialization"
                value={newBarber.specialization}
                onChange={(e) => setNewBarber({ ...newBarber, specialization: e.target.value })}
                className="editorial-input"
              />
              <input
                required
                placeholder="Experience (e.g. 6+ years)"
                value={newBarber.experienceLabel}
                onChange={(e) => setNewBarber({ ...newBarber, experienceLabel: e.target.value })}
                className="editorial-input"
              />
              <input
                placeholder="Photo URL (/images/...)"
                value={newBarber.imageUrl}
                onChange={(e) => setNewBarber({ ...newBarber, imageUrl: e.target.value })}
                className="editorial-input md:col-span-2"
              />
              <textarea
                required
                rows={2}
                placeholder="Short biography"
                value={newBarber.bio}
                onChange={(e) => setNewBarber({ ...newBarber, bio: e.target.value })}
                className="editorial-input md:col-span-2"
              />
              <button type="submit" className="btn-gold md:w-fit">
                <Plus className="w-4 h-4" /> Save Barber
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {barbers.map((b) => (
                <div
                  key={b.id}
                  className="bg-charcoal/65 border border-white/[0.08] p-5 flex justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <h3 className="font-serif text-xl text-soft-white">{b.name}</h3>
                    <p className="text-gold">{b.title}</p>
                    <p className="text-ivory/65">{b.specialization}</p>
                    <p className="text-ivory/45">{b.experienceLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBarber(b.id)}
                    className="h-fit px-3 py-1.5 border border-red-500/35 text-red-300 text-[10px] uppercase flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* F. GALLERY */}
        {activeTab === "gallery" && (
          <div className="space-y-8">
            <form
              onSubmit={addGalleryItem}
              className="bg-charcoal/65 border border-white/[0.08] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <h2 className="md:col-span-2 font-serif text-2xl text-soft-white">Add Gallery Photo</h2>
              <input
                required
                placeholder="Title"
                value={newGallery.title}
                onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                className="editorial-input"
              />
              <select
                value={newGallery.category}
                onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                className="editorial-input"
              >
                <option value="SKIN_FADES">Skin Fades</option>
                <option value="CLASSIC_HAIRCUTS">Classic Haircuts</option>
                <option value="BEARD_GROOMING">Beard Grooming</option>
                <option value="TRANSFORMATIONS">Transformations</option>
                <option value="BARBER_WORK">Barber Work</option>
                <option value="SALON_INTERIOR">Salon Interior</option>
              </select>
              <input
                required
                placeholder="Image URL or /images/..."
                value={newGallery.imageUrl}
                onChange={(e) => setNewGallery({ ...newGallery, imageUrl: e.target.value })}
                className="editorial-input"
              />
              <input
                required
                placeholder="Descriptive Alt Text (for SEO)"
                value={newGallery.altText}
                onChange={(e) => setNewGallery({ ...newGallery, altText: e.target.value })}
                className="editorial-input"
              />
              <button type="submit" className="btn-gold md:w-fit">
                <Plus className="w-4 h-4" /> Add Photograph
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((item) => (
                <div key={item.id} className="bg-charcoal/65 border border-white/[0.08] overflow-hidden">
                  <img src={item.imageUrl} alt={item.altText} className="w-full h-44 object-cover" />
                  <div className="p-4 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="text-soft-white font-medium">{item.title}</p>
                      <p className="text-gold text-[10px] uppercase">{item.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGalleryItem(item.id)}
                      className="p-2 border border-red-500/35 text-red-300"
                      aria-label="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* G. TESTIMONIALS */}
        {activeTab === "testimonials" && (
          <div className="space-y-4">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-charcoal/65 border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-xl text-soft-white">{t.displayName}</span>
                    <span className="text-gold">{t.rating}/5</span>
                    <span className="px-2 py-0.5 border border-white/15 uppercase text-[10px]">
                      {t.status}
                    </span>
                  </div>
                  <p className="text-ivory/75">&ldquo;{t.comment}&rdquo;</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateTestimonial(t.id, "APPROVED")}
                    className="px-3 py-1.5 border border-emerald-500/40 text-emerald-200 text-[10px] uppercase flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTestimonial(t.id, "REJECTED")}
                    className="px-3 py-1.5 border border-amber-500/40 text-amber-200 text-[10px] uppercase flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTestimonial(t.id)}
                    className="px-3 py-1.5 border border-red-500/40 text-red-300 text-[10px] uppercase"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* H. LEADS */}
        {activeTab === "leads" && (
          <div className="space-y-4">
            {leads.length === 0 && (
              <div className="p-10 text-center bg-charcoal/50 border border-white/10 text-sm text-ivory/50">
                No enquiries or AI-scored leads yet.
              </div>
            )}
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="bg-charcoal/65 border border-white/[0.08] p-6 space-y-4 text-xs"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-serif text-2xl text-soft-white">{lead.fullName}</span>
                      <span className="px-2.5 py-0.5 border border-gold/45 bg-gold/10 text-gold font-semibold">
                        Score: {lead.totalScore}/100
                      </span>
                      <span className="text-ivory/45">{lead.aiBookingInterest} Intent</span>
                    </div>
                    <p className="text-ivory/65 mt-1">
                      {lead.email} {lead.phone ? `• ${lead.phone}` : ""} &bull; Source: {lead.source}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Lead CRM Category"
                      value={lead.category}
                      onChange={(e) =>
                        updateLead(lead.id, { category: e.target.value, resyncSheets: true })
                      }
                      className="bg-obsidian border border-gold/40 px-3 py-2 text-xs text-ivory"
                    >
                      {LEAD_CATEGORIES.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.sheetName}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => updateLead(lead.id, { resyncSheets: true })}
                      className="btn-outline px-3 py-2 text-[10px]"
                    >
                      Sync Sheets
                    </button>
                  </div>
                </div>

                {lead.aiSummary && (
                  <p className="p-3 bg-obsidian/70 border-l-2 border-gold text-ivory/75">
                    {lead.aiSummary}
                  </p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px] uppercase tracking-wider text-ivory/50">
                  <div>Intent: {lead.scoreBookingIntent}/35</div>
                  <div>Date: {lead.scoreDateClarity}/20</div>
                  <div>Service: {lead.scoreServiceClarity}/15</div>
                  <div>Contact: {lead.scoreContactCompleteness}/15</div>
                  <div>Urgency: {lead.scoreUrgency}/15</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* I. SETTINGS & BUSINESS HOURS */}
        {activeTab === "settings" && settings && (
          <form
            onSubmit={saveSettings}
            className="bg-charcoal/65 border border-white/[0.08] p-6 sm:p-8 space-y-6 max-w-3xl"
          >
            <h2 className="font-serif text-2xl text-soft-white">Business Information &amp; Hours</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="editorial-label">Business Email</label>
                <input
                  value={settings.email || ""}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="editorial-input"
                />
              </div>
              <div>
                <label className="editorial-label">Phone (Optional — Leave blank until approved)</label>
                <input
                  value={settings.phone || ""}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  placeholder="Not yet published"
                  className="editorial-input"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="editorial-label">Operating Hours (America/Toronto)</label>
              {(settings.hoursJson || []).map((row: any, idx: number) => (
                <div key={row.day} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                  <span className="text-xs text-ivory/85 font-medium">{row.day}</span>
                  <input
                    placeholder="Status (e.g. Open / Closed)"
                    value={row.status || ""}
                    onChange={(e) => {
                      const next = [...settings.hoursJson];
                      next[idx] = { ...next[idx], status: e.target.value };
                      setSettings({ ...settings, hoursJson: next });
                    }}
                    className="editorial-input py-2 text-xs"
                  />
                  <input
                    placeholder="Open (e.g. 10:00 AM)"
                    value={row.open || ""}
                    onChange={(e) => {
                      const next = [...settings.hoursJson];
                      next[idx] = { ...next[idx], open: e.target.value };
                      setSettings({ ...settings, hoursJson: next });
                    }}
                    className="editorial-input py-2 text-xs"
                  />
                  <input
                    placeholder="Close (e.g. 7:00 PM)"
                    value={row.close || ""}
                    onChange={(e) => {
                      const next = [...settings.hoursJson];
                      next[idx] = { ...next[idx], close: e.target.value };
                      setSettings({ ...settings, hoursJson: next });
                    }}
                    className="editorial-input py-2 text-xs"
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="btn-gold">
              Save Business Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
