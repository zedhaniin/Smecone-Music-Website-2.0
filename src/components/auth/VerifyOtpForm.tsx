"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
} from "lucide-react";

export function VerifyOtpForm({
  email,
  initialDevHint = null,
}: {
  email: string;
  initialDevHint?: string | null;
}) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [devHint, setDevHint] = useState<string | null>(initialDevHint);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  function handleChange(index: number, value: string) {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = [...digits];
      pasted.forEach((char, offset) => {
        if (index + offset < 6) next[index + offset] = char;
      });
      setDigits(next);
      const focusIdx = Math.min(5, index + pasted.length);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length !== 6) {
      setError("Masukkan 6 digit kode OTP.");
      return;
    }

    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Kode OTP tidak valid.");
        setLoading(false);
        return;
      }

      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError("Gagal memverifikasi OTP. Coba lagi.");
      setLoading(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0 || resending) return;
    setError(null);
    setInfo(null);
    setResending(true);

    try {
      const res = await fetch("/api/auth/resend-otp", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal mengirim ulang OTP.");
        if (typeof data.remainingSeconds === "number") {
          setCooldown(data.remainingSeconds);
        }
        setResending(false);
        return;
      }

      if (data.devOtpHint) {
        setDevHint(data.devOtpHint);
      }
      setInfo(data.message);
      setCooldown(60);
      setResending(false);
    } catch {
      setError("Gagal terhubung ke server.");
      setResending(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-7">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900">
          Verifikasi Kode OTP
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Kami telah mengirimkan kode 6 digit ke{" "}
          <span className="font-bold text-slate-800">{email}</span>.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {info && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      {devHint && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          SMTP sedang fallback lokal — Kode OTP dev kamu:{" "}
          <span className="font-mono font-extrabold text-amber-950">{devHint}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              aria-label={`Digit OTP ${index + 1}`}
              className="h-14 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 text-center font-mono text-xl font-extrabold text-slate-900 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-950 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-950/20 transition-all hover:bg-brand-800 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memverifikasi...</span>
            </>
          ) : (
            <span>Verifikasi & Aktifkan Akun</span>
          )}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 text-xs">
        <span className="font-medium text-slate-500">Tidak menerima kode?</span>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className="inline-flex items-center gap-1.5 font-extrabold text-brand-600 hover:text-brand-700 disabled:text-slate-400"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
          />
          <span>
            {cooldown > 0
              ? `Kirim Ulang (${cooldown}d)`
              : "Kirim Ulang OTP"}
          </span>
        </button>
      </div>
    </motion.div>
  );
}
