"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Eye, EyeOff, Mail, Lock, User, ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";
import { apiFetch, ApiError } from "@/lib/api";
import { setAuth, type AuthResponse } from "@/lib/auth";

const PERKS = [
  "Save & compare tours",
  "Exclusive member-only rates",
  "One-click booking",
  "24/7 concierge access",
];

export default function SignUpForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPw, setShowPw]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [agreed, setAgreed]       = useState(false);

  const pwStrength =
    form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 10 ? 2
    : 3;

  const strengthLabel = ["", "Weak", "Fair", "Strong"][pwStrength];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-emerald-500"][pwStrength];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.password || !form.confirm)
      return setError("Please fill in all fields.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirm)
      return setError("Passwords do not match.");
    if (!agreed)
      return setError("Please agree to the Terms of Service.");
    setLoading(true);
    try {
      const data = await apiFetch<AuthResponse>("/api/v1/auth/signup", {
        method: "POST",
        auth: false,
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        },
      });
      setAuth(data);
      router.push("/dashboard/requests");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function field(id: keyof typeof form, v: string) {
    setForm(f => ({ ...f, [id]: v }));
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* ── Left decorative panel ── */}
      <div className="hidden lg:flex lg:w-5/12 relative bg-slate-900 flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #059669 0%, transparent 60%), radial-gradient(circle at 80% 20%, #0f172a 0%, transparent 50%)" }} />

        <Link href="/" className="flex items-center gap-2 relative z-10">
          <span className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg">
            <Globe size={18} className="text-white" />
          </span>
          <span className="font-display text-xl font-semibold text-white">
            Anand Travels
          </span>
        </Link>

        <div className="relative z-10">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Bibwewadi desk
          </p>
          <h2 className="mb-6 text-2xl font-bold leading-snug text-white">
            Create an account to track hire, tickets and tour requests.
          </h2>
          <ul className="space-y-3">
            {PERKS.map(perk => (
              <li key={perk} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-emerald-700/50 flex items-center justify-center shrink-0">
                  <Check size={11} className="text-emerald-300" />
                </span>
                <span className="text-white/80 text-sm">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-white/30 text-xs relative z-10">
          © {new Date().getFullYear()} Anand Travels. All rights reserved.
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 overflow-y-auto">
        {/* Mobile logo */}
        <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
          <span className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center">
            <Globe size={16} className="text-white" />
          </span>
          <span className="font-display text-lg font-semibold text-slate-900">
            Anand Travels
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h1>
            <p className="text-slate-500 text-sm">Free forever. No credit card required.</p>
          </div>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Full name */}
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="name" type="text" autoComplete="name"
                  value={form.name} onChange={e => field("name", e.target.value)}
                  placeholder="Jane Smith"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-shadow"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="signup-email" type="email" autoComplete="email"
                  value={form.email} onChange={e => field("email", e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-shadow"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="signup-password" type={showPw ? "text" : "password"} autoComplete="new-password"
                  value={form.password} onChange={e => field("password", e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-shadow"
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPw ? "Hide password" : "Show password"}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {/* Strength bar */}
              {form.password.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map(n => (
                      <div key={n} className={`h-1 flex-1 rounded-full transition-colors ${n <= pwStrength ? strengthColor : "bg-slate-200"}`} />
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{strengthLabel}</span>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirm" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="confirm" type={showConfirm ? "text" : "password"} autoComplete="new-password"
                  value={form.confirm} onChange={e => field("confirm", e.target.value)}
                  placeholder="Repeat password"
                  className={`w-full h-11 pl-10 pr-11 rounded-xl border bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-shadow ${
                    form.confirm && form.password !== form.confirm ? "border-red-300" : "border-slate-200"
                  }`}
                />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showConfirm ? "Hide password" : "Show password"}>
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer mt-1">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-700 cursor-pointer"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                I agree to Anand Travels&apos;{" "}
                <Link href="#" className="font-semibold text-emerald-700 hover:underline">Terms of Service</Link>
                {" "}and{" "}
                <Link href="#" className="font-semibold text-emerald-700 hover:underline">Privacy Policy</Link>
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-1 flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
            >
              {loading
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <>Create Account <ArrowRight size={15} /></>}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium">or sign up with</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {["Google", "Apple"].map(provider => (
              <button key={provider} type="button"
                className="h-11 flex items-center justify-center gap-2 border border-slate-200 rounded-xl bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors">
                {provider === "Google" ? "🌐" : "🍎"} {provider}
              </button>
            ))}
          </div>

          <p className="mt-7 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/signin" className="font-semibold text-emerald-700 hover:text-emerald-800 transition-colors">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
