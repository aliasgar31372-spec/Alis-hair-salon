import { FadeReveal, GoldRule } from "./MotionPrimitives";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  backgroundImage?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  backgroundImage = "/images/hero-barber.jpg",
}: PageHeaderProps) {
  return (
    <section className="relative pt-36 pb-20 sm:pt-44 sm:pb-24 overflow-hidden border-b border-white/[0.08] bg-obsidian">
      <img
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/75 to-obsidian" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <FadeReveal y={20}>
          <div className="flex items-center gap-3 mb-5">
            <GoldRule className="w-8" />
            <span className="text-[11px] uppercase tracking-[0.28em] text-gold font-medium">
              {eyebrow}
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-soft-white tracking-[0.02em] leading-[1.08] max-w-3xl">
            {title}
          </h1>
          <p className="mt-5 text-sm sm:text-base text-ivory/65 max-w-2xl leading-relaxed">
            {description}
          </p>
        </FadeReveal>
      </div>
    </section>
  );
}
