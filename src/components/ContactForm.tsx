"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [contactConsent, setContactConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!contactConsent) {
      setError("Please consent to be contacted regarding your enquiry.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || null,
          subject,
          message,
          contactConsent: true,
          marketingOptIn,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        return;
      }
      setSuccess(data.message || "Your message has been sent.");
      setFullName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setContactConsent(false);
      setMarketingOptIn(false);
    } catch {
      setError("Network error while sending your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-charcoal/65 border border-white/[0.08] p-6 sm:p-10 space-y-6"
    >
      <div>
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold mb-2">
          Direct Enquiry
        </p>
        <h2 className="font-serif text-3xl font-light text-soft-white">Send Us a Message</h2>
      </div>

      {error && (
        <div role="alert" className="p-4 border border-red-500/40 bg-red-500/10 text-red-200 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 p-4 border border-gold/40 bg-gold/10 text-ivory text-sm">
          <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <input
        type="text"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="ct-name" className="editorial-label">
            Full Name *
          </label>
          <input
            id="ct-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            className="editorial-input"
          />
        </div>
        <div>
          <label htmlFor="ct-email" className="editorial-label">
            Email Address *
          </label>
          <input
            id="ct-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="editorial-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="ct-phone" className="editorial-label">
            Phone (Optional)
          </label>
          <input
            id="ct-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional callback number"
            className="editorial-input"
          />
        </div>
        <div>
          <label htmlFor="ct-subject" className="editorial-label">
            Subject *
          </label>
          <input
            id="ct-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Service question, group booking, etc."
            className="editorial-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="ct-message" className="editorial-label">
          Message *
        </label>
        <textarea
          id="ct-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our grooming team help you?"
          className="editorial-input resize-none"
        />
      </div>

      <div className="space-y-2.5 text-xs">
        <label className="flex items-start gap-3 text-ivory/75 cursor-pointer">
          <input
            type="checkbox"
            checked={contactConsent}
            onChange={(e) => setContactConsent(e.target.checked)}
            required
            className="mt-0.5 accent-[#C8A76B]"
          />
          <span>
            I consent to Ali&apos;s Hair Salon replying to this enquiry by email (required).
          </span>
        </label>
        <label className="flex items-start gap-3 text-ivory/50 cursor-pointer">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-0.5 accent-[#C8A76B]"
          />
          <span>Optional: Opt in to occasional promotional emails from Ali&apos;s Hair Salon.</span>
        </label>
      </div>

      <button type="submit" disabled={submitting} className="btn-gold">
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Sending...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Send Enquiry
          </>
        )}
      </button>
    </form>
  );
}
