"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { InstagramIcon } from "@/components/ui/BrandIcons";

const FOOTER_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang Kami" },
  { href: "/gallery", label: "Galeri Kegiatan" },
  { href: "/showcase", label: "Portofolio & Prestasi" },
  { href: "/struktur", label: "Struktur Kepengurusan" },
];

export function PublicFooter() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <footer className="w-full border-t-2 border-stage-950 bg-white text-stage-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 divide-y-2 divide-stage-950 md:grid-cols-12 md:divide-x-2 md:divide-y-0">
            {/* Section 1: Logo & Name */}
            <div className="flex items-center py-10 md:col-span-5 md:pr-10">
              <Link
                href="/"
                className="group flex items-center gap-4 sm:gap-5 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-stage-950 bg-white transition-all duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[5px_5px_0px_#6d28d9]">
                  <Image
                    src="/images/logo.png"
                    alt="Smecone Music"
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="font-display text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                  Smecone Music
                </span>
              </Link>
            </div>

            {/* Section 2: Navigasi (Clean text links without arrows) */}
            <div className="py-10 md:col-span-4 md:px-10">
              <h4 className="mb-4 font-mono text-xs font-black uppercase tracking-widest text-brand-700">
                Navigasi
              </h4>
              <ul className="flex flex-col gap-2.5">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block text-sm font-extrabold text-stage-950 transition-colors duration-200 hover:text-brand-600"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 3: Social Media (Instagram only) */}
            <div className="flex flex-col justify-center py-10 md:col-span-3 md:pl-10">
              <h4 className="mb-4 font-mono text-xs font-black uppercase tracking-widest text-brand-700">
                Social Media
              </h4>
              <div>
                <a
                  href="https://www.instagram.com/smeconemusic/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-xl border-2 border-stage-950 bg-brand-50 px-4 py-2.5 text-sm font-black text-stage-950 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:shadow-[5px_5px_0px_#090514]"
                >
                  <InstagramIcon className="h-4 w-4 shrink-0 text-pink-600 transition-colors group-hover:text-white" />
                  <span>@smeconemusic</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="border-t-2 border-stage-950 bg-stage-950 text-slate-300">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 pr-16 text-xs font-bold sm:flex-row sm:items-center sm:px-6 lg:px-8 xl:pr-8">
            <span>
              &copy; {new Date().getFullYear()} Smecone Music SMKN 1 Purwokerto.
              All rights reserved.
            </span>
            <span className="font-mono text-[11px] font-bold text-brand-300">
              SMKN 1 Purwokerto • Studio STM
            </span>
          </div>
        </div>
      </footer>

      {/* Flat Clean Scroll-To-Top */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border-2 border-stage-950 bg-white text-stage-950 shadow-sm transition-colors hover:border-brand-600 hover:bg-brand-600 hover:text-white"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
