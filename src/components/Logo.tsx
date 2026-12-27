import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
  href?: string;
}

export function Logo({ className, compact = false, href = "/" }: LogoProps) {
  const inner = (
    <span className={cn("inline-flex flex-col items-start leading-none select-none group", className)}>
      <span className="flex items-center gap-2.5">
        <span
          className={cn(
            "font-serif font-light uppercase text-ivory tracking-[0.28em] transition-colors duration-300 group-hover:text-soft-white",
            compact ? "text-lg" : "text-xl sm:text-2xl"
          )}
        >
          Ali&apos;s
        </span>
        <span className="h-[1px] w-5 bg-gold/75 transition-all duration-300 group-hover:w-7 group-hover:bg-gold" />
      </span>
      <span
        className={cn(
          "uppercase text-gold font-sans font-medium tracking-[0.34em] mt-1",
          compact ? "text-[8px]" : "text-[9px]"
        )}
      >
        Hair Salon
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label="Ali's Hair Salon Home" className="inline-flex focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold">
      {inner}
    </Link>
  );
}
