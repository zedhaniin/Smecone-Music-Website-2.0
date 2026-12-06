import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ExternalLink, FileText } from "lucide-react";
import { db } from "@/db";
import { borrowings, instruments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { KineticText } from "@/components/ui/KineticText";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Inven Barang Musik" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Pantau status permohonan peminjaman alat musik beserta surat izin.
          </p>
        </div>

        <InteractiveHoverButton
          href="/dashboard/borrowings/new"
          variant="primary"
          className="self-start rounded-full px-5 py-2.5 text-xs"
        >
          Pinjam Alat Baru
        </InteractiveHoverButton>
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
            className={`rounded-full border-2 border-stage-950 px-4 py-2 text-xs font-extrabold transition-all ${
              statusFilter === tab.key
                ? "bg-stage-950 text-white"
                : "bg-white text-stage-950 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Table */}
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
                  <th className="px-6 py-4">Alat Musik</th>
                  <th className="px-6 py-4">Tanggal Pinjam</th>
                  <th className="px-6 py-4">Tanggal Kembali</th>
                  <th className="px-6 py-4">Surat Izin</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-extrabold text-stage-950">
                        {item.instrumentName}
                      </p>
                      {item.notes && (
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                          {item.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(item.startDate))}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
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
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-3 py-1.5 text-xs font-extrabold text-brand-700 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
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
