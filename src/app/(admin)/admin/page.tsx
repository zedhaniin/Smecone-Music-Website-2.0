import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Calendar,
  ImageIcon,
  Layers,
  Music,
  Users,
  Video,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/admin-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { KineticText } from "@/components/ui/KineticText";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const stats = await getAdminDashboardStats();

  const cards = [
    {
      label: "Total Akun Siswa",
      value: stats.totalUsers,
      sub: `${stats.pendingUsers} menunggu verifikasi`,
      icon: Users,
      href: "/admin/users",
      tone: "bg-brand-50 text-brand-700",
    },
    {
      label: "Inventaris Alat",
      value: stats.totalInstruments,
      sub: `${stats.availableInstruments} siap dipinjam`,
      icon: Music,
      href: "/admin/instruments",
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Peminjaman Alat",
      value: stats.approvedBorrowings,
      sub: `${stats.pendingBorrowings} menunggu approval`,
      icon: ArrowLeftRight,
      href: "/admin/borrowings",
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Booking Studio",
      value: stats.approvedBookings,
      sub: `${stats.pendingBookings} menunggu approval`,
      icon: Calendar,
      href: "/admin/bookings",
      tone: "bg-amber-50 text-amber-800",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Row 1: Bento Top Cluster (7 cols Purple Hero + 5 cols 2x2 Bento Metrics) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Purple Hero Bento Tile with White Buttons & Black Text */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 rounded-3xl border-2 border-stage-950 bg-brand-600 p-6 sm:p-8 text-white">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              <KineticText text={`Halo, ${user.name}`} />
            </h1>
            <p className="mt-2.5 max-w-xl text-xs sm:text-sm font-medium leading-relaxed text-white/90">
              Kelola persetujuan peminjaman alat, jadwal Studio STM, verifikasi
              anggota, serta konten website publik.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/galleries"
              className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <ImageIcon className="h-4 w-4 text-brand-600" />
              <span>{stats.totalGalleries} Galeri</span>
            </Link>
            <Link
              href="/admin/showcases"
              className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <Video className="h-4 w-4 text-brand-600" />
              <span>{stats.totalShowcases} Showcase</span>
            </Link>
            <Link
              href="/admin/members"
              className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <Layers className="h-4 w-4 text-brand-600" />
              <span>Kelola Pengurus</span>
            </Link>
          </div>
        </div>

        {/* 2x2 Bento Metrics Cluster */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group flex flex-col justify-between rounded-3xl border-2 border-stage-950 bg-white p-5 transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#6d28d9]"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-stage-950 ${card.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" />
                </div>
                <div className="mt-4">
                  <span className="font-display text-3xl font-extrabold tracking-tight text-stage-950">
                    {card.value}
                  </span>
                  <p className="mt-1 text-xs font-extrabold text-stage-950 group-hover:text-brand-700">
                    {card.label}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                    {card.sub}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Row 2: Bento Operational Queues */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6 overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
          <div className="flex items-center justify-between border-b-2 border-stage-950 bg-brand-50 px-6 py-4">
            <h2 className="font-display text-sm font-extrabold text-stage-950">
              Peminjaman Alat Terbaru
            </h2>
            <Link
              href="/admin/borrowings"
              className="rounded-full border-2 border-stage-950 bg-white px-3.5 py-1 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y-2 divide-slate-100">
            {stats.recentBorrowings.length === 0 ? (
              <p className="p-8 text-center text-xs font-bold text-slate-500">
                Belum ada pengajuan peminjaman.
              </p>
            ) : (
              stats.recentBorrowings.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div>
                    <p className="text-xs font-extrabold text-stage-950">
                      {item.instrumentName}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                      {item.userName} •{" "}
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                      }).format(new Date(item.startDate))}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-6 overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
          <div className="flex items-center justify-between border-b-2 border-stage-950 bg-brand-50 px-6 py-4">
            <h2 className="font-display text-sm font-extrabold text-stage-950">
              Booking Studio Terbaru
            </h2>
            <Link
              href="/admin/bookings"
              className="rounded-full border-2 border-stage-950 bg-white px-3.5 py-1 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y-2 divide-slate-100">
            {stats.recentBookings.length === 0 ? (
              <p className="p-8 text-center text-xs font-bold text-slate-500">
                Belum ada permohonan booking studio.
              </p>
            ) : (
              stats.recentBookings.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-stage-950">
                      {item.purpose}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                      {item.userName} •{" "}
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(item.startTime))}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
