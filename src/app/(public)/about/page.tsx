import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, Mic2, ShieldCheck } from "lucide-react";
import { ExpandingPillars } from "@/components/public/ExpandingPillars";

export const metadata: Metadata = {
  title: "Tentang Kami",
};

const CHARACTER_PILLARS = [
  {
    title: "Kreativitas Tanpa Batas",
    desc: "Mendorong siswa menciptakan aransemen orisinal, komposisi lagu, serta eksplorasi genre musik modern hingga tradisional.",
    icon: Mic2,
  },
  {
    title: "Disiplin & Tata Kelola",
    desc: "Membiasakan tanggung jawab menjaga fasilitas Studio STM dan inventaris alat musik sekolah secara profesional.",
    icon: ShieldCheck,
  },
  {
    title: "Kolaborasi & Harmoni",
    desc: "Menyatukan beragam latar belakang jurusan SMKN 1 Purwokerto dalam satu panggung solidaritas musikal.",
    icon: HeartHandshake,
  },
  {
    title: "Orientasi Prestasi",
    desc: "Pembinaan terarah untuk tampil kompetitif di festival musik pelajar maupun FLS3N tingkat provinsi & nasional.",
    icon: Compass,
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-stage-950 pt-32 pb-20 text-white sm:pt-40 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="stage-noise pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Tentang Smecone Music
          </h1>
          <p className="mt-4 text-base sm:text-lg font-medium italic text-brand-200">
            &ldquo;When the world falls, music speaks.&rdquo;
          </p>
        </div>
      </section>

      {/* Main Profile */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex rounded-full bg-brand-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                Profil Resmi
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Wadah Seni & Kreativitas Musik SMKN 1 Purwokerto
              </h2>
              <p className="mt-6 text-base font-medium leading-relaxed text-slate-600">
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

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/struktur"
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-950 px-6 py-3 text-xs font-extrabold text-white shadow-md transition hover:bg-brand-800"
                >
                  <span>Lihat Struktur Pengurus</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3 text-xs font-extrabold text-slate-800 transition hover:bg-slate-100"
                >
                  <span>Jelajahi Galeri</span>
                </Link>
              </div>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl">
              <Image
                src="/images/hero-bg.png"
                alt="Smecone Music Group"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-300">
                  Ekstrakurikuler Musik
                </p>
                <p className="text-xl font-black">SMK Negeri 1 Purwokerto</p>
              </div>
            </div>
          </div>

          <ExpandingPillars />
        </div>
      </section>

      {/* 4 Karakter Pembinaan */}
      <section className="bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
              4 Pilar Karakter Pembinaan
            </h2>
            <p className="mt-3 text-sm sm:text-base font-medium text-slate-600">
              Nilai-nilai yang menjadi fondasi setiap anggota Smecone Music di
              dalam maupun di luar panggung.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CHARACTER_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
