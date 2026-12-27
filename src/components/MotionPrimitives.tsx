"use client";

import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  motion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </MotionConfig>
  );
}

interface FadeRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function FadeReveal({ children, className, delay = 0, y = 26 }: FadeRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function GoldRule({ className }: { className?: string }) {
  return (
    <motion.span
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: "left center" }}
      className={cn("inline-block h-[1px] w-12 bg-gold/80", className)}
    />
  );
}

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";
  return (
    <div className={cn(isCenter ? "text-center mx-auto max-w-2xl" : "max-w-2xl", className)}>
      <div
        className={cn(
          "flex items-center gap-3 mb-4",
          isCenter ? "justify-center" : "justify-start"
        )}
      >
        <GoldRule className="w-8" />
        <span className="text-[11px] uppercase tracking-[0.28em] text-gold font-medium">
          {eyebrow}
        </span>
        {isCenter && <GoldRule className="w-8" />}
      </div>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-soft-white tracking-[0.02em] leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-sm sm:text-base text-ivory/65 leading-relaxed">{description}</p>
      )}
    </div>
  );
}

export function ParallaxImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-charcoal", className)}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, scale: 1.14 }}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    </div>
  );
}

export function AnimatedStat({
  value,
  suffix = "",
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1100;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <div ref={ref} className="border-l border-gold/30 pl-5 py-1">
      <div className="font-serif text-4xl sm:text-5xl font-light text-soft-white">
        {display}
        <span className="text-gold">{suffix}</span>
      </div>
      <p className="mt-1.5 text-[11px] uppercase tracking-[0.22em] text-ivory/55">{label}</p>
    </div>
  );
}
