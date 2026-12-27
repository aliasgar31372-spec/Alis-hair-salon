import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { fromZonedTime, formatInTimeZone } from "date-fns-tz";
import { addMinutes } from "date-fns";

export const TORONTO_TIMEZONE = "America/Toronto";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function sanitizeText(input: string, maxLength = 2000): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+\-().\s]/g, "").trim();
}

export function generateBookingReference(): string {
  const now = new Date();
  const y = formatInTimeZone(now, TORONTO_TIMEZONE, "yyMMdd");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = new Uint8Array(4);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) suffix += chars[bytes[i] % chars.length];
  } else {
    for (let i = 0; i < 4; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `AHS-${y}-${suffix}`;
}

export function parseTorontoSlotToUtc(
  dateStr: string,
  timeStr: string,
  durationMinutes: number
): { startAtUtc: Date; endAtUtc: Date } {
  const cleanDate = dateStr.trim();
  const cleanTime = timeStr.trim();
  const localIso = `${cleanDate}T${cleanTime}:00`;
  const startAtUtc = fromZonedTime(localIso, TORONTO_TIMEZONE);
  const endAtUtc = addMinutes(startAtUtc, Math.max(durationMinutes, 15));
  return { startAtUtc, endAtUtc };
}

export function formatTorontoDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatInTimeZone(d, TORONTO_TIMEZONE, "MMM d, yyyy 'at' h:mm a zzz");
}

export function getTodayTorontoDateString(): string {
  return formatInTimeZone(new Date(), TORONTO_TIMEZONE, "yyyy-MM-dd");
}

export function formatPriceDisplay(
  priceCents: number | null | undefined,
  priceLabel: string | null | undefined,
  isPlaceholderPrice?: boolean
): string {
  if (!isPlaceholderPrice && typeof priceCents === "number" && priceCents >= 0) {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(priceCents / 100);
  }
  return priceLabel || "Price TBD (Editable)";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
