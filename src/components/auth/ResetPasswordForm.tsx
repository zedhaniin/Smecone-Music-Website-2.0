"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export function ResetPasswordForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== passwordConfirmation) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email, password, passwordConfirmation }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal memperbarui kata sandi.");
        setLoading(false);
        return;
      }

      router.push("/login");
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
          Atur Ulang Password
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-600">
          Buat kata sandi baru untuk akun{" "}
          <span className="font-black text-stage-950">{email}</span>.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 shadow-[3px_3px_0px_#991b1b]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Password Baru
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full rounded-2xl border-2 border-stage-950 bg-white py-3 pl-10 pr-11 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514] focus:-translate-y-0.5 focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-brand-50 hover:text-stage-950"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="passwordConfirmation"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Konfirmasi Password Baru
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="passwordConfirmation"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Ulangi password baru"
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
              <span>Menyimpan...</span>
            </>
          ) : (
            <span>Simpan Password Baru</span>
          )}
        </InteractiveHoverButton>
      </form>

      <div className="mt-7 text-center">
        <Link
          href="/login"
          className="text-xs font-extrabold text-brand-600 hover:text-brand-700"
        >
          Kembali ke Login
        </Link>
      </div>
    </motion.div>
  );
}
