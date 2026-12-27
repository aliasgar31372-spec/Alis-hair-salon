import type { Metadata } from "next";
import Link from "next/link";
import { Award, Clock, HeartHandshake, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { FadeReveal, ParallaxImage, SectionHeading } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Ali's Hair Salon in Scarborough, Toronto — professional barbering focused on precision, comfort, and honest everyday pricing.",
};

const PILLARS = [
  {
    icon: Award,
    title: "Craft Over Shortcuts",
    desc: "Every fade, taper, and beard contour is built deliberately using sanitized professional instruments and measured blending.",
  },
  {
    icon: HeartHandshake,
    title: "Approachable & Honest",
    desc: "Luxury presentation paired with approachable, mid-range pricing designed for recurring visits and everyday confidence.",
  },
  {
    icon: Clock,
    title: "Respect for Your Time",
    desc: "Clear Toronto-timezone online booking requests reviewed directly by the salon so you know exactly when your seat is ready.",
  },
  {
    icon: Sparkles,
    title: "Consistent Team Standard",
    desc: "Structured to support 5–10 grooming professionals aligned around cleanliness, attentive consultations, and dependable results.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="About Ali's Hair Salon"
          title="Modern Craftsmanship, Rooted in Scarborough"
          description="Built around a simple conviction: a great haircut should feel calm, intentional, and accessible to every guest who sits in our chair."
          backgroundImage="/images/service-classic-haircut.jpg"
        />

        <section className="py-24 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <SectionHeading
              eyebrow="Our Standard"
              title="A Grooming Experience Designed Around You"
            />
            <p className="text-sm sm:text-base text-ivory/70 leading-relaxed">
              Located at 6415 Steeles Avenue East in Scarborough, Ali&apos;s Hair Salon serves men
              and families looking for dependable haircuts, crisp skin fades, refined beard
              grooming, and understated styling.
            </p>
            <p className="text-sm sm:text-base text-ivory/65 leading-relaxed">
              Rather than rushing clients through noisy queues, we rely on a streamlined online
              appointment request system. Once you choose your service, preferred barber, and date,
              our team verifies availability personally and confirms by email.
            </p>
            <div className="pt-4">
              <Link href="/book" className="btn-gold">
                Book Your Appointment
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ParallaxImage
              src="/images/service-skin-fade.jpg"
              alt="Clean precision skin fade craftsmanship"
              className="aspect-[4/5] border border-white/10"
            />
          </div>
        </section>

        <section className="py-24 bg-[#141414] border-t border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <SectionHeading
              eyebrow="Core Values"
              title="What Defines Every Visit"
              align="center"
              className="mb-14"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {PILLARS.map((p, i) => (
                <FadeReveal key={p.title} delay={i * 0.08}>
                  <div className="luxury-card p-7 h-full space-y-4">
                    <p.icon className="w-6 h-6 text-gold" />
                    <h3 className="font-serif text-2xl text-soft-white">{p.title}</h3>
                    <p className="text-sm text-ivory/60 leading-relaxed">{p.desc}</p>
                  </div>
                </FadeReveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
