"use client";

import { motion } from "motion/react";
import { KineticText } from "@/components/ui/KineticText";
import { RotatingText } from "@/components/ui/RotatingText";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

const SPEAKS_FONT_CLASSES = [
  "font-display font-black tracking-tight",
  "font-serif-editorial italic font-black tracking-normal px-1",
  "font-mono font-extrabold tracking-tight",
  "font-geo font-bold tracking-tight",
];

export function HeroSoundstage() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[82vh] items-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center text-center"
        >
          {/* Kinetic + Font-Rotating Headline */}
          <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-stage-950 min-[400px]:text-5xl sm:text-6xl lg:text-7xl">
            <KineticText text="When the world fall," />
            <br />
            <span className="mt-3 inline-flex items-center justify-center rounded-2xl border-2 border-stage-950 bg-brand-600 px-5 py-1.5 text-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#090514] sm:px-7 sm:py-2">
              <RotatingText
                texts={["music speaks."]}
                fontClasses={SPEAKS_FONT_CLASSES}
                rotationInterval={2200}
                mainClassName="justify-center py-1"
                splitLevelClassName="justify-center"
              />
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base sm:text-lg font-semibold leading-relaxed text-slate-700">
            Smecone Music adalah wadah resmi kreativitas siswa-siswi{" "}
            <span className="font-black text-brand-700 underline decoration-2 underline-offset-4">
              SMK Negeri 1 Purwokerto
            </span>{" "}
            di bidang seni musik. Dari latihan rutin di Studio STM, peminjaman
            instrumen, hingga panggung kompetisi nasional.
          </p>

          {/* Two Main Interactive CTAs */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <InteractiveHoverButton href="#recruitment" variant="primary">
              Gabung Sekarang
            </InteractiveHoverButton>

            <InteractiveHoverButton href="/about" variant="white">
              Kenali Lebih Jauh
            </InteractiveHoverButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
