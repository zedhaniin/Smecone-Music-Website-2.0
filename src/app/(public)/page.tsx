import { CalendarCheck, FileText, Guitar, Trophy, UserPlus } from "lucide-react";
import { getLandingData } from "@/lib/public-data";
import { HeroSoundstage } from "@/components/public/HeroSoundstage";
import { ExpandingPillars } from "@/components/public/ExpandingPillars";
import {
  GalleryMarquee,
  MemberMarquee,
} from "@/components/public/InteractiveMarquee";
import { StageShowcaseGrid } from "@/components/public/StageShowcaseModal";
import { KineticText } from "@/components/ui/KineticText";
import { AnimatedContent } from "@/components/ui/AnimatedContent";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export const dynamic = "force-dynamic";

const RECRUITMENT_PERKS = [
  {
    num: "01",
    icon: CalendarCheck,
    title: "Akses Studio Musik (STM)",
    desc: "Jadwal latihan rutin, jam band bareng, dan booking studio sekolah tanpa bentrok.",
  },
  {
    num: "02",
    icon: Guitar,
    title: "Inventaris Instrumen Lengkap",
    desc: "Peminjaman gitar, bass, drum, keyboard, dan sound system khusus anggota aktif.",
  },
  {
    num: "03",
    icon: Trophy,
    title: "Panggung & Kompetisi FLS3N",
    desc: "Pembinaan langsung untuk tampil di pentas seni sekolah hingga lomba nasional.",
  },
];

export default async function LandingPage() {
  const { galleries, showcases, members } = await getLandingData();

  return (
    <>
      <HeroSoundstage />

      {/* About Section Preview */}
      <section className="py-16 sm:py-24" id="about">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-black tracking-tight text-stage-950 sm:text-4xl">
              <KineticText text="Tentang Smecone Music" />
            </h2>
            <p className="mt-4 text-base sm:text-lg font-semibold leading-relaxed text-slate-600">
              Smecone Music merupakan ekstrakurikuler musik resmi di SMKN 1
              Purwokerto yang berdedikasi mengembangkan bakat, karakter, dan
              kreativitas siswa di bidang seni musik.
            </p>
          </AnimatedContent>

          <AnimatedContent delay={0.08}>
            <ExpandingPillars />
          </AnimatedContent>

          <div className="mt-12 text-center">
            <InteractiveHoverButton href="/about" variant="dark">
              Selengkapnya Tentang Kami
            </InteractiveHoverButton>
          </div>
        </div>
      </section>

      {/* Gallery Marquee Section */}
      {galleries.length > 0 && (
        <section className="py-16 sm:py-24" id="gallery">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <AnimatedContent className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="font-display text-3xl font-black tracking-tight text-stage-950 sm:text-4xl">
                  <KineticText text="Galeri Kegiatan" />
                </h2>
                <p className="mt-2 font-semibold text-slate-600">
                  Momen berharga dan aktivitas seru anggota Smecone Music.
                </p>
              </div>
              <InteractiveHoverButton href="/gallery" variant="white">
                Lihat Semua Galeri
              </InteractiveHoverButton>
            </AnimatedContent>

            <GalleryMarquee galleries={galleries} />
          </div>
        </section>
      )}

      {/* Showcase Section */}
      {showcases.length > 0 && (
        <section className="py-16 sm:py-24" id="showcase">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <AnimatedContent className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="font-display text-3xl font-black tracking-tight text-stage-950 sm:text-4xl">
                  <KineticText text="Portofolio & Prestasi" />
                </h2>
                <p className="mt-2 font-semibold text-slate-600">
                  Koleksi penampilan terbaik FLS3N Smecone Music di YouTube dan
                  Instagram.
                </p>
              </div>

              <InteractiveHoverButton href="/showcase" variant="primary">
                Lihat Semua Prestasi
              </InteractiveHoverButton>
            </AnimatedContent>

            <AnimatedContent delay={0.08}>
              <StageShowcaseGrid showcases={showcases} />
            </AnimatedContent>
          </div>
        </section>
      )}

      {/* Structure Section */}
      <section className="py-16 sm:py-24" id="struktur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl font-black tracking-tight text-stage-950 sm:text-4xl">
                <KineticText text="Struktur Kepengurusan" />
              </h2>
              <p className="mt-2 font-semibold text-slate-600">
                Pengurus Smecone Music yang menjalankan roda organisasi.
              </p>
            </div>

            <InteractiveHoverButton href="/struktur" variant="white">
              Lihat Lengkap
            </InteractiveHoverButton>
          </AnimatedContent>

          <MemberMarquee members={members} />
        </div>
      </section>

      {/* Recruitment Split Card */}
      <section id="recruitment" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent>
            <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border-2 border-stage-950 bg-white transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#090514] lg:grid-cols-12">
              {/* Left Panel (PDL Purple) */}
              <div className="flex flex-col justify-between border-b-2 border-stage-950 bg-brand-600 p-8 text-white sm:p-12 lg:col-span-7 lg:border-r-2 lg:border-b-0">
                <div>
                  <h2 className="font-display text-3xl font-black tracking-tight text-white sm:text-5xl">
                    <KineticText
                      text="Bergabung dengan Kami!"
                      className="text-white"
                    />
                  </h2>
                  <p className="mt-5 max-w-xl text-base sm:text-lg font-medium leading-relaxed text-brand-100">
                    Tertarik menjadi bagian dari keluarga besar Smecone Music?
                    Daftarkan dirimu sekarang dan mulai perjalanan musikmu di
                    SMK Negeri 1 Purwokerto.
                  </p>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <InteractiveHoverButton
                    href="https://docs.google.com/forms/d/e/1FAIpQLSd6EX9_EjRQIhdPoRQ57NJLBPKjvXj3He-Oz_ADtZwaxJ2b8Q/viewform"
                    external
                    confettiOnClick
                    showDot={false}
                    variant="white"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Isi Formulir Pendaftaran</span>
                  </InteractiveHoverButton>

                  <InteractiveHoverButton
                    href="/register"
                    confettiOnClick
                    showDot={false}
                    variant="white"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Gabung Sekarang</span>
                  </InteractiveHoverButton>
                </div>
              </div>

              {/* Right Panel (White Clean Perks) */}
              <div className="flex flex-col justify-center bg-white p-7 text-stage-950 sm:p-10 lg:col-span-5">
                <div className="space-y-4">
                  {RECRUITMENT_PERKS.map((perk) => {
                    const Icon = perk.icon;
                    return (
                      <div
                        key={perk.title}
                        className="group flex items-start gap-4 rounded-2xl border-2 border-stage-950 bg-brand-50/70 p-4 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-brand-600 hover:text-white hover:shadow-[5px_5px_0px_#090514]"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-stage-950 bg-brand-600 text-white transition-colors duration-200 group-hover:bg-white group-hover:text-brand-600">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-sm sm:text-base font-black text-stage-950 group-hover:text-white">
                              {perk.title}
                            </h3>
                            <span className="font-mono text-[10px] font-black text-brand-700 group-hover:text-brand-100">
                              {perk.num}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600 group-hover:text-brand-50">
                            {perk.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
}
