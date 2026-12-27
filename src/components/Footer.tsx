import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Logo } from "./Logo";
import { BUSINESS_INFO, NAV_LINKS } from "@/lib/constants";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B0B0B] border-t border-white/[0.08] text-ivory/75">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-5">
            <Logo />
            <p className="text-sm text-ivory/55 leading-relaxed max-w-sm">
              Professional barbering and refined men&apos;s grooming in Scarborough, Toronto.
              Craftsmanship, consistency, and an approachable experience built around you.
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-gold/80">
              <ShieldCheck className="w-3.5 h-3.5" />
              Online Appointments Only
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold mb-5">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-ivory/65 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/book" className="text-ivory/65 hover:text-gold transition-colors">
                  Book Appointment
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold mb-5">
              Visit &amp; Contact
            </h3>
            <div className="space-y-4 text-sm text-ivory/65">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-ivory/85">{BUSINESS_INFO.addressLine1}</p>
                  <p>{BUSINESS_INFO.addressLine2}</p>
                  <p>{BUSINESS_INFO.country}</p>
                  <a
                    href={BUSINESS_INFO.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.18em] text-gold hover:text-gold-light mt-2"
                  >
                    Get Directions <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gold shrink-0" />
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="hover:text-gold transition-colors break-all"
                >
                  {BUSINESS_INFO.email}
                </a>
              </div>

              <p className="text-xs text-ivory/45 leading-relaxed">
                Operating hours are managed by the salon owner via the Admin Dashboard and will be
                published once confirmed.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold mb-5">
              Legal &amp; Portal
            </h3>
            <ul className="space-y-3 text-sm mb-8">
              <li>
                <Link href="/privacy" className="text-ivory/65 hover:text-gold transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-ivory/65 hover:text-gold transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>

            <Link href="/book" className="btn-outline w-full text-center px-4 py-3 text-[11px]">
              Reserve Chair
            </Link>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/40">
          <p>&copy; {year} {BUSINESS_INFO.name}. All rights reserved.</p>
          <p>6415 Steeles Avenue East, Scarborough, ON &bull; Timezone: America/Toronto</p>
        </div>
      </div>
    </footer>
  );
}
