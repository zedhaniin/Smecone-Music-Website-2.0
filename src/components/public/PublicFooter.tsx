"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ChevronRight } from "lucide-react";
import { InstagramIcon } from "@/components/ui/BrandIcons";

const FOOTER_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang Kami" },
  { href: "/gallery", label: "Galeri Kegiatan" },
  { href: "/showcase", label: "Prestasi" },
  { href: "/struktur", label: "Struktur Organisasi" },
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
      <footer className="border-t border-brand-900/40 bg-gradient-to-b from-brand-950 to-gray-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {/* Column 1: Brand Info */}
            <div>
              <div className="mb-5 flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
                  <Image
                    src="/images/logo.png"
                    alt="Smecone Music"
                    fill
                    className="rounded-full object-cover"
                  />
                </div>
                <div>
                  <span className="text-xl font-extrabold tracking-tight text-white">
                    Smecone Music
                  </span>
                  <p className="text-[11px] font-semibold text-gray-300">
                    SMK Negeri 1 Purwokerto
                  </p>
                </div>
              </div>
              <p className="text-sm italic leading-relaxed text-gray-300">
                &ldquo;When the world fall, music speaks.&rdquo;
              </p>
            </div>

            {/* Column 2: Navigation Links */}
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                Navigasi
              </h4>
              <ul className="flex flex-col gap-2.5">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm font-medium text-gray-300 transition-all duration-300 hover:text-white hover:translate-x-1.5"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-brand-400 opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
                      <span className="transition-colors group-hover:text-white">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Social Media */}
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-300">
                Media Sosial
              </h4>
              <a
                href="https://www.instagram.com/smeconemusic/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-2xl border border-brand-800/80 bg-brand-900/40 px-4 py-3 text-sm font-semibold text-brand-100 backdrop-blur-sm transition-all duration-300 hover:border-brand-500 hover:bg-brand-800/60 hover:text-white"
              >
                <InstagramIcon className="h-5 w-5 text-pink-400 transition-transform duration-300 group-hover:scale-110" />
                <span>@smeconemusic</span>
              </a>
            </div>
          </div>

          <div className="mt-12 border-t border-brand-900/60 pt-8 text-center text-xs font-medium text-brand-300/70">
            &copy; {new Date().getFullYear()} Smecone Music SMKN 1 Purwokerto. All
            rights reserved.
          </div>
        </div>
      </footer>

      {/* Floating Scroll-To-Top */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-slate-800 shadow-xl backdrop-blur-md transition hover:bg-brand-950 hover:text-white hover:border-brand-900"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
