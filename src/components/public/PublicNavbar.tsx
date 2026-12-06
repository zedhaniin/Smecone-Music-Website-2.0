"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { LayoutDashboard, LogIn, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Beranda", exact: true },
  { href: "/about", label: "Tentang", exact: false },
  { href: "/gallery", label: "Galeri", exact: false },
  { href: "/showcase", label: "Prestasi", exact: false },
  { href: "/struktur", label: "Kepengurusan", exact: false },
];

export function PublicNavbar({
  user,
}: {
  user: { name: string; isAdmin: boolean } | null;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const dashboardHref = user?.isAdmin ? "/admin" : "/dashboard";

  return (
    <>
      <header className="fixed top-4 inset-x-4 z-50 mx-auto max-w-5xl pointer-events-none">
        <nav
          className={`pointer-events-auto flex items-center justify-between rounded-full px-4 sm:px-5 py-2.5 transition-all duration-300 border ${
            scrolled
              ? "bg-white/95 backdrop-blur-xl border-slate-200/90 shadow-xl shadow-slate-950/10"
              : "bg-white/85 backdrop-blur-xl border-white/60 shadow-xl shadow-brand-950/10"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.02]"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-slate-200">
              <Image
                src="/images/logo.png"
                alt="Smecone Music Logo"
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                Smecone Music
              </span>
            </div>
          </Link>

          {/* Desktop Sliding Pill Links */}
          <div className="hidden md:flex items-center gap-1 rounded-full border border-slate-200/70 bg-slate-100/80 p-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="public-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-brand-950 shadow-md shadow-brand-950/20"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-950 px-5 py-2 text-xs font-extrabold text-white shadow-md shadow-brand-950/20 transition-all hover:bg-brand-800 hover:-translate-y-0.5"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-brand-300" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-950 px-5 py-2 text-xs font-extrabold text-white shadow-md shadow-brand-950/20 transition-all hover:bg-brand-800 hover:-translate-y-0.5"
              >
                <LogIn className="h-3.5 w-3.5 text-brand-300" />
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup Menu" : "Buka Menu"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition hover:bg-slate-200 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </nav>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto mt-2 rounded-3xl border border-slate-200/90 bg-white/95 p-4 backdrop-blur-2xl shadow-2xl md:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_LINKS.map((item) => {
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                        active
                          ? "bg-brand-950 text-white shadow-md"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                      )}
                    </Link>
                  );
                })}
                <div className="mt-2 border-t border-slate-100 pt-3">
                  <Link
                    href={user ? dashboardHref : "/login"}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-brand-950 px-4 py-2.5 text-xs font-extrabold text-white shadow-md"
                  >
                    {user ? (
                      <>
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        <span>Dashboard ({user.name.split(" ")[0]})</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="h-3.5 w-3.5" />
                        <span>Login Anggota</span>
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs md:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}
