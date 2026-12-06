"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";

export interface ProfileModalUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  className: string | null;
  instrumentDivision: string | null;
  managementDivision: string | null;
  roleLabel: string;
  isAdmin: boolean;
}

export function ProfileModal({
  open,
  onClose,
  user,
  divisions,
}: {
  open: boolean;
  onClose: () => void;
  user: ProfileModalUser;
  divisions: Array<{ id: number; name: string }>;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"info" | "password">("info");

  // Profile fields
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [className, setClassName] = useState(user.className ?? "");
  const [instrumentDivision, setInstrumentDivision] = useState(
    user.instrumentDivision ?? ""
  );
  const [managementDivision, setManagementDivision] = useState(
    user.managementDivision ?? ""
  );

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: phone || null,
          className: className || null,
          instrumentDivision: instrumentDivision || "",
          managementDivision: user.isAdmin ? managementDivision || null : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal menyimpan." });
      } else {
        setFeedback({ type: "success", text: data.message });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/profile/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          password,
          passwordConfirmation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal ganti password." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setCurrentPassword("");
        setPassword("");
        setPasswordConfirmation("");
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stage-950/70 p-3 sm:p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border-2 border-stage-950 bg-white shadow-[8px_8px_0px_#090514]"
          >
            {/* Header */}
            <div className="border-b-2 border-stage-950 bg-brand-600 p-5 sm:p-6 text-white">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-stage-950 bg-white text-lg font-black text-brand-700">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display truncate text-lg sm:text-xl font-extrabold text-white">
                      Pengaturan Akun & Keamanan
                    </h3>
                    <p className="mt-0.5 truncate text-xs font-medium text-white/85">
                      Kelola data profil, divisi spesialisasi, dan ganti kata sandi.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup modal"
                  className="rounded-xl border-2 border-white/25 bg-white/10 p-2 text-white transition hover:bg-white hover:text-stage-950"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex gap-1.5 rounded-2xl border-2 border-stage-950 bg-stage-950/20 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab("info");
                    setFeedback(null);
                  }}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-xs font-extrabold transition ${
                    tab === "info"
                      ? "border-2 border-stage-950 bg-white text-stage-950"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Informasi Profil</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("password");
                    setFeedback(null);
                  }}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-xs font-extrabold transition ${
                    tab === "password"
                      ? "border-2 border-stage-950 bg-white text-stage-950"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  <Lock className="h-4 w-4" />
                  <span>Ganti Password</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="max-h-[68vh] overflow-y-auto p-5 sm:p-6">
              {feedback && (
                <div
                  className={`mb-4 flex items-start gap-2.5 rounded-2xl border-2 border-stage-950 px-4 py-3 text-xs font-bold ${
                    feedback.type === "success"
                      ? "bg-emerald-50 text-emerald-900"
                      : "bg-rose-50 text-rose-900"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {tab === "info" ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                      Nama Lengkap <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                        Email Akun
                      </label>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        <ShieldCheck className="h-3 w-3" />
                        Terverifikasi via OTP
                      </span>
                    </div>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full cursor-not-allowed rounded-2xl border-2 border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                        Nomor WhatsApp / HP
                      </label>
                      <input
                        type="tel"
                        placeholder="08xxxxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                        Kelas (SMKN 1 Purwokerto)
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: XII PPLG 1"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                      Divisi Alat Musik / Vokal
                    </label>
                    <select
                      value={instrumentDivision}
                      onChange={(e) => setInstrumentDivision(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">-- Pilih Divisi (Alat Musik / Vokal) --</option>
                      <option value="Divisi Alat Musik">Divisi Alat Musik</option>
                      <option value="Divisi Vokal">Divisi Vokal</option>
                    </select>
                  </div>

                  {user.isAdmin && (
                    <div className="rounded-2xl border-2 border-stage-950 bg-brand-50 p-4">
                      <label className="mb-2 block text-[11px] font-mono font-bold uppercase tracking-wider text-brand-950">
                        Divisi Kepengurusan (Khusus Pengurus)
                      </label>
                      <select
                        value={managementDivision}
                        onChange={(e) => setManagementDivision(e.target.value)}
                        className={inputCls}
                      >
                        <option value="">-- Pilih Divisi Kepengurusan --</option>
                        {divisions.map((div) => (
                          <option key={div.id} value={div.name}>
                            {div.name}
                          </option>
                        ))}
                      </select>
                      <p className="mt-2 text-[11px] font-medium text-slate-600">
                        Role aktif:{" "}
                        <span className="font-extrabold text-brand-700">
                          {user.roleLabel}
                        </span>
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 border-t-2 border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full border-2 border-stage-950 bg-white px-5 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
                    >
                      Tutup
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-6 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] disabled:opacity-60"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>Simpan Perubahan</span>
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSavePassword} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                      Password Saat Ini
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                      Password Baru (Min. 8 Karakter)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-mono font-bold uppercase tracking-wider text-stage-950">
                      Konfirmasi Password Baru
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="flex justify-end gap-3 border-t-2 border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full border-2 border-stage-950 bg-white px-5 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
                    >
                      Tutup
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-6 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] disabled:opacity-60"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>Perbarui Password</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
