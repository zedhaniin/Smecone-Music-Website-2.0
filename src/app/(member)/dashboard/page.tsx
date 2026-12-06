import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  Music,
  Plus,
  Sparkles,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMemberDashboardData } from "@/lib/member-data";
import { InteractiveCalendar } from "@/components/dashboard/InteractiveCalendar";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export const dynamic = "force-dynamic";

export default async function MemberDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { borrowings, bookings, events } = await getMemberDashboardData(
    user.id
  );

  const activeBorrowingsCount = borrowings.filter(
    (b) => b.status === "pending" || b.status === "approved"
  ).length;
  const activeBookingsCount = bookings.filter(
    (b) => b.status === "pending" || b.status === "approved"
  ).length;
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Hero Greeting Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-brand-950 p-6 sm:p-8 text-white shadow-xl shadow-brand-950/20">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-900/90 px-3.5 py-1 text-xs font-bold text-brand-300 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand-400" />
              <span>Anggota Music</span>
            </div>

            <h1 className="flex items-center gap-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              <span>Selamat Datang, {user.name}</span>
              <Sparkles className="h-7 w-7 shrink-0 text-brand-400" />
            </h1>

            <p className="mt-2 max-w-xl text-xs sm:text-sm font-medium leading-relaxed text-slate-300">
              Cek jadwal pemakaian studio & alat musik hari ini langsung di
              kalender interaktif di bawah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/dashboard/instruments"
              className="inline-flex items-center gap-2 rounded-2xl border border-brand-700/60 bg-brand-900 px-4 py-3 text-xs font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-brand-800"
            >
              <Music className="h-4 w-4 text-brand-300" />
              <span>Katalog Alat</span>
            </Link>
            <Link
              href="/dashboard/borrowings/new"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-xs font-extrabold text-brand-950 shadow-md transition hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <Plus className="h-4 w-4 text-brand-600" />
              <span>Pinjam Alat Musik</span>
            </Link>
            <Link
              href="/dashboard/bookings/new"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-brand-600/30 transition hover:-translate-y-0.5 hover:bg-brand-700"
            >
              <Plus className="h-4 w-4 text-white" />
              <span>Booking Studio STM</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3 Metric Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <ArrowLeftRight className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Peminjaman Aktif Saya
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
              {activeBorrowingsCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Booking Studio Aktif Saya
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
              {activeBookingsCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Permohonan Saya
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
              {borrowings.length + bookings.length}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Schedule Calendar Card */}
      <div className="rounded-3xl border border-slate-200/60 bg-white p-6 sm:p-8 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Kalender Jadwal Studio & Peminjaman Alat
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Lihat ketersediaan slot waktu latihan studio dan peminjaman alat
              secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-brand-700">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6C5CE7]" />
              [Studio] Booking STM
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              [Alat] Peminjaman
            </span>
          </div>
        </div>

        <InteractiveCalendar events={events} todayStr={todayStr} />
      </div>

      {/* Preview Lists Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Borrowings Preview */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Riwayat Peminjaman Saya
              </h3>
              <p className="text-[11px] font-semibold text-slate-400">
                {borrowings.length} Permohonan
              </p>
            </div>
            <Link
              href="/dashboard/borrowings/new"
              className="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-extrabold text-brand-700 hover:bg-brand-100"
            >
              + Ajukan Pinjam
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {borrowings.length === 0 ? (
              <div className="p-8 text-center text-xs font-medium text-slate-400">
                Belum ada riwayat peminjaman alat musik.
              </div>
            ) : (
              borrowings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 px-6 py-4"
                >
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">
                      {b.instrumentName}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                      }).format(new Date(b.startDate))}{" "}
                      -{" "}
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(b.endDate))}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Studio Bookings Preview */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Riwayat Booking Studio Saya
              </h3>
              <p className="text-[11px] font-semibold text-slate-400">
                {bookings.length} Permohonan
              </p>
            </div>
            <Link
              href="/dashboard/bookings/new"
              className="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-extrabold text-brand-700 hover:bg-brand-100"
            >
              + Booking Studio
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {bookings.length === 0 ? (
              <div className="p-8 text-center text-xs font-medium text-slate-400">
                Belum ada riwayat booking Studio STM.
              </div>
            ) : (
              bookings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 px-6 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {b.purpose}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(b.startTime))}{" "}
                      -{" "}
                      {new Intl.DateTimeFormat("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(b.endTime))}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
