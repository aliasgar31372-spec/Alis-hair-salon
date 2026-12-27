"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          scrolled || !isHome
            ? "bg-obsidian/92 backdrop-blur-md border-b border-white/[0.08] py-4"
            : "bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent py-6"
        )}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 py-1",
                    active ? "text-gold" : "text-ivory/75 hover:text-soft-white"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-gold"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            <Link
              href="/admin"
              className="text-[10px] uppercase tracking-[0.22em] text-ivory/45 hover:text-gold transition-colors"
            >
              Admin
            </Link>
            <Link href="/book" className="btn-gold px-5 py-2.5 text-[11px]">
              <Calendar className="w-3.5 h-3.5" />
              Book Now
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-ivory hover:text-gold transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 top-[72px] z-40 bg-obsidian/98 backdrop-blur-xl lg:hidden flex flex-col px-6 py-10 border-t border-white/10"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "font-serif text-3xl font-light tracking-[0.06em] border-b border-white/[0.06] pb-3 transition-colors",
                      active ? "text-gold" : "text-ivory/85 hover:text-gold"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-8 flex flex-col gap-3">
              <Link href="/book" className="btn-gold w-full justify-center">
                <Calendar className="w-4 h-4" />
                Book Your Appointment
              </Link>
              <Link
                href="/admin"
                className="text-center text-xs uppercase tracking-[0.22em] text-ivory/50 hover:text-gold py-2"
              >
                Admin Dashboard
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
