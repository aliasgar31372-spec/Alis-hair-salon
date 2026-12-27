import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ServiceCard } from "@/components/ServiceCard";
import { FadeReveal } from "@/components/MotionPrimitives";
import { getPublicServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Services & Pricing",
  description:
    "Explore classic haircuts, skin fades, beard trims, kids haircuts, hair styling, and hair colouring at Ali's Hair Salon in Scarborough.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await getPublicServices();
  const hasPlaceholders = services.some((s) => s.isPlaceholderPrice);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Services & Pricing"
          title="Tailored Cuts & Grooming Rituals"
          description="Affordable-to-mid-range men's grooming designed for consistency and crisp finish. Every service includes consultation and finishing detail."
          backgroundImage="/images/service-combo.jpg"
        />

        <section className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          {hasPlaceholders && (
            <div className="flex items-start gap-3 p-4 bg-charcoal/70 border border-gold/35 text-xs text-ivory/75">
              <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <p>
                <strong className="text-gold">Pricing Notice:</strong> Exact service prices are
                shown as editable placeholders until approved by the salon owner. Authorized
                administrators can update prices, durations, and descriptions anytime inside{" "}
                <Link href="/admin" className="text-gold underline hover:text-gold-light">
                  Admin &rarr; Service Management
                </Link>
                .
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {services.map((service, i) => (
              <FadeReveal key={service.id} delay={i * 0.05}>
                <ServiceCard service={service} />
              </FadeReveal>
            ))}
          </div>

          <div className="pt-10 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-serif text-3xl text-soft-white font-light">
                Unsure Which Service Fits Best?
              </h2>
              <p className="text-sm text-ivory/60 mt-1">
                Mention your style goals in the booking notes or send us an email enquiry.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/book" className="btn-gold">
                Book Appointment
              </Link>
              <Link href="/contact" className="btn-outline">
                Ask a Question
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
