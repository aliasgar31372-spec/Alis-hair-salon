"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Scissors } from "lucide-react";

export interface BarberCardData {
  id: string;
  slug: string;
  name: string;
  title: string;
  specialization: string;
  experienceLabel: string;
  bio: string;
  imageUrl: string;
  isPlaceholder?: boolean;
}

export function BarberCard({ barber }: { barber: BarberCardData }) {
  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group luxury-card flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-obsidian">
        <img
          src={barber.imageUrl}
          alt={barber.name}
          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
        {barber.isPlaceholder && (
          <span className="absolute top-4 left-4 bg-obsidian/90 border border-gold/45 text-gold px-3 py-1 text-[10px] uppercase tracking-[0.18em]">
            Dev Placeholder
          </span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-serif text-2xl font-normal text-soft-white group-hover:text-gold transition-colors">
          {barber.name}
        </h3>
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold mt-1">
          {barber.title}
        </p>

        <div className="mt-4 pt-4 border-t border-white/[0.08] space-y-2 text-xs text-ivory/70">
          <p className="flex items-center gap-2">
            <Scissors className="w-3.5 h-3.5 text-gold shrink-0" />
            <span>{barber.specialization}</span>
          </p>
          <p className="text-ivory/50">{barber.experienceLabel}</p>
        </div>

        <p className="mt-4 text-sm text-ivory/60 leading-relaxed flex-1 mb-6">
          {barber.bio}
        </p>

        <Link
          href={`/book?barber=${encodeURIComponent(barber.id)}`}
          className="btn-outline w-full justify-between px-4 py-3 text-[11px]"
        >
          <span>Book With This Barber</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.article>
  );
}
