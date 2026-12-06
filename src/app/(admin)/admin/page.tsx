import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeftRight,
  Calendar,
  ImageIcon,
  Music,
  Shield,
  Users,
  Video,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/admin-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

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
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Inventaris Alat Musik",
      value: stats.totalInstruments,
      sub: `${stats.availableInstruments} siap dipinjam`,
      icon: Music,
      href: "/admin/instruments",
      tone: "bg-brand-50 text-brand-600",
    },
    {
      label: "Peminjaman Alat",
      value: stats.approvedBorrowings,
      sub: `${stats.pendingBorrowings} menunggu approval`,
      icon: ArrowLeftRight,
      href: "/admin/borrowings",
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Booking Studio STM",
      value: stats.approvedBookings,
      sub: `${stats.pendingBookings} menunggu approval`,
      icon: Calendar,
      href: "/admin/bookings",
      tone: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-brand-950 p-6 sm:p-8 text-white shadow-xl shadow-brand-950/20">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-900 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-300">
              <Shield className="h-3.5 w-3.5" />
              <span>Panel Pengurus Smecone Music</span>
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {user.name}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-300">
              Kelola persetujuan peminjaman alat, jadwal Studio STM, verifikasi
              anggota, serta konten website publik.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/galleries"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-md hover:bg-white/20"
            >
              <ImageIcon className="h-4 w-4 text-brand-300" />
              <span>{stats.totalGalleries} Galeri</span>
            </Link>
            <Link
              href="/admin/showcases"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-md hover:bg-white/20"
            >
              <Video className="h-4 w-4 text-brand-300" />
              <span>{stats.totalShowcases} Showcase</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bento Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                  {card.value}
                </span>
              </div>
              <p className="mt-4 text-xs font-extrabold text-slate-900 group-hover:text-brand-700">
                {card.label}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                {card.sub}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent Operational Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-sm font-extrabold text-slate-900">
              Peminjaman Alat Terbaru
            </h3>
            <Link
              href="/admin/borrowings"
              className="text-xs font-extrabold text-brand-600 hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.recentBorrowings.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-400">
                Belum ada pengajuan peminjaman.
              </p>
            ) : (
              stats.recentBorrowings.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-6 py-4"
                >
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">
                      {item.instrumentName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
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

        <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-sm font-extrabold text-slate-900">
              Booking Studio Terbaru
            </h3>
            <Link
              href="/admin/bookings"
              className="text-xs font-extrabold text-brand-600 hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.recentBookings.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-400">
                Belum ada permohonan booking studio.
              </p>
            ) : (
              stats.recentBookings.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-6 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {item.purpose}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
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
