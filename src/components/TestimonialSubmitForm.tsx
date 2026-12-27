"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Star } from "lucide-react";

export function TestimonialSubmitForm() {
  const [displayName, setDisplayName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, rating, comment, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit feedback.");
        return;
      }
      setSuccess(data.message);
      setDisplayName("");
      setComment("");
      setRating(5);
    } catch {
      setError("Network error while submitting feedback.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-charcoal/60 border border-white/[0.08] p-6 sm:p-10 space-y-6"
    >
      <div>
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold mb-2">
          Share Your Experience
        </p>
        <h2 className="font-serif text-3xl font-light text-soft-white">Leave a Review</h2>
        <p className="mt-2 text-xs text-ivory/55">
          All reviews are verified and approved by the salon owner before being published publicly.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3 border border-red-500/40 bg-red-500/10 text-red-200 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2.5 p-4 border border-gold/40 bg-gold/10 text-ivory text-sm">
          <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="rv-name" className="editorial-label">
            Approved Display Name *
          </label>
          <input
            id="rv-name"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Jordan M."
            className="editorial-input"
          />
        </div>
        <div>
          <span className="editorial-label">Rating *</span>
          <div className="flex items-center gap-2 h-[46px]">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
                className="p-1"
              >
                <Star
                  className={
                    star <= rating ? "w-6 h-6 fill-gold text-gold" : "w-6 h-6 text-white/25"
                  }
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="rv-comment" className="editorial-label">
          Your Review *
        </label>
        <textarea
          id="rv-comment"
          required
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell us about your haircut, grooming service, and visit..."
          className="editorial-input resize-none"
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-gold">
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
          </>
        ) : (
          "Submit for Approval"
        )}
      </button>
    </form>
  );
}
