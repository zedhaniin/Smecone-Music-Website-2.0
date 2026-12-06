"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  FileText,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export interface AdminBorrowingRow {
  id: number;
  status: "pending" | "approved" | "rejected" | "returned";
  startDateFormatted: string;
  endDateFormatted: string;
  permissionLetterUrl: string;
  notes: string | null;
  userName: string;
  userEmail: string;
  userClass: string | null;
  instrumentName: string;
}

export function AdminBorrowingsClient({
  rows,
  canApprove,
}: {
  rows: AdminBorrowingRow[];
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

  async function handleAction(
    id: number,
    action: "approve" | "reject" | "returned"
  ) {
    setBusyId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/borrowings/${id}`, {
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
          className={`rounded-2xl border-2 border-stage-950 px-4 py-3 text-xs font-bold ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900"
              : "bg-rose-50 text-rose-900"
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
            label: `Dipinjam (${rows.filter((r) => r.status === "approved").length})`,
          },
          {
            key: "returned",
            label: `Dikembalikan (${rows.filter((r) => r.status === "returned").length})`,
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
            className={`rounded-full border-2 border-stage-950 px-4 py-2 text-xs font-extrabold transition-all ${
              filter === tab.key
                ? "bg-brand-600 text-white shadow-[3px_3px_0px_#090514]"
                : "bg-white text-stage-950 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs font-bold text-slate-500">
            Belum ada data peminjaman pada kategori ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-stage-950 bg-brand-50 font-mono text-[11px] font-extrabold uppercase tracking-wider text-stage-950">
                <tr>
                  <th className="px-5 py-4">Peminjam</th>
                  <th className="px-5 py-4">Alat Musik</th>
                  <th className="px-5 py-4">Periode</th>
                  <th className="px-5 py-4">Surat Izin</th>
                  <th className="px-5 py-4">Status</th>
                  {canApprove && <th className="px-5 py-4 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-extrabold text-stage-950">
                        {item.userName}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {item.userClass || item.userEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-extrabold text-stage-950">
                        {item.instrumentName}
                      </p>
                      {item.notes && (
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                          {item.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-700">
                      {item.startDateFormatted} → {item.endDateFormatted}
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={item.permissionLetterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-3 py-1.5 font-extrabold text-brand-700 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Surat</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    {canApprove && (
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {item.status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleAction(item.id, "approve")}
                                className="inline-flex items-center gap-1 rounded-full border-2 border-stage-950 bg-emerald-500 px-3.5 py-1.5 font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-[3px_3px_0px_#090514] disabled:opacity-50"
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
                                className="inline-flex items-center gap-1 rounded-full border-2 border-stage-950 bg-rose-500 px-3.5 py-1.5 font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-rose-600 hover:shadow-[3px_3px_0px_#090514] disabled:opacity-50"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Tolak</span>
                              </button>
                            </>
                          )}
                          {item.status === "approved" && (
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => handleAction(item.id, "returned")}
                              className="inline-flex items-center gap-1 rounded-full border-2 border-stage-950 bg-sky-500 px-3.5 py-1.5 font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600 hover:shadow-[3px_3px_0px_#090514] disabled:opacity-50"
                            >
                              {busyId === item.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RotateCcw className="h-3.5 w-3.5" />
                              )}
                              <span>Tandai Kembali</span>
                            </button>
                          )}
                        </div>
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
