import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMemberDashboardData } from "@/lib/member-data";
import { InteractiveCalendar } from "@/components/dashboard/InteractiveCalendar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kalender Jadwal Studio & Alat",
};

export default async function MemberCalendarPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { events } = await getMemberDashboardData(user.id);
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Dashboard</span>
          </Link>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Kalender Jadwal Studio STM & Inventaris
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Lihat jadwal pemakaian Studio Musik (STM) dan peminjaman alat yang
            sudah disetujui.
          </p>
        </div>

        <Link
          href="/dashboard/bookings/new"
          className="inline-flex items-center gap-2 self-start rounded-2xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Booking Studio STM</span>
        </Link>
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white p-6 sm:p-8 shadow-sm">
        <InteractiveCalendar events={events} todayStr={todayStr} />
      </div>
    </div>
  );
}
