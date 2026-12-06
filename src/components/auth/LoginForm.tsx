"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";

export function LoginForm({ redirectPath }: { redirectPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.requiresOtp && data.redirectTo) {
          router.push(data.redirectTo);
          return;
        }
        setError(data.message || "Email atau password salah.");
        setLoading(false);
        return;
      }

      const target =
        redirectPath && redirectPath.startsWith("/")
          ? redirectPath
          : data.redirectTo || "/dashboard";
      router.push(target);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Coba beberapa saat lagi.");
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
          Selamat Datang Kembali
        </h2>
        <p className="mt-2 text-sm font-medium text-gray-500">
          Silakan login ke akun Smecone Music Anda untuk melanjutkan.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-semibold text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-700"
          >
            Alamat Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contoh@email.com"
            className="w-full rounded-2xl border border-gray-300 px-4 py-3.5 text-sm font-medium text-gray-900 transition-all duration-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-700"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-gray-300 px-4 py-3.5 pr-11 text-sm font-medium text-gray-900 transition-all duration-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Tampilkan password"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded-md border-gray-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-sm font-medium text-gray-600">
              Ingat saya
            </span>
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-bold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
          >
            Lupa Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-brand-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-xl hover:shadow-brand-600/40 active:translate-y-0 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk ke Dasbor</span>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm font-medium text-gray-500">
        Belum memiliki akun?{" "}
        <Link
          href="/register"
          className="font-extrabold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
        >
          Daftar Sekarang
        </Link>
      </p>
    </div>
  );
}
