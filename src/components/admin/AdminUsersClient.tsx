"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  MessageCircle,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

export interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  className: string | null;
  instrumentDivision: string | null;
  managementDivision: string | null;
  role: string;
  roleLabel: string;
  isApproved: boolean;
  emailVerified: boolean;
  borrowingsCount: number;
  bookingsCount: number;
}

export interface RoleOption {
  slug: string;
  name: string;
  group: string;
}

function toWhatsappUrl(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

export function AdminUsersClient({
  users,
  roles,
  currentUserId,
  canApprove,
  canEdit,
  canDelete,
}: {
  users: AdminUserRow[];
  roles: RoleOption[];
  currentUserId: number;
  canApprove: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [drawerUser, setDrawerUser] = useState<AdminUserRow | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const q = search.trim().toLowerCase();
  const filtered = users.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.className?.toLowerCase().includes(q) ?? false)
  );

  async function patchUser(
    id: number,
    payload: { action: "approve" | "reject" | "role"; role?: string }
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal update." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setDrawerUser(null);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(id: number, name: string) {
    if (!confirm(`Hapus akun ${name} secara permanen?`)) return;
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal hapus." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setDrawerUser(null);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau kelas siswa..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:outline-none"
          />
        </div>
        <span className="text-xs font-bold text-slate-500">
          Total {filtered.length} akun
        </span>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Siswa / Pengurus</th>
                <th className="px-5 py-4">Status OTP & Akun</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Aktivitas</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-extrabold text-slate-900">{user.name}</p>
                    <p className="text-[11px] text-slate-500">{user.email}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {user.className && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {user.className}
                        </span>
                      )}
                      {user.instrumentDivision && (
                        <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                          {user.instrumentDivision}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1 items-start">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          user.isApproved
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {user.isApproved ? "Aktif" : "Menunggu / Nonaktif"}
                      </span>
                      {user.emailVerified && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                          <ShieldCheck className="h-3 w-3" /> OTP Verified
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {canEdit ? (
                      <select
                        value={user.role}
                        disabled={busyId === user.id}
                        onChange={(e) =>
                          patchUser(user.id, {
                            action: "role",
                            role: e.target.value,
                          })
                        }
                        className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-brand-500 focus:outline-none"
                      >
                        {roles.map((r) => (
                          <option key={r.slug} value={r.slug}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="font-bold text-slate-700">
                        {user.roleLabel}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-[11px] font-semibold text-slate-600">
                    {user.borrowingsCount} Pinjam • {user.bookingsCount} Studio
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDrawerUser(user)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-extrabold text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Detail</span>
                      </button>

                      {canDelete && user.id !== currentUserId && (
                        <button
                          type="button"
                          disabled={busyId === user.id}
                          onClick={() => deleteUser(user.id, user.name)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                          title="Hapus User"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Slide-Over Drawer */}
      <AnimatePresence>
        {drawerUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerUser(null)}
            className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600">
                      Verifikasi Identitas Siswa
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {drawerUser.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerUser(null)}
                    className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 space-y-4 text-xs">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Email</span>
                      <span className="font-bold text-slate-900">
                        {drawerUser.email}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Kelas / Jurusan</span>
                      <span className="font-bold text-slate-900">
                        {drawerUser.className || "Belum diisi"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">No. WhatsApp</span>
                      <span className="font-bold text-slate-900">
                        {drawerUser.phone || "Belum diisi"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Divisi Musik</span>
                      <span className="font-bold text-brand-700">
                        {drawerUser.instrumentDivision || "Belum dipilih"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Role Sistem</span>
                      <span className="font-bold text-slate-900">
                        {drawerUser.roleLabel}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Verifikasi OTP</span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {drawerUser.emailVerified
                          ? "Terverifikasi"
                          : "Belum Verifikasi"}
                      </span>
                    </div>
                  </div>

                  {toWhatsappUrl(drawerUser.phone) && (
                    <a
                      href={toWhatsappUrl(drawerUser.phone)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-md transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Chat WhatsApp Siswa</span>
                    </a>
                  )}
                </div>
              </div>

              {canApprove && (
                <div className="mt-6 flex gap-3 border-t border-slate-100 pt-4">
                  {drawerUser.isApproved ? (
                    <button
                      type="button"
                      disabled={busyId === drawerUser.id}
                      onClick={() =>
                        patchUser(drawerUser.id, { action: "reject" })
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      {busyId === drawerUser.id && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      <span>Nonaktifkan Akun</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === drawerUser.id}
                      onClick={() =>
                        patchUser(drawerUser.id, { action: "approve" })
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
                    >
                      {busyId === drawerUser.id && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      <span>Setujui Akun</span>
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
