import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, FileText } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMemberDashboardData } from "@/lib/member-data";
import { InteractiveCalendar } from "@/components/dashboard/InteractiveCalendar";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { KineticText } from "@/components/ui/KineticText";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Studio STM",
};

export default async function MemberBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const statusFilter = params.status || "all";

  const { bookings, approvedBookings } = await getMemberDashboardData(user.id);

  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    approved: bookings.filter((b) => b.status === "approved").length,
    rejected: bookings.filter((b) => b.status === "rejected").length,
  };

  const filtered =
    statusFilter === "all"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const studioEvents = approvedBookings.map((b) => ({
    id: `studio-${b.id}`,
    type: "studio" as const,
    title: `[Studio] ${b.purpose} (${b.userName})`,
    start: new Date(b.startTime).toISOString(),
    end: new Date(b.endTime).toISOString(),
  }));

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Ruang Studio STM" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Cek jadwal Studio Musik (STM) dan pantau status booking ruangan.
          </p>
        </div>

        <InteractiveHoverButton
          href="/dashboard/bookings/new"
          variant="primary"
          className="self-start rounded-full px-5 py-2.5 text-xs"
        >
          Booking Studio STM
        </InteractiveHoverButton>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `Semua (${counts.all})` },
          { key: "pending", label: `Menunggu (${counts.pending})` },
          { key: "approved", label: `Disetujui (${counts.approved})` },
          { key: "rejected", label: `Ditolak (${counts.rejected})` },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={
              tab.key === "all"
                ? "/dashboard/bookings"
                : `/dashboard/bookings?status=${tab.key}`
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

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs font-bold text-slate-500">
            Belum ada riwayat booking Studio STM pada kategori ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-stage-950 bg-brand-50 font-mono text-[11px] font-extrabold uppercase tracking-wider text-stage-950">
                <tr>
                  <th className="px-6 py-4">Keperluan Latihan</th>
                  <th className="px-6 py-4">Waktu Mulai</th>
                  <th className="px-6 py-4">Waktu Selesai</th>
                  <th className="px-6 py-4">Surat Izin</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 font-extrabold text-stage-950">
                      {item.purpose}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(item.startTime))}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(item.endTime))}
                    </td>
                    <td className="px-6 py-4">
                      {item.permissionLetterUrl ? (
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
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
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

      {/* Room Calendar */}
      <div className="rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8">
        <h2 className="font-display mb-4 text-lg font-extrabold text-stage-950">
          Kalender Ketersediaan Studio STM
        </h2>
        <InteractiveCalendar events={studioEvents} todayStr={todayStr} />
      </div>
    </div>
  );
}
