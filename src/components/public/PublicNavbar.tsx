"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
      <header className="pointer-events-none fixed inset-x-3 top-3 sm:inset-x-4 sm:top-4 z-50 mx-auto max-w-5xl">
        <nav
          className={`pointer-events-auto flex items-center justify-between rounded-2xl border-2 border-stage-950 px-4 sm:px-5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#090514] ${
            scrolled
              ? "bg-white"
              : "bg-white/95 backdrop-blur-md"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border-2 border-stage-950 bg-white transition-all group-hover:shadow-[3px_3px_0px_#090514]">
              <Image
                src="/images/logo.png"
                alt="Smecone Music Logo"
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-sm sm:text-base font-black tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                Smecone Music
              </span>
            </div>
          </Link>

          {/* Desktop Sliding Pill Links */}
          <div className="hidden md:flex items-center gap-1 rounded-xl border-2 border-stage-950 bg-white p-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                    active
                      ? "text-white"
                      : "text-stage-950/75 hover:text-stage-950"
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
                      className="absolute inset-0 rounded-lg border border-stage-950 bg-brand-600"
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
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-stage-950 px-4 py-2 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-[4px_4px_0px_#090514] active:translate-x-0 active:translate-y-0 active:shadow-none"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-brand-300" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="group inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-white px-4 py-2 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:shadow-[4px_4px_0px_#090514] active:translate-x-0 active:translate-y-0 active:shadow-none"
              >
                <LogIn className="h-3.5 w-3.5 text-brand-600 transition-colors group-hover:text-white" />
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup Menu" : "Buka Menu"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-stage-950 bg-white text-stage-950 transition hover:shadow-[3px_3px_0px_#090514] md:hidden"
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
              className="pointer-events-auto mt-2.5 rounded-2xl border-2 border-stage-950 bg-white p-4 shadow-[5px_5px_0px_#090514] md:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_LINKS.map((item) => {
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold transition ${
                        active
                          ? "border-stage-950 bg-brand-600 text-white"
                          : "border-transparent text-stage-950 hover:border-stage-950 hover:bg-brand-50"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="my-2 border-t-2 border-stage-950/10" />
                {user ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-xl border-2 border-stage-950 bg-stage-950 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-brand-600 hover:shadow-[4px_4px_0px_#090514]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-brand-300" />
                    <span>Buka Dashboard ({user.name})</span>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="group flex items-center justify-center gap-2 rounded-xl border-2 border-stage-950 bg-white px-4 py-3 text-sm font-extrabold text-stage-950 transition hover:bg-brand-600 hover:text-white hover:shadow-[4px_4px_0px_#090514]"
                  >
                    <LogIn className="h-4 w-4 text-brand-600 transition-colors group-hover:text-white" />
                    <span>Masuk Portal Anggota</span>
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
