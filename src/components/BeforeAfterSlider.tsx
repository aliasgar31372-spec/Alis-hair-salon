"use client";

import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  imageSrc: string;
  title?: string;
  caption?: string;
}

export function BeforeAfterSlider({
  imageSrc,
  title = "Precision Fade & Beard Contour",
  caption = "Interactive comparison preview — replace with real client before/after pairs via Admin → Gallery Management.",
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(52);

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-[4/5] sm:aspect-[16/10] w-full overflow-hidden border border-white/10 bg-charcoal select-none group"
        aria-label="Before and after comparison slider"
      >
        {/* After layer (full sharp colour editorial finish) */}
        <img
          src={imageSrc}
          alt={`${title} — after grooming`}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Before layer (clipped stylized preview representing pre-detail baseline) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={imageSrc}
            alt={`${title} — pre-service baseline preview`}
            className="w-full h-full object-cover object-center grayscale contrast-75 brightness-75 blur-[1px]"
          />
        </div>

        {/* Labels */}
        <span className="absolute top-4 left-4 bg-obsidian/85 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-ivory/80">
          Before (Demo)
        </span>
        <span className="absolute top-4 right-4 bg-gold/95 text-obsidian px-3 py-1 text-[10px] uppercase tracking-[0.22em] font-semibold">
          After
        </span>

        {/* Divider handle */}
        <div
          className="absolute top-0 bottom-0 w-[1px] bg-gold pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-obsidian/90 border border-gold flex items-center justify-center text-gold shadow-luxury">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Accessible range input spanning entire image for mouse, touch, and keyboard */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Adjust before and after comparison position"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
        />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ivory/50">
        <span className="font-serif text-lg text-ivory/90">{title}</span>
        <span>{caption}</span>
      </div>
    </div>
  );
}
