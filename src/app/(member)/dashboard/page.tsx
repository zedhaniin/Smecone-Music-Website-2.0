import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Music,
  Plus,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMemberDashboardData } from "@/lib/member-data";
import { InteractiveCalendar } from "@/components/dashboard/InteractiveCalendar";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { KineticText } from "@/components/ui/KineticText";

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
  const pendingCount =
    borrowings.filter((b) => b.status === "pending").length +
    bookings.filter((b) => b.status === "pending").length;
  const approvedCount =
    borrowings.filter((b) => b.status === "approved").length +
    bookings.filter((b) => b.status === "approved").length;
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* Row 1: Bento Grid Top Cluster (7 cols Purple Hero + 5 cols 2+1 Bento Stats) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Hero Greeting Bento Tile (Ungu + White Buttons with Black Font) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 rounded-3xl border-2 border-stage-950 bg-brand-600 p-6 sm:p-8 text-white">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              <KineticText text={`Selamat Datang, ${user.name}`} />
            </h1>
            <p className="mt-2.5 max-w-xl text-xs sm:text-sm font-medium leading-relaxed text-white/90">
              Cek jadwal pemakaian studio & alat musik hari ini langsung di
              kalender interaktif di bawah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/instruments"
              className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <Music className="h-4 w-4 text-brand-600" />
              <span>Katalog Alat</span>
            </Link>
            <Link
              href="/dashboard/borrowings/new"
              className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <Plus className="h-4 w-4 text-brand-600" />
              <span>Pinjam Alat Musik</span>
            </Link>
            <Link
              href="/dashboard/bookings/new"
              className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <Plus className="h-4 w-4 text-brand-600" />
              <span>Booking Studio STM</span>
            </Link>
          </div>
        </div>

        {/* Right Bento Stats Cluster (2 small tiles + 1 wide summary tile) */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <Link
            href="/dashboard/borrowings"
            className="group col-span-1 flex flex-col justify-between rounded-3xl border-2 border-stage-950 bg-white p-5 transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#6d28d9]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-stage-950 bg-brand-50 text-brand-700">
                <ArrowLeftRight className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" />
            </div>

            <div className="mt-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Peminjaman Aktif
              </p>
              <p className="font-display mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-stage-950">
                {activeBorrowingsCount}
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/bookings"
            className="group col-span-1 flex flex-col justify-between rounded-3xl border-2 border-stage-950 bg-white p-5 transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#6d28d9]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-stage-950 bg-sky-50 text-sky-700">
                <Calendar className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" />
            </div>

            <div className="mt-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Booking Aktif
              </p>
              <p className="font-display mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-stage-950">
                {activeBookingsCount}
              </p>
            </div>
          </Link>

          <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-stage-950 bg-brand-50 p-5 transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#090514]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-stage-950 bg-white text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Total Permohonan Saya
                </p>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <span className="font-display text-2xl font-extrabold text-stage-950">
                    {borrowings.length + bookings.length}
                  </span>
                  <span className="text-[11px] font-bold text-slate-600">
                    {pendingCount} Menunggu • {approvedCount} Disetujui
                  </span>
                </div>
              </div>
            </div>

            <Link
              href="/dashboard/calendar"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-3.5 py-2 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
            >
              <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
              <span>Jadwal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Interactive Schedule Calendar Bento Tile */}
      <div className="rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b-2 border-slate-100 pb-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-extrabold text-stage-950">
              Kalender Jadwal Studio & Peminjaman Alat
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Lihat ketersediaan slot waktu latihan studio dan peminjaman alat
              secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-extrabold">
            <span className="flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-brand-50 px-3 py-1 text-brand-800">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
              [Studio] Booking STM
            </span>
            <span className="flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-emerald-50 px-3 py-1 text-emerald-800">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              [Alat] Peminjaman
            </span>
          </div>
        </div>

        <InteractiveCalendar events={events} todayStr={todayStr} />
      </div>

      {/* Row 3: Asymmetric Bento Lists Row (5 cols Borrowings + 7 cols Studio Bookings) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Borrowings Preview */}
        <div className="lg:col-span-5 flex flex-col overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
          <div className="flex items-center justify-between border-b-2 border-stage-950 bg-brand-50 px-6 py-4">
            <div>
              <h3 className="font-display text-sm font-extrabold text-stage-950">
                Riwayat Peminjaman Saya
              </h3>
              <p className="text-[11px] font-bold text-slate-600">
                {borrowings.length} Permohonan
              </p>
            </div>
            <Link
              href="/dashboard/borrowings/new"
              className="inline-flex items-center gap-1 rounded-full border-2 border-stage-950 bg-white px-3.5 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
            >
              <Plus className="h-3.5 w-3.5 text-brand-600" />
              <span>Ajukan Pinjam</span>
            </Link>
          </div>

          <div className="flex-1 divide-y-2 divide-slate-100">
            {borrowings.length === 0 ? (
              <div className="p-8 text-center text-xs font-bold text-slate-500">
                Belum ada riwayat peminjaman alat musik.
              </div>
            ) : (
              borrowings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div>
                    <p className="text-xs font-extrabold text-stage-950">
                      {b.instrumentName}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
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
        <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
          <div className="flex items-center justify-between border-b-2 border-stage-950 bg-brand-50 px-6 py-4">
            <div>
              <h3 className="font-display text-sm font-extrabold text-stage-950">
                Riwayat Booking Studio Saya
              </h3>
              <p className="text-[11px] font-bold text-slate-600">
                {bookings.length} Permohonan
              </p>
            </div>
            <Link
              href="/dashboard/bookings/new"
              className="inline-flex items-center gap-1 rounded-full border-2 border-stage-950 bg-white px-3.5 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
            >
              <Plus className="h-3.5 w-3.5 text-brand-600" />
              <span>Booking Studio</span>
            </Link>
          </div>

          <div className="flex-1 divide-y-2 divide-slate-100">
            {bookings.length === 0 ? (
              <div className="p-8 text-center text-xs font-bold text-slate-500">
                Belum ada riwayat booking Studio STM.
              </div>
            ) : (
              bookings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-stage-950">
                      {b.purpose}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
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
