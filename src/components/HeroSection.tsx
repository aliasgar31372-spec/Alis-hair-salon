"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Calendar, MapPin } from "lucide-react";

export function HeroSection() {
  const heroVideoUrl = process.env.NEXT_PUBLIC_HERO_VIDEO_URL;

  return (
    <section
      aria-label="Hero showcase"
      className="relative min-h-screen flex items-center overflow-hidden bg-obsidian"
    >
      {/* Cinematic background layer (supports optional MP4 video + always-crisp poster photography) */}
      <div className="absolute inset-0">
        {heroVideoUrl ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/images/hero-barber.jpg"
            className="w-full h-full object-cover object-center opacity-70"
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
        ) : (
          <img
            src="/images/hero-barber.jpg"
            alt="Master barber performing a precision skin fade at Ali's Hair Salon"
            className="w-full h-full object-cover object-center hero-kenburns opacity-75"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/75 to-obsidian/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/50" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-20 w-full">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-3 mb-7"
          >
            <span className="h-[1px] w-10 bg-gold" />
            <span className="text-[11px] uppercase tracking-[0.3em] text-gold font-medium">
              Scarborough &bull; Men&apos;s Grooming Studio
            </span>
          </motion.div>

          <h1 className="font-serif font-light text-soft-white tracking-[0.02em] leading-[1.02]">
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.12 }}
              className="block text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem]"
            >
              PRECISION CUTS.
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28 }}
              className="block text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] text-gold italic font-normal"
            >
              TIMELESS CONFIDENCE.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.44 }}
            className="mt-7 text-base sm:text-lg text-ivory/75 max-w-xl leading-relaxed font-light"
          >
            Discover professional barbering, exceptional craftsmanship and a grooming experience
            designed around you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.6 }}
            className="mt-10 flex flex-col sm:flex-row gap-4"
          >
            <Link href="/book" className="btn-gold">
              <Calendar className="w-4 h-4" />
              Book Your Appointment
            </Link>
            <Link href="/services" className="btn-outline">
              Explore Our Services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-12 inline-flex items-center gap-2 text-xs text-ivory/55 tracking-wide"
          >
            <MapPin className="w-3.5 h-3.5 text-gold" />
            <span>6415 Steeles Avenue East, Scarborough, ON M1X 0C7</span>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#services-showcase"
        aria-label="Scroll to services"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.7 }}
        className="hidden sm:flex flex-col items-center gap-2 absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-ivory/45 hover:text-gold transition-colors"
      >
        <span className="text-[10px] uppercase tracking-[0.28em]">Scroll</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="w-4 h-4" />
        </motion.span>
      </motion.a>
    </section>
  );
}
