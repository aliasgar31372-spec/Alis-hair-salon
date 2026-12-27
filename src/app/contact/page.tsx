import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/ContactForm";
import { getBusinessSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Visit Ali's Hair Salon at 6415 Steeles Avenue East, Scarborough, ON M1X 0C7. Send an enquiry online or get directions.",
};

export const dynamic = "force-dynamic";

interface HourEntry {
  day: string;
  status: string;
  open?: string;
  close?: string;
}

export default async function ContactPage() {
  const settings = await getBusinessSettings();
  const hours = Array.isArray(settings.hoursJson) ? (settings.hoursJson as unknown as HourEntry[]) : [];

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Location & Contact"
          title="Get in Touch With Our Studio"
          description="Reach Ali's Hair Salon in Scarborough, ON by email or submit your enquiry below. Ready to book? Head straight to our online booking calendar."
          backgroundImage="/images/service-combo.jpg"
        />

        <section className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="luxury-card p-7 space-y-5 text-sm">
                <h2 className="font-serif text-3xl font-light text-soft-white">
                  {settings.businessName}
                </h2>

                <div className="flex items-start gap-3 text-ivory/75">
                  <MapPin className="w-4 h-4 text-gold shrink-0 mt-1" />
                  <div>
                    <p className="text-soft-white font-medium">{settings.addressLine1}</p>
                    <p>{settings.addressLine2}</p>
                    <p>{settings.country}</p>
                    <a
                      href={settings.mapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-gold hover:text-gold-light mt-2"
                    >
                      Open Directions <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-ivory/75">
                  <Mail className="w-4 h-4 text-gold shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-gold break-all">
                    {settings.email}
                  </a>
                </div>

                {settings.phone && (
                  <div className="flex items-center gap-3 text-ivory/75">
                    <Phone className="w-4 h-4 text-gold shrink-0" />
                    <span>{settings.phone}</span>
                  </div>
                )}

                <div className="pt-4 border-t border-white/[0.08]">
                  <Link href="/book" className="btn-gold w-full justify-center">
                    Book Online Now
                  </Link>
                </div>
              </div>

              <div className="luxury-card p-7 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" /> Business Hours
                  </h3>
                  <span className="text-[10px] text-ivory/40 uppercase tracking-widest">
                    Toronto / ET
                  </span>
                </div>
                <ul className="divide-y divide-white/[0.06] text-xs">
                  {hours.map((entry) => (
                    <li key={entry.day} className="py-2.5 flex items-center justify-between gap-4">
                      <span className="text-ivory/80 font-medium">{entry.day}</span>
                      <span className="text-ivory/50 text-right">
                        {entry.open && entry.close ? `${entry.open} – ${entry.close}` : entry.status}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-ivory/40 leading-relaxed pt-1">
                  Business hours are editable from Admin &rarr; Settings &amp; Hours and are never
                  fabricated automatically.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>

          {/* Embedded Google Maps */}
          <div className="border border-white/10 bg-charcoal overflow-hidden aspect-[16/9] sm:aspect-[21/9]">
            <iframe
              title="Ali's Hair Salon Location Map"
              src={settings.mapsEmbedUrl}
              className="w-full h-full grayscale contrast-110 opacity-90"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
