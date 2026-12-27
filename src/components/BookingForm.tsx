"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Clock, Info, Loader2 } from "lucide-react";
import { DEFAULT_TIME_SLOTS } from "@/lib/constants";
import { formatPriceDisplay, getTodayTorontoDateString } from "@/lib/utils";
import type { ServiceCardData } from "./ServiceCard";
import type { BarberCardData } from "./BarberCard";

interface BookingFormProps {
  services: ServiceCardData[];
  barbers: BarberCardData[];
  initialServiceSlug?: string;
  initialBarberId?: string;
}

interface SlotInfo {
  time: string;
  available: boolean;
}

interface BookingResult {
  referenceNumber: string;
  status: string;
  message: string;
  previewMode?: boolean;
  summary: {
    serviceName: string;
    barberName: string;
    preferredDate: string;
    preferredTime: string;
  };
}

export function BookingForm({
  services,
  barbers,
  initialServiceSlug,
  initialBarberId,
}: BookingFormProps) {
  const defaultService =
    services.find((s) => s.slug === initialServiceSlug || s.id === initialServiceSlug) ||
    services[0];

  const todayStr = useMemo(() => getTodayTorontoDateString(), []);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState(defaultService?.id || "");
  const [barberId, setBarberId] = useState(initialBarberId || "any");
  const [preferredDate, setPreferredDate] = useState(todayStr);
  const [preferredTime, setPreferredTime] = useState("");
  const [instructions, setInstructions] = useState("");
  const [contactConsent, setContactConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [slots, setSlots] = useState<SlotInfo[]>(
    DEFAULT_TIME_SLOTS.map((time) => ({ time, available: true }))
  );
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);

  // Stable idempotency key per session attempt to prevent duplicate submissions
  const [idempotencyKey, setIdempotencyKey] = useState("");
  useEffect(() => {
    setIdempotencyKey(
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `bk-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    );
  }, []);

  const selectedService = services.find((s) => s.id === serviceId);

  useEffect(() => {
    if (!preferredDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    const params = new URLSearchParams({
      date: preferredDate,
      barberId: barberId || "any",
      serviceId: serviceId || "",
    });
    fetch(`/api/availability?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.slots)) {
          setSlots(data.slots);
          if (
            preferredTime &&
            data.slots.some((s: SlotInfo) => s.time === preferredTime && !s.available)
          ) {
            setPreferredTime("");
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [preferredDate, barberId, serviceId, preferredTime]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!preferredTime) {
      setError("Please select a preferred appointment time.");
      return;
    }
    if (!contactConsent) {
      setError("Please confirm contact consent so we can send your booking status by email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          serviceId,
          barberId: barberId === "any" ? null : barberId,
          preferredDate,
          preferredTime,
          instructions,
          contactConsent: true,
          marketingOptIn,
          idempotencyKey,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit booking request. Please try again.");
        setSubmitting(false);
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while submitting your booking request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="bg-charcoal/70 border border-gold/40 p-8 sm:p-12 space-y-6">
        <div className="flex items-center gap-3 text-gold">
          <CheckCircle2 className="w-7 h-7" />
          <span className="text-xs uppercase tracking-[0.26em] font-semibold">
            Request Received &bull; Status: {result.status}
          </span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl font-light text-soft-white">
          Thank You — Your Booking Request Is Pending Review
        </h2>

        <p className="text-sm text-ivory/70 leading-relaxed max-w-2xl">
          {result.message}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-obsidian/90 border border-white/10 p-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/45">
              Booking Reference
            </p>
            <p className="font-serif text-2xl text-gold mt-1">{result.referenceNumber}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/45">
              Current Status
            </p>
            <p className="text-sm uppercase tracking-[0.18em] text-amber-300 mt-2">
              {result.status} (Awaiting Confirmation)
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/45">Service</p>
            <p className="text-sm text-ivory mt-1">{result.summary.serviceName}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/45">
              Preferred Barber
            </p>
            <p className="text-sm text-ivory mt-1">{result.summary.barberName}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/45">Date</p>
            <p className="text-sm text-ivory mt-1">{result.summary.preferredDate}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/45">
              Time (Toronto / ET)
            </p>
            <p className="text-sm text-ivory mt-1">{result.summary.preferredTime}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setResult(null);
            setPreferredTime("");
            setInstructions("");
            setIdempotencyKey(`bk-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
          }}
          className="btn-outline"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-charcoal/65 border border-white/[0.08] p-6 sm:p-10 space-y-8"
      noValidate
    >
      {/* Important notice */}
      <div className="flex items-start gap-3 p-4 bg-obsidian/80 border border-gold/30 text-xs text-ivory/75 leading-relaxed">
        <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
        <p>
          All online submissions are recorded as{" "}
          <strong className="text-gold">Pending Requests</strong> and are{" "}
          <strong>not automatically confirmed</strong>. Our team checks barber availability in the{" "}
          <span className="text-ivory">America/Toronto</span> timezone and emails your official
          confirmation.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 border border-red-500/45 bg-red-500/10 text-red-200 text-sm"
        >
          {error}
        </div>
      )}

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {/* Step 1: Service & Barber */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="bk-service" className="editorial-label">
            Select Service *
          </label>
          <select
            id="bk-service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            required
            className="editorial-input"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id} className="bg-obsidian">
                {s.name} ({s.durationMinutes} min)
              </option>
            ))}
          </select>
          {selectedService && (
            <p className="mt-2 text-xs text-gold/85">
              {formatPriceDisplay(
                selectedService.priceCents,
                selectedService.priceLabel,
                selectedService.isPlaceholderPrice
              )}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="bk-barber" className="editorial-label">
            Preferred Barber
          </label>
          <select
            id="bk-barber"
            value={barberId}
            onChange={(e) => setBarberId(e.target.value)}
            className="editorial-input"
          >
            <option value="any" className="bg-obsidian">
              First Available Barber
            </option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id} className="bg-obsidian">
                {b.name} — {b.specialization}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Step 2: Date & Time Slots */}
      <div className="space-y-4">
        <div className="max-w-xs">
          <label htmlFor="bk-date" className="editorial-label">
            Preferred Date (Toronto) *
          </label>
          <input
            id="bk-date"
            type="date"
            min={todayStr}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            required
            className="editorial-input"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="editorial-label mb-0">Preferred Time Slot (ET) *</span>
            {loadingSlots && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-gold">
                <Loader2 className="w-3 h-3 animate-spin" /> Checking availability
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {slots.map((slot) => {
              const selected = preferredTime === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => setPreferredTime(slot.time)}
                  className={`py-2.5 px-2 text-xs tracking-wider border transition-all duration-200 ${
                    !slot.available
                      ? "border-white/5 bg-white/[0.02] text-ivory/25 line-through cursor-not-allowed"
                      : selected
                      ? "border-gold bg-gold text-obsidian font-semibold"
                      : "border-white/15 bg-obsidian/70 text-ivory/80 hover:border-gold/60"
                  }`}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 3: Client Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label htmlFor="bk-name" className="editorial-label">
            Full Name *
          </label>
          <input
            id="bk-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            required
            className="editorial-input"
          />
        </div>
        <div>
          <label htmlFor="bk-email" className="editorial-label">
            Email Address *
          </label>
          <input
            id="bk-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="editorial-input"
          />
        </div>
        <div>
          <label htmlFor="bk-phone" className="editorial-label">
            Phone Number *
          </label>
          <input
            id="bk-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (416) 000-0000"
            required
            className="editorial-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="bk-notes" className="editorial-label">
          Additional Instructions (Optional)
        </label>
        <textarea
          id="bk-notes"
          rows={3}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Style preferences, hair length notes, or special requests..."
          className="editorial-input resize-none"
        />
      </div>

      {/* Consent */}
      <div className="space-y-3 pt-2 border-t border-white/[0.08]">
        <label className="flex items-start gap-3 text-xs text-ivory/75 cursor-pointer">
          <input
            type="checkbox"
            checked={contactConsent}
            onChange={(e) => setContactConsent(e.target.checked)}
            required
            className="mt-0.5 accent-[#C8A76B]"
          />
          <span>
            I agree to be contacted by email or phone regarding this appointment request in
            accordance with the Ali&apos;s Hair Salon Privacy Policy. *
          </span>
        </label>

        <label className="flex items-start gap-3 text-xs text-ivory/55 cursor-pointer">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-0.5 accent-[#C8A76B]"
          />
          <span>
            Optional: Send me occasional salon updates and seasonal offers (unsubscribe anytime).
          </span>
        </label>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-xs text-ivory/50">
          <Clock className="w-3.5 h-3.5 text-gold" />
          <span>No deposit required online &bull; Confirmation sent via email</span>
        </div>

        <button type="submit" disabled={submitting} className="btn-gold">
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting Request...
            </>
          ) : (
            <>
              <CalendarCheck className="w-4 h-4" />
              Request Appointment
            </>
          )}
        </button>
      </div>
    </form>
  );
}
