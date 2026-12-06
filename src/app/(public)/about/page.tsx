import type { Metadata } from "next";
import Image from "next/image";
import { Compass, HeartHandshake, Mic2, ShieldCheck } from "lucide-react";
import { ExpandingPillars } from "@/components/public/ExpandingPillars";
import { KineticText } from "@/components/ui/KineticText";
import { AnimatedContent } from "@/components/ui/AnimatedContent";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export const metadata: Metadata = {
  title: "Tentang Kami",
};

const CHARACTER_PILLARS = [
  {
    title: "Kreativitas Tanpa Batas",
    desc: "Mendorong siswa menciptakan aransemen orisinal, komposisi lagu, serta eksplorasi genre musik modern hingga tradisional.",
    icon: Mic2,
    accent:
      "bg-white text-stage-950 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#090514]",
    iconBox: "bg-brand-600 text-white",
  },
  {
    title: "Disiplin & Tata Kelola",
    desc: "Membiasakan tanggung jawab menjaga fasilitas Studio STM dan inventaris alat musik sekolah secara profesional.",
    icon: ShieldCheck,
    accent:
      "bg-brand-50 text-stage-950 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#6d28d9]",
    iconBox: "bg-stage-950 text-white",
  },
  {
    title: "Kolaborasi & Harmoni",
    desc: "Menyatukan beragam latar belakang jurusan SMKN 1 Purwokerto dalam satu panggung solidaritas musikal.",
    icon: HeartHandshake,
    accent:
      "bg-white text-stage-950 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#090514]",
    iconBox: "bg-brand-600 text-white",
  },
  {
    title: "Orientasi Prestasi",
    desc: "Pembinaan terarah untuk tampil kompetitif di festival musik pelajar maupun FLS3N tingkat provinsi & nasional.",
    icon: Compass,
    accent:
      "bg-stage-950 text-white hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#6d28d9]",
    iconBox: "bg-brand-600 text-white",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Header */}
      <section className="pt-32 pb-12 sm:pt-36 sm:pb-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-black tracking-tight text-stage-950 sm:text-5xl">
            <KineticText text="Tentang Smecone Music" />
          </h1>
          <p className="mt-4 text-base sm:text-lg font-bold italic text-brand-700">
            &ldquo;When the world falls, music speaks.&rdquo;
          </p>
        </div>
      </section>

      {/* Main Profile */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <AnimatedContent className="lg:col-span-6">
              <h2 className="font-display text-3xl font-black leading-tight text-stage-950 sm:text-4xl">
                Wadah Seni & Kreativitas Musik SMKN 1 Purwokerto
              </h2>
              <p className="mt-5 text-base font-semibold leading-relaxed text-slate-700">
                Smecone Music merupakan ekstrakurikuler musik resmi di SMK
                Negeri 1 Purwokerto. Kami berkomitmen menjadi ruang berekspresi,
                mengasah bakat bermusik, serta membangun karakter kepemimpinan
                dan kekeluargaan antar anggota.
              </p>
              <p className="mt-4 text-base font-medium leading-relaxed text-slate-600">
                Melalui latihan rutin di Studio Musik (STM), workshop internal,
                serta keikutsertaan aktif di ajang bergengsi seperti Festival
                Lomba Seni Siswa Nasional (FLS3N), Smecone Music terus mencetak
                prestasi dan melahirkan karya terbaik.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <InteractiveHoverButton href="/struktur" variant="primary">
                  Lihat Struktur Pengurus
                </InteractiveHoverButton>
                <InteractiveHoverButton href="/gallery" variant="white">
                  Jelajahi Galeri
                </InteractiveHoverButton>
              </div>
            </AnimatedContent>

            <AnimatedContent delay={0.1} className="lg:col-span-6">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-stage-950 bg-stage-950 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#6d28d9]">
                <Image
                  src="/images/hero-bg.png"
                  alt="Smecone Music Group"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stage-950/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-brand-300">
                    Ekstrakurikuler Musik
                  </p>
                  <p className="font-display text-xl sm:text-2xl font-black">
                    SMK Negeri 1 Purwokerto
                  </p>
                </div>
              </div>
            </AnimatedContent>
          </div>

          <AnimatedContent delay={0.08}>
            <ExpandingPillars />
          </AnimatedContent>
        </div>
      </section>

      {/* 4 Karakter Pembinaan */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-black text-stage-950 sm:text-4xl">
              <KineticText text="4 Pilar Karakter Pembinaan" />
            </h2>
            <p className="mt-3 text-sm sm:text-base font-semibold text-slate-600">
              Nilai-nilai yang menjadi fondasi setiap anggota Smecone Music di
              dalam maupun di luar panggung.
            </p>
          </AnimatedContent>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CHARACTER_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <AnimatedContent key={item.title} delay={idx * 0.06}>
                  <div
                    className={`h-full rounded-3xl border-2 border-stage-950 p-6 transition-all duration-200 ${item.accent}`}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-stage-950 ${item.iconBox}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-black">
                      {item.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm font-medium leading-relaxed ${
                        item.accent.includes("bg-stage-950")
                          ? "text-slate-300"
                          : "text-slate-600"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                </AnimatedContent>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
