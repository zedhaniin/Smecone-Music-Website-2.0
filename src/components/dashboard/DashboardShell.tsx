"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  CalendarDays,
  Command,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Music,
  Search,
  Settings,
  Shield,
  Users,
  Video,
  Image as ImageIcon,
  Layers,
  X,
} from "lucide-react";
import { ProfileModal, ProfileModalUser } from "./ProfileModal";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  section?: string;
}

const MEMBER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard Saya", icon: Home, exact: true },
  {
    href: "/dashboard/borrowings",
    label: "Inven Barang Musik",
    icon: ArrowLeftRight,
    section: "Peminjaman & Ruangan",
  },
  {
    href: "/dashboard/bookings",
    label: "Ruang Studio STM",
    icon: Calendar,
  },
  {
    href: "/dashboard/instruments",
    label: "Katalog Alat Musik",
    icon: Music,
  },
  {
    href: "/dashboard/calendar",
    label: "Kalender Jadwal",
    icon: CalendarDays,
  },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutGrid, exact: true },
  {
    href: "/admin/borrowings",
    label: "Peminjaman Alat",
    icon: ArrowLeftRight,
  },
  { href: "/admin/bookings", label: "Booking Studio", icon: Calendar },
  {
    href: "/admin/users",
    label: "Kelola User",
    icon: Users,
    section: "Manajemen App",
  },
  { href: "/admin/roles", label: "Role & Hak Akses", icon: Shield },
  { href: "/admin/instruments", label: "Inventaris Alat", icon: Music },
  {
    href: "/admin/galleries",
    label: "Galeri Foto",
    icon: ImageIcon,
    section: "Konten Web",
  },
  { href: "/admin/showcases", label: "Showcase Prestasi", icon: Video },
  { href: "/admin/members", label: "Struktur Pengurus", icon: Layers },
];

export function DashboardShell({
  user,
  divisions,
  formattedDate,
  mode = "member",
  children,
}: {
  user: ProfileModalUser;
  divisions: Array<{ id: number; name: string }>;
  formattedDate: string;
  mode?: "member" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = mode === "admin" ? ADMIN_NAV : MEMBER_NAV;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function isActive(item: NavItem) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const quickActions = [
    ...navItems.map((i) => ({ label: i.label, href: i.href })),
    { label: "Ajukan Pinjam Alat Musik", href: "/dashboard/borrowings/new" },
    { label: "Ajukan Booking Studio STM", href: "/dashboard/bookings/new" },
    { label: "Lihat Website Publik", href: "/" },
  ].filter((q) => q.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()));

  return (
    <div className="relative min-h-screen bg-slate-100/90 text-slate-800">
      {/* Desktop & Mobile Floating Sidebar */}
      <aside
        className={`fixed top-3 bottom-3 left-3 z-50 flex w-64 lg:w-72 flex-col justify-between rounded-3xl border border-brand-900/50 bg-brand-950 p-5 text-slate-300 shadow-2xl shadow-brand-950/30 transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "max-lg:-translate-x-[120%]"
        }`}
      >
        <div className="flex h-full flex-col justify-between overflow-y-auto no-scrollbar">
          <div>
            {/* Brand Header */}
            <div className="mb-6 flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl bg-brand-900 p-0.5 ring-2 ring-brand-500/40">
                  <Image
                    src="/images/logo.png"
                    alt="Smecone Music"
                    fill
                    className="rounded-xl object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold tracking-wide text-white">
                    Smecone Music
                  </h2>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand-400" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-300">
                      {mode === "admin" ? "Admin Panel" : "Member Panel"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup Menu"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-900 text-brand-300 hover:text-white lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                return (
                  <div key={item.href}>
                    {item.section && (
                      <div className="px-4 pt-4 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {item.section}
                      </div>
                    )}
                    <Link
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`group flex items-center gap-3.5 rounded-2xl px-4 py-3 text-sm transition-all duration-200 ${
                        active
                          ? "bg-brand-600 font-bold text-white shadow-lg shadow-brand-600/30"
                          : "font-semibold text-slate-400 hover:bg-brand-900/60 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 shrink-0 transition-transform group-hover:scale-110 ${
                          active
                            ? "text-white"
                            : "text-slate-400 group-hover:text-brand-300"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </div>
                );
              })}

              {user.isAdmin && mode === "member" && (
                <div className="pt-4">
                  <Link
                    href="/admin"
                    className="flex items-center justify-center gap-2 rounded-2xl border border-brand-700/60 bg-brand-900/60 px-4 py-2.5 text-xs font-extrabold text-brand-200 transition hover:bg-brand-800 hover:text-white"
                  >
                    <Shield className="h-4 w-4" />
                    <span>Masuk Panel Admin</span>
                  </Link>
                </div>
              )}

              {user.isAdmin && mode === "admin" && (
                <div className="pt-4">
                  <Link
                    href="/dashboard"
                    className="flex items-center justify-center gap-2 rounded-2xl border border-brand-700/60 bg-brand-900/60 px-4 py-2.5 text-xs font-extrabold text-brand-200 transition hover:bg-brand-800 hover:text-white"
                  >
                    <Home className="h-4 w-4" />
                    <span>Lihat Panel Anggota</span>
                  </Link>
                </div>
              )}
            </nav>
          </div>

          <div className="mt-8 border-t border-brand-900/60 pt-4">
            <Link
              href="/"
              className="group flex items-center justify-center gap-2.5 rounded-2xl border border-brand-800/80 bg-brand-900/80 px-4 py-3 text-xs font-bold text-white shadow-md transition hover:bg-brand-800"
            >
              <ArrowLeft className="h-4 w-4 text-brand-300 transition-transform group-hover:-translate-x-1" />
              <span>Lihat Website Utama</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-col p-3 sm:p-5 lg:ml-80 lg:p-6 pb-28 lg:pb-6">
        {/* Topbar */}
        <header className="mb-6 flex items-center justify-between gap-3 rounded-3xl border border-slate-200/60 bg-white p-3.5 sm:p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka Menu"
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-brand-200/80 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
              </span>
              <span>{mode === "admin" ? "Pengurus Aktif" : "Studio Siap Pakai"}</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="h-4 w-px bg-slate-200" />
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Command Palette Button */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden md:inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500 transition hover:border-brand-300 hover:text-brand-700"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Cari cepat...</span>
              <kbd className="inline-flex items-center gap-0.5 rounded-lg bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 border border-slate-200">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            {/* User Profile Pill */}
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200/60 bg-slate-100 p-1.5 pr-2.5">
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="group flex items-center gap-2.5 text-left"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-950 text-xs font-bold text-brand-300 shadow-sm transition group-hover:scale-105">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block min-w-0">
                  <p className="max-w-[140px] truncate text-xs font-bold text-slate-900 group-hover:text-brand-600">
                    {user.name}
                  </p>
                  <p className="max-w-[140px] truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {user.roleLabel}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                title="Pengaturan Akun"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <Settings className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Logout"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      {/* Fixed Mobile Bottom Nav */}
      <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
        <nav className="mx-auto flex max-w-md items-center justify-around rounded-3xl border border-brand-800/80 bg-brand-950/95 p-1.5 text-slate-400 shadow-2xl backdrop-blur-2xl">
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 transition ${
                  active
                    ? "bg-brand-600/90 font-bold text-white shadow-md"
                    : "hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold">
                  {item.label.split(" ")[0]}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 hover:text-white"
          >
            <Menu className="h-5 w-5" />
            <span className="text-[10px] font-semibold">Menu</span>
          </button>
        </nav>
      </div>

      {/* Profile Modal */}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        divisions={divisions}
      />

      {/* Command Palette Modal */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-24 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Lompat ke halaman atau aksi cepat..."
                  className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500"
                >
                  ESC
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto p-2">
                {quickActions.map((act) => (
                  <button
                    key={act.href}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      setCmdQuery("");
                      router.push(act.href);
                    }}
                    className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-xs font-bold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
                  >
                    <span>{act.label}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {act.href}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
