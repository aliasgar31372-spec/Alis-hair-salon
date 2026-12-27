import type { Metadata } from "next";
import { Info, Star } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import { TestimonialSubmitForm } from "@/components/TestimonialSubmitForm";
import { getPublicTestimonials } from "@/lib/data";

export const metadata: Metadata = {
  title: "Customer Testimonials",
  description:
    "Read verified customer testimonials and share your visit experience with Ali's Hair Salon in Scarborough, Toronto.",
};

export const dynamic = "force-dynamic";

export default async function TestimonialsPage() {
  const testimonials = await getPublicTestimonials();
  const hasPlaceholders = testimonials.some((t) => t.isPlaceholder);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Customer Testimonials"
          title="Words From Our Chairs"
          description="Every published review is approved by the salon owner for authenticity. We never fabricate customer feedback or SEO ratings."
          backgroundImage="/images/service-styling.jpg"
        />

        <section className="py-20 sm:py-28 max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
          {hasPlaceholders && (
            <div className="flex items-start gap-3 p-4 bg-charcoal/70 border border-gold/35 text-xs text-ivory/75">
              <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <p>
                <strong className="text-gold">Development Notice:</strong> The reviews displayed
                below are clearly marked sample placeholders for previewing layout and carousel
                animations. Approve real customer reviews or remove samples in Admin &rarr;
                Testimonials Management.
              </p>
            </div>
          )}

          <TestimonialCarousel items={testimonials} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <article key={t.id} className="luxury-card p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          i < t.rating
                            ? "w-3.5 h-3.5 fill-gold text-gold"
                            : "w-3.5 h-3.5 text-white/20"
                        }
                      />
                    ))}
                  </div>
                  {t.isPlaceholder && (
                    <span className="text-[9px] uppercase tracking-[0.18em] text-gold border border-gold/40 px-2 py-0.5">
                      Sample
                    </span>
                  )}
                </div>
                <p className="text-sm text-ivory/75 leading-relaxed flex-1">&ldquo;{t.comment}&rdquo;</p>
                <div className="pt-4 border-t border-white/[0.08]">
                  <p className="text-sm text-soft-white font-medium">{t.displayName}</p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-ivory/45 mt-0.5">
                    {t.reviewDate}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="max-w-3xl mx-auto pt-8">
            <TestimonialSubmitForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
