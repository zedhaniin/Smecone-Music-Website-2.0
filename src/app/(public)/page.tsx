import Link from "next/link";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { getLandingData } from "@/lib/public-data";
import { HeroSoundstage } from "@/components/public/HeroSoundstage";
import { ExpandingPillars } from "@/components/public/ExpandingPillars";
import {
  GalleryMarquee,
  MemberMarquee,
} from "@/components/public/InteractiveMarquee";
import { StageShowcaseGrid } from "@/components/public/StageShowcaseModal";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const { galleries, showcases, members } = await getLandingData();

  return (
    <>
      <HeroSoundstage />

      {/* About Section Preview */}
      <section className="bg-white py-20 sm:py-24" id="about">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-700 ring-1 ring-brand-200/70">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Profil Ekstrakurikuler</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Tentang Smecone Music
            </h2>
            <p className="mt-4 text-base sm:text-lg font-medium leading-relaxed text-slate-600">
              Smecone Music merupakan ekstrakurikuler musik resmi di SMKN 1
              Purwokerto yang berdedikasi mengembangkan bakat, karakter, dan
              kreativitas siswa di bidang seni musik.
            </p>
          </div>

          <ExpandingPillars />

          <div className="mt-10 text-center">
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-brand-600/25"
            >
              <span>Selengkapnya Tentang Kami</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery Marquee Section */}
      {galleries.length > 0 && (
        <section
          className="bg-gradient-to-b from-slate-100/70 to-white py-20 sm:py-24"
          id="gallery"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Galeri Kegiatan
                </h2>
                <p className="mt-2 font-medium text-slate-600">
                  Momen berharga dan aktivitas seru anggota Smecone Music.
                </p>
              </div>
              <Link
                href="/gallery"
                className="group inline-flex items-center gap-2 self-start rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-700"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <GalleryMarquee galleries={galleries} />
          </div>
        </section>
      )}

      {/* Showcase Section */}
      {showcases.length > 0 && (
        <section className="bg-white py-20 sm:py-24" id="showcase">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Portofolio & Prestasi
                </h2>
                <p className="mt-2 font-medium text-slate-600">
                  Koleksi penampilan terbaik FLS3N Smecone Music di YouTube dan
                  Instagram.
                </p>
              </div>

              <Link
                href="/showcase"
                className="group inline-flex items-center gap-2 self-start rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-700"
              >
                <span>Lihat Semua Prestasi</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <StageShowcaseGrid showcases={showcases} />
          </div>
        </section>
      )}

      {/* Structure Section */}
      <section
        className="bg-gradient-to-b from-slate-50/80 via-brand-50/35 to-slate-50/80 py-20 sm:py-24"
        id="struktur"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Struktur Kepengurusan
              </h2>
              <p className="mt-2 font-medium text-slate-600">
                Pengurus Smecone Music yang menjalankan roda organisasi.
              </p>
            </div>

            <Link
              href="/struktur"
              className="group inline-flex items-center gap-2 self-start rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-700"
            >
              <span>Lihat Lengkap</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <MemberMarquee members={members} />
        </div>
      </section>

      {/* Recruitment Section */}
      <section
        id="recruitment"
        className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-stage-950 py-24 sm:py-32 text-white"
      >
        <div className="pointer-events-none absolute inset-0 opacity-25">
          <div className="absolute top-0 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-brand-400 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-indigo-500 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Bergabung dengan Kami!
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg font-medium leading-relaxed text-brand-200/90">
              Tertarik menjadi bagian dari Smecone Music? Daftarkan dirimu
              sekarang dan mulai perjalanan musikmu bersama kami.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSd6EX9_EjRQIhdPoRQ57NJLBPKjvXj3He-Oz_ADtZwaxJ2b8Q/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-2xl bg-white px-7 py-4 text-sm sm:text-base font-extrabold text-brand-950 shadow-2xl shadow-white/15 transition-all hover:-translate-y-1 hover:scale-[1.02]"
              >
                <FileText className="h-5 w-5 text-brand-600" />
                <span>Isi Formulir Pendaftaran</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </a>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-4 text-sm font-extrabold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>Buat Akun Portal</span>
              </Link>
            </div>
            <p className="mt-5 text-xs font-medium text-brand-300/75">
              Formulir terbuka di Google Forms • Portal anggota terintegrasi OTP
              Gmail
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
