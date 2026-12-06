import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ExternalLink, FileText, Plus } from "lucide-react";
import { db } from "@/db";
import { borrowings, instruments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Riwayat Peminjaman Alat",
};

export default async function MemberBorrowingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const statusFilter = params.status || "all";

  const allBorrowings = await db
    .select({
      id: borrowings.id,
      startDate: borrowings.startDate,
      endDate: borrowings.endDate,
      status: borrowings.status,
      permissionLetterUrl: borrowings.permissionLetterUrl,
      notes: borrowings.notes,
      instrumentName: instruments.name,
    })
    .from(borrowings)
    .innerJoin(instruments, eq(borrowings.instrumentId, instruments.id))
    .where(eq(borrowings.userId, user.id))
    .orderBy(desc(borrowings.createdAt));

  const counts = {
    all: allBorrowings.length,
    pending: allBorrowings.filter((b) => b.status === "pending").length,
    approved: allBorrowings.filter((b) => b.status === "approved").length,
    returned: allBorrowings.filter((b) => b.status === "returned").length,
    rejected: allBorrowings.filter((b) => b.status === "rejected").length,
  };

  const filtered =
    statusFilter === "all"
      ? allBorrowings
      : allBorrowings.filter((b) => b.status === statusFilter);

  const tabs = [
    { key: "all", label: `Semua (${counts.all})` },
    { key: "pending", label: `Menunggu (${counts.pending})` },
    { key: "approved", label: `Disetujui (${counts.approved})` },
    { key: "returned", label: `Dikembalikan (${counts.returned})` },
    { key: "rejected", label: `Ditolak (${counts.rejected})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Inven Barang Musik — Peminjaman Saya
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Pantau status permohonan peminjaman alat musik beserta surat izin.
          </p>
        </div>

        <Link
          href="/dashboard/borrowings/new"
          className="inline-flex items-center gap-2 self-start rounded-2xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Pinjam Alat Baru</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={
              tab.key === "all"
                ? "/dashboard/borrowings"
                : `/dashboard/borrowings?status=${tab.key}`
            }
            className={`rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
              statusFilter === tab.key
                ? "bg-brand-950 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-500">
            Belum ada data peminjaman pada kategori ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Alat Musik</th>
                  <th className="px-6 py-4">Tanggal Pinjam</th>
                  <th className="px-6 py-4">Tanggal Kembali</th>
                  <th className="px-6 py-4">Surat Izin</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <p className="font-extrabold text-slate-900">
                        {item.instrumentName}
                      </p>
                      {item.notes && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {item.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(item.startDate))}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(item.endDate))}
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={item.permissionLetterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-brand-700 hover:bg-brand-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Lihat Berkas</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={item.status} />
                    </td>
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
