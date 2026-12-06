"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setDevResetUrl(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal mengirim tautan reset.");
        setLoading(false);
        return;
      }

      setSuccess(data.message);
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
      setLoading(false);
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-7">
        <h1 className="font-display text-3xl font-black tracking-tight text-stage-950">
          Lupa Password?
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-600">
          Masukkan email terdaftar kamu. Kami akan mengirimkan tautan aman
          untuk mengatur ulang kata sandi.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 shadow-[3px_3px_0px_#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-emerald-700 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 shadow-[3px_3px_0px_#065f46]">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {devResetUrl && (
        <div className="mb-5 rounded-2xl border-2 border-amber-700 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
          Link reset dev:{" "}
          <Link href={devResetUrl} className="underline font-black break-all">
            {devResetUrl}
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Email Terdaftar
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full rounded-2xl border-2 border-stage-950 bg-white py-3 pl-10 pr-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514] focus:-translate-y-0.5 focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none"
            />
          </div>
        </div>

        <InteractiveHoverButton
          type="submit"
          disabled={loading}
          variant="primary"
          className="w-full"
          showArrow={!loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Mengirim Tautan...</span>
            </>
          ) : (
            <span>Kirim Tautan Reset Password</span>
          )}
        </InteractiveHoverButton>
      </form>

      <div className="mt-7 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Halaman Login</span>
        </Link>
      </div>
    </motion.div>
  );
}
