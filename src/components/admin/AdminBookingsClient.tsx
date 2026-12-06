"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, FileText, Loader2, X } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export interface AdminBookingRow {
  id: number;
  status: "pending" | "approved" | "rejected";
  startFormatted: string;
  endFormatted: string;
  purpose: string;
  permissionLetterUrl: string | null;
  userName: string;
  userEmail: string;
  userClass: string | null;
}

export function AdminBookingsClient({
  rows,
  canApprove,
}: {
  rows: AdminBookingRow[];
  canApprove: boolean;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered =
    filter === "all" ? rows : rows.filter((r) => r.status === filter);

  async function handleAction(id: number, action: "approve" | "reject") {
    setBusyId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Aksi gagal." });
      } else {
        setFeedback({ type: "success", text: data.message });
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

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `Semua (${rows.length})` },
          {
            key: "pending",
            label: `Menunggu (${rows.filter((r) => r.status === "pending").length})`,
          },
          {
            key: "approved",
            label: `Disetujui (${rows.filter((r) => r.status === "approved").length})`,
          },
          {
            key: "rejected",
            label: `Ditolak (${rows.filter((r) => r.status === "rejected").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
              filter === tab.key
                ? "bg-brand-950 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-500">
            Belum ada permohonan booking studio pada kategori ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Pemohon</th>
                  <th className="px-5 py-4">Keperluan</th>
                  <th className="px-5 py-4">Waktu Sesi</th>
                  <th className="px-5 py-4">Surat Izin</th>
                  <th className="px-5 py-4">Status</th>
                  {canApprove && <th className="px-5 py-4 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-extrabold text-slate-900">
                        {item.userName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.userClass || item.userEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-800 max-w-xs">
                      {item.purpose}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {item.startFormatted} → {item.endFormatted}
                    </td>
                    <td className="px-5 py-4">
                      {item.permissionLetterUrl ? (
                        <a
                          href={item.permissionLetterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-brand-700 hover:bg-brand-50"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Surat</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Demo</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    {canApprove && (
                      <td className="px-5 py-4 text-right">
                        {item.status === "pending" && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => handleAction(item.id, "approve")}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              {busyId === item.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              <span>Setujui</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => handleAction(item.id, "reject")}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 font-extrabold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Tolak</span>
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
