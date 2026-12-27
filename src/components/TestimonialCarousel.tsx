"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";

export interface TestimonialItem {
  id: string;
  displayName: string;
  rating: number;
  comment: string;
  reviewDate: string;
  imageUrl?: string | null;
  isPlaceholder?: boolean;
}

export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [index, setIndex] = useState(0);

  if (!items.length) return null;
  const current = items[index % items.length];

  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <div className="relative bg-charcoal/55 border border-white/[0.08] p-8 sm:p-12 lg:p-16">
      <Quote className="w-10 h-10 text-gold/25 mb-6" />

      <div className="min-h-[190px] sm:min-h-[160px] flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-1" aria-label={`${current.rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={
                    i < current.rating
                      ? "w-4 h-4 fill-gold text-gold"
                      : "w-4 h-4 text-white/20"
                  }
                />
              ))}
              {current.isPlaceholder && (
                <span className="ml-3 text-[10px] uppercase tracking-[0.2em] px-2 py-0.5 border border-gold/40 text-gold bg-gold/10">
                  Sample Placeholder
                </span>
              )}
            </div>

            <blockquote className="font-serif text-2xl sm:text-3xl font-light text-soft-white leading-[1.38] max-w-3xl">
              &ldquo;{current.comment}&rdquo;
            </blockquote>

            <div className="flex items-center gap-4 pt-2">
              {current.imageUrl && (
                <img
                  src={current.imageUrl}
                  alt={current.displayName}
                  className="w-11 h-11 rounded-full object-cover border border-gold/40"
                />
              )}
              <div>
                <p className="text-sm font-medium text-ivory tracking-wide">
                  {current.displayName}
                </p>
                <p className="text-xs uppercase tracking-[0.18em] text-ivory/45">
                  {current.reviewDate}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {items.length > 1 && (
        <div className="mt-8 pt-6 border-t border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show review ${i + 1}`}
                className={`h-[2px] transition-all duration-300 ${
                  i === index ? "w-8 bg-gold" : "w-4 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="w-10 h-10 border border-white/15 flex items-center justify-center text-ivory/75 hover:border-gold hover:text-gold transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="w-10 h-10 border border-white/15 flex items-center justify-center text-ivory/75 hover:border-gold hover:text-gold transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
