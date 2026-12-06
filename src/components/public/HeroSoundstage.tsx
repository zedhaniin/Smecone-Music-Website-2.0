"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

export function HeroSoundstage() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden bg-slate-950"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-bg.jpg"
          alt="Smecone Music Members"
          fill
          priority
          className="object-cover"
        />
      </div>

      {/* Left-to-Right Gradient Overlay (matches Laravel) */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/85 via-black/45 to-transparent sm:w-3/4 md:w-2/3 lg:w-1/2" />

      {/* Content */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex max-w-2xl flex-col items-start text-left">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="font-display text-3xl min-[400px]:text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight text-white"
          >
            When the world fall,
            <br />
            music speaks.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="mt-5 text-sm sm:text-lg leading-relaxed text-white/90 font-medium"
          >
            Smecone Music adalah wadah bagi siswa-siswi SMKN 1 Purwokerto yang
            memiliki passion di bidang musik. Dari latihan rutin hingga kompetisi
            nasional — kami berkarya bersama.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="mt-8 sm:mt-10 flex flex-wrap items-center gap-3.5 sm:gap-4"
          >
            <Link
              href="/about"
              className="rounded-xl bg-white px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg transition-all duration-300 hover:bg-slate-100 hover:-translate-y-0.5 active:scale-95"
            >
              Kenali Lebih Jauh
            </Link>

            <a
              href="#recruitment"
              className="group flex items-center gap-2 rounded-xl border border-white/20 bg-[#251340]/80 px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-extrabold text-white backdrop-blur-md shadow-lg transition-all duration-300 hover:bg-[#2c174e] hover:border-white/40 hover:-translate-y-0.5 active:scale-95"
            >
              <span>Gabung Sekarang</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
