import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import {
  AnimatedStat,
  FadeReveal,
  ParallaxImage,
  SectionHeading,
} from "@/components/MotionPrimitives";
import { ServiceCard } from "@/components/ServiceCard";
import { BarberCard } from "@/components/BarberCard";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import {
  getBusinessSettings,
  getPublicBarbers,
  getPublicServices,
  getPublicTestimonials,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, barbers, testimonials, settings] = await Promise.all([
    getPublicServices(),
    getPublicBarbers(),
    getPublicTestimonials(),
    getBusinessSettings(),
  ]);

  const featuredServices = services.slice(0, 4);
  const featuredBarbers = barbers.slice(0, 3);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />

      <main>
        {/* 1. Full-Screen Cinematic Hero */}
        <HeroSection />

        {/* 2. Featured Services */}
        <section
          id="services-showcase"
          className="py-24 sm:py-32 border-t border-white/[0.06] bg-obsidian"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <SectionHeading
                eyebrow="Signature Grooming"
                title="Curated Barber Services"
                description="Affordable-to-mid-range craftsmanship tailored to your style. Service pricing is editable by the salon owner before launch."
              />
              <Link href="/services" className="btn-ghost-gold shrink-0">
                View All 7 Services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredServices.map((service, i) => (
                <FadeReveal key={service.id} delay={i * 0.08}>
                  <ServiceCard service={service} />
                </FadeReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Editorial About Section */}
        <section className="py-24 sm:py-32 bg-[#141414] border-y border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <ParallaxImage
                src="/images/service-classic-haircut.jpg"
                alt="Precision scissor work at Ali's Hair Salon"
                className="aspect-[4/5] border border-white/10"
              />
            </div>

            <div className="lg:col-span-6 space-y-8">
              <FadeReveal>
                <SectionHeading
                  eyebrow="The Philosophy"
                  title="Elevated Barbering Without the Pretension"
                  description="At Ali's Hair Salon in Scarborough, we combine editorial-level precision with honest, everyday accessibility. Every appointment begins with a focused consultation so your cut and beard contour suit both your features and your routine."
                />
              </FadeReveal>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-2">
                <AnimatedStat value={7} label="Core Services" />
                <AnimatedStat value={10} suffix="+" label="Team Capacity" />
                <AnimatedStat value={100} suffix="%" label="Online Booking" />
              </div>

              <FadeReveal delay={0.12}>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link href="/about" className="btn-outline">
                    Our Story <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/book" className="btn-gold">
                    Request an Appointment
                  </Link>
                </div>
              </FadeReveal>
            </div>
          </div>
        </section>

        {/* 4. Featured Team Members */}
        <section className="py-24 sm:py-32 bg-obsidian">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <SectionHeading
                eyebrow="Our Barbers"
                title="Dedicated Grooming Professionals"
                description="Built for a team of 5–10 skilled barbers. Development placeholders are clearly marked until real staff details are confirmed."
              />
              <Link href="/barbers" className="btn-ghost-gold shrink-0">
                Meet Full Team <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredBarbers.map((barber, i) => (
                <FadeReveal key={barber.id} delay={i * 0.1}>
                  <BarberCard barber={barber} />
                </FadeReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Before & After Transformation + Gallery Teaser */}
        <section className="py-24 sm:py-32 bg-[#141414] border-y border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <SectionHeading
                  eyebrow="Gallery & Craft"
                  title="Sharp Lines. Seamless Transitions."
                  description="Explore our skin fades, classic cuts, beard sculpting, and studio details. Drag the interactive slider to preview transformation comparisons."
                />
                <div className="pt-2 flex flex-wrap gap-4">
                  <Link href="/gallery" className="btn-outline">
                    Explore Full Gallery <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-7">
                <FadeReveal>
                  <BeforeAfterSlider imageSrc="/images/service-combo.jpg" />
                </FadeReveal>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Customer Testimonials */}
        <section className="py-24 sm:py-32 bg-obsidian">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-12">
              <SectionHeading
                align="center"
                eyebrow="Client Reflections"
                title="Trusted Across Scarborough"
                description="Reviews shown during development are clearly labelled placeholders. Only owner-approved customer feedback appears publicly."
              />
            </div>
            <FadeReveal>
              <TestimonialCarousel items={testimonials} />
            </FadeReveal>
            <div className="text-center mt-8">
              <Link href="/testimonials" className="btn-ghost-gold">
                Read All &amp; Leave a Review <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 7. Location & Visit */}
        <section className="py-24 sm:py-32 bg-[#141414] border-t border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <SectionHeading
                eyebrow="Visit the Studio"
                title="Conveniently Located on Steeles Ave East"
                description="Find us in Scarborough, ON with straightforward online scheduling — no phone tag or third-party messaging required."
              />

              <div className="space-y-4 pt-2 text-sm text-ivory/75">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gold mt-1 shrink-0" />
                  <div>
                    <p className="text-soft-white font-medium">{settings.addressLine1}</p>
                    <p>{settings.addressLine2}</p>
                    <p>{settings.country}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gold shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-gold transition-colors">
                    {settings.email}
                  </a>
                </div>
                <div className="flex items-center gap-3 text-xs text-ivory/50">
                  <ShieldCheck className="w-4 h-4 text-gold shrink-0" />
                  <span>Toronto / Eastern Time (ET) appointment scheduling</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href={settings.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  Directions <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link href="/contact" className="btn-ghost-gold">
                  Hours &amp; Contact <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="border border-white/10 overflow-hidden bg-charcoal aspect-[16/10]">
                <iframe
                  title="Ali's Hair Salon Map Location"
                  src={settings.mapsEmbedUrl}
                  className="w-full h-full grayscale contrast-110 opacity-90"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 8. Final Booking CTA */}
        <section className="relative py-28 sm:py-36 overflow-hidden bg-obsidian border-t border-white/[0.08]">
          <img
            src="/images/service-styling.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/80 to-obsidian" />
          <div className="relative max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <FadeReveal>
              <p className="text-[11px] uppercase tracking-[0.3em] text-gold mb-4">
                Reserve Your Seat
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-soft-white leading-[1.1]">
                Ready for Your Next Precision Cut?
              </h2>
              <p className="mt-6 text-sm sm:text-base text-ivory/65 max-w-xl mx-auto leading-relaxed">
                Submit your preferred service, barber, and date online. Our team verifies
                availability and confirms directly by email.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/book" className="btn-gold">
                  Book Your Appointment
                </Link>
                <Link href="/services" className="btn-outline">
                  Browse Services &amp; Pricing
                </Link>
              </div>
            </FadeReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
