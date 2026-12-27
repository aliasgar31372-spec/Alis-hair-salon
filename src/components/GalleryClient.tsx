"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Expand, X } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

export interface GalleryCardData {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
}

export function GalleryClient({ items }: { items: GalleryCardData[] }) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [selected, setSelected] = useState<GalleryCardData | null>(null);

  const filtered =
    activeCategory === "ALL"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="space-y-16">
      {/* Interactive Before & After Comparison */}
      <div className="border-b border-white/[0.08] pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold mb-2">
              Transformation Showcase
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-soft-white">
              Before &amp; After Detail
            </h2>
          </div>
          <p className="text-xs text-ivory/50 max-w-sm">
            Drag the gold slider across the frame to preview the interactive comparison module.
          </p>
        </div>
        <BeforeAfterSlider imageSrc="/images/service-combo.jpg" />
      </div>

      {/* Category Filters */}
      <div>
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-10" role="tablist" aria-label="Gallery category filters">
          {GALLERY_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.key)}
                className={`px-4 py-2 text-[11px] uppercase tracking-[0.2em] border transition-all duration-300 ${
                  active
                    ? "bg-gold text-obsidian border-gold font-semibold"
                    : "border-white/15 text-ivory/70 hover:border-gold/50 hover:text-ivory"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Masonry-inspired responsive grid */}
        <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          <AnimatePresence>
            {filtered.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
                onClick={() => setSelected(item)}
                className="group relative block w-full break-inside-avoid overflow-hidden border border-white/[0.08] bg-charcoal text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                <img
                  src={item.imageUrl}
                  alt={item.altText}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    idx % 3 === 1 ? "aspect-[3/4]" : "aspect-[4/3]"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-gold mb-1">
                      {item.category.replace(/_/g, " ")}
                    </p>
                    <h3 className="font-serif text-xl text-soft-white">{item.title}</h3>
                  </div>
                  <span className="w-9 h-9 border border-white/25 bg-obsidian/60 flex items-center justify-center text-ivory group-hover:border-gold group-hover:text-gold transition-colors shrink-0">
                    <Expand className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="py-16 text-center border border-white/10 bg-charcoal/40 text-ivory/55 text-sm">
            No photographs in this category yet. Upload images in Admin &rarr; Gallery Management.
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-obsidian/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 w-11 h-11 border border-white/20 flex items-center justify-center text-ivory hover:border-gold hover:text-gold transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="max-w-4xl w-full bg-charcoal border border-white/10 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selected.imageUrl}
                alt={selected.altText}
                className="w-full max-h-[75vh] object-contain bg-obsidian"
              />
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-gold">
                    {selected.category.replace(/_/g, " ")}
                  </p>
                  <h3 className="font-serif text-2xl text-soft-white mt-0.5">{selected.title}</h3>
                </div>
                <p className="text-xs text-ivory/55">{selected.altText}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
