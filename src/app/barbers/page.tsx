import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { BarberCard } from "@/components/BarberCard";
import { FadeReveal } from "@/components/MotionPrimitives";
import { getPublicBarbers } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Barbers",
  description:
    "Meet the barbering and grooming team at Ali's Hair Salon in Scarborough, Toronto. Choose your preferred barber when booking online.",
};

export const dynamic = "force-dynamic";

export default async function BarbersPage() {
  const barbers = await getPublicBarbers();
  const hasPlaceholders = barbers.some((b) => b.isPlaceholder);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Our Barbers"
          title="Skilled Hands. Personal Attention."
          description="Built to showcase our 5–10 professional barbers. Select your preferred specialist or book with our first available chair."
          backgroundImage="/images/hero-barber.jpg"
        />

        <section className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          {hasPlaceholders && (
            <div className="flex items-start gap-3 p-4 bg-charcoal/70 border border-gold/35 text-xs text-ivory/75">
              <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <p>
                <strong className="text-gold">Development Placeholder Profiles:</strong> No staff
                names or qualifications have been fabricated. The salon owner can add, edit, or
                remove real barber profiles directly inside{" "}
                <Link href="/admin" className="text-gold underline hover:text-gold-light">
                  Admin &rarr; Team Management
                </Link>
                .
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {barbers.map((barber, i) => (
              <FadeReveal key={barber.id} delay={i * 0.06}>
                <BarberCard barber={barber} />
              </FadeReveal>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
