"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { CodeSlots } from "@/components/ui/CodeSlots";
import { fireCelebrationSideCannons } from "@/components/ui/Confetti";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export function VerifyOtpForm({
  email,
  initialDevHint = null,
}: {
  email: string;
  initialDevHint?: string | null;
}) {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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

      setVerifiedSuccess(true);
      setInfo("Akun aktif! Mengarahkan ke dashboard...");
      fireCelebrationSideCannons();

      setTimeout(() => {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      }, 900);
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
      transition={{ duration: 0.35 }}
    >
      <div className="mb-7">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-stage-950 bg-brand-600 text-white transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-stage-950">
          Verifikasi Kode OTP
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-600">
          Masukkan kode 6 digit yang dikirim ke{" "}
          <span className="font-black text-stage-950 underline decoration-brand-500">
            {email}
          </span>
          .
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 shadow-[3px_3px_0px_#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {info && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-emerald-700 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 shadow-[3px_3px_0px_#065f46]">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      {devHint && (
        <div className="mb-5 rounded-2xl border-2 border-amber-700 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900 shadow-[3px_3px_0px_#92400e]">
          SMTP fallback lokal — Kode OTP dev:{" "}
          <span className="font-mono font-black text-amber-950">{devHint}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <CodeSlots
          value={otp}
          onChange={setOtp}
          disabled={loading || verifiedSuccess}
          ariaLabel="6-digit kode verifikasi OTP"
        />

        <InteractiveHoverButton
          type="submit"
          disabled={loading || verifiedSuccess}
          variant={verifiedSuccess ? "dark" : "primary"}
          className="w-full"
          showArrow={!loading && !verifiedSuccess}
        >
          {verifiedSuccess ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Terverifikasi!</span>
            </>
          ) : loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memverifikasi...</span>
            </>
          ) : (
            <span>Verifikasi & Aktifkan Akun</span>
          )}
        </InteractiveHoverButton>
      </form>

      <div className="mt-6 flex items-center justify-between border-t-2 border-stage-950/10 pt-5 text-xs">
        <span className="font-bold text-slate-600">Tidak menerima kode?</span>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending || verifiedSuccess}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-brand-50 px-3 py-1.5 font-black text-stage-950 transition-all hover:-translate-y-0.5 hover:bg-brand-100 hover:shadow-[3px_3px_0px_#090514] disabled:opacity-50"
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
