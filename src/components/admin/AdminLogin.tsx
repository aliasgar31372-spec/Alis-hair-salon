"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { Logo } from "@/components/Logo";

interface AdminLoginProps {
  onSuccess: (user: { userId: string; email: string; name: string; role: "OWNER" | "ADMIN" | "STAFF" }) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      onSuccess({
        userId: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
      });
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-charcoal/80 border border-white/[0.08] p-8 sm:p-10 space-y-7 shadow-luxury">
        <div className="flex flex-col items-center text-center gap-4">
          <Logo href="/" />
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-light text-soft-white">Admin Portal</h1>
            <p className="text-xs text-ivory/55">
              Authorized access for Ali&apos;s Hair Salon management.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 border border-red-500/40 bg-red-500/10 text-red-200 text-xs leading-relaxed"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="editorial-label">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ali.asgar31372@gmail.com"
              className="editorial-input"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="editorial-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="editorial-input"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-gold w-full justify-center">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-ivory/45">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-gold transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
          </Link>
          <span>Role-Based JWT Auth</span>
        </div>
      </div>
    </div>
  );
}
