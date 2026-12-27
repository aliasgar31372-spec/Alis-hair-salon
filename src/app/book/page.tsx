import type { Metadata } from "next";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { BookingForm } from "@/components/BookingForm";
import { getBusinessSettings, getPublicBarbers, getPublicServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Request your online barber appointment at Ali's Hair Salon in Scarborough, ON. Choose your service, preferred barber, date, and Toronto time slot.",
};

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; barber?: string }>;
}) {
  const params = await searchParams;
  const [services, barbers, settings] = await Promise.all([
    getPublicServices(),
    getPublicBarbers(),
    getBusinessSettings(),
  ]);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Online Booking"
          title="Request Your Appointment"
          description="Select your grooming service, preferred barber, date, and Toronto (ET) time slot. Confirmation is sent by email after our team verifies availability."
          backgroundImage="/images/hero-barber.jpg"
        />

        <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <BookingForm
              services={services}
              barbers={barbers}
              initialServiceSlug={params.service}
              initialBarberId={params.barber}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="luxury-card p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-2xl text-soft-white">How Booking Works</h2>
              <ol className="space-y-4 text-sm text-ivory/70">
                <li className="flex gap-3">
                  <span className="text-gold font-serif text-lg leading-none">01</span>
                  <span>Choose your service, preferred barber, date, and time slot (Toronto).</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-gold font-serif text-lg leading-none">02</span>
                  <span>
                    Receive an instant reference number and email acknowledging your{" "}
                    <strong className="text-ivory">Pending</strong> request.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-gold font-serif text-lg leading-none">03</span>
                  <span>
                    Our team confirms staff availability and sends your official confirmation email.
                  </span>
                </li>
              </ol>
            </div>

            <div className="luxury-card p-6 sm:p-7 space-y-4 text-sm text-ivory/70">
              <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold">Studio Details</h3>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-soft-white">{settings.addressLine1}</p>
                  <p>{settings.addressLine2}</p>
                  <p>{settings.country}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gold shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-gold break-all">
                  {settings.email}
                </a>
              </div>
              <div className="pt-3 border-t border-white/[0.08] flex items-start gap-2.5 text-xs text-ivory/50">
                <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>
                  All bookings are handled directly through this website and email — no third-party
                  messaging apps required.
                </span>
              </div>
            </div>
          </aside>
        </section>
      </main>
      <Footer />
    </div>
  );
}
