"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { formatPriceDisplay } from "@/lib/utils";

export interface ServiceCardData {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  durationMinutes: number;
  priceCents?: number | null;
  priceLabel?: string | null;
  isPlaceholderPrice?: boolean;
  category: string;
  imageUrl: string;
}

export function ServiceCard({ service }: { service: ServiceCardData }) {
  const priceText = formatPriceDisplay(
    service.priceCents,
    service.priceLabel,
    service.isPlaceholderPrice
  );

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group luxury-card flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-obsidian">
        <img
          src={service.imageUrl}
          alt={`${service.name} at Ali's Hair Salon`}
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/20" />
        <div className="absolute top-4 left-4">
          <span className="inline-block bg-obsidian/80 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-ivory/80">
            {service.category}
          </span>
        </div>
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-ivory/85 bg-obsidian/70 backdrop-blur-sm px-2.5 py-1 border border-white/10">
            <Clock className="w-3.5 h-3.5 text-gold" />
            {service.durationMinutes} min
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4 mb-2">
          <h3 className="font-serif text-2xl font-normal text-soft-white leading-snug group-hover:text-gold transition-colors">
            {service.name}
          </h3>
        </div>

        <p className="text-xs uppercase tracking-[0.16em] text-gold mb-4">
          {priceText}
        </p>

        <p className="text-sm text-ivory/65 leading-relaxed mb-6 flex-1">
          {service.shortDescription}
        </p>

        <Link
          href={`/book?service=${encodeURIComponent(service.slug)}`}
          className="mt-auto inline-flex items-center justify-between border-t border-white/[0.08] pt-4 text-[11px] uppercase tracking-[0.22em] text-ivory/85 group-hover:text-gold transition-colors"
        >
          <span>Book Appointment</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </motion.article>
  );
}
