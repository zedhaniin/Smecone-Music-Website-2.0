"use client";

import { ArrowRight, Music, Sparkles, Users } from "lucide-react";

const PILLARS = [
  {
    id: "latihan",
    title: "Latihan\nRutin",
    description:
      "Jadwal latihan terstruktur dengan pembimbing berpengalaman di Studio Musik (STM) SMKN 1 Purwokerto.",
    icon: Music,
    cardStyle:
      "bg-white text-stage-950 hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-brand-50 hover:shadow-[6px_6px_0px_#090514]",
    titleStyle: "text-stage-950",
    descStyle: "text-slate-700",
    hintStyle: "text-stage-950",
    arrowBox:
      "border-stage-950 bg-brand-600 text-white group-hover:bg-stage-950",
    iconBox: "border-stage-950 bg-brand-100 text-brand-700",
  },
  {
    id: "fls3n",
    title: "Kompetisi\nFLS3N",
    description:
      "Aktif mengikuti FLS3N dan berbagai kompetisi musik pelajar tingkat kabupaten, provinsi, hingga nasional.",
    icon: Sparkles,
    cardStyle:
      "bg-brand-600 text-white hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-brand-700 hover:shadow-[6px_6px_0px_#090514]",
    titleStyle: "text-white",
    descStyle: "text-brand-100",
    hintStyle: "text-white",
    arrowBox:
      "border-stage-950 bg-white text-stage-950 group-hover:bg-stage-950 group-hover:text-white",
    iconBox: "border-stage-950 bg-white text-brand-700",
  },
  {
    id: "komunitas",
    title: "Komunitas\nSolid",
    description:
      "Bergabung dengan puluhan siswa lintas jurusan yang berbagi passion dan energi positif dalam musik.",
    icon: Users,
    cardStyle:
      "bg-stage-950 text-white hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-stage-900 hover:shadow-[6px_6px_0px_#6d28d9]",
    titleStyle: "text-white",
    descStyle: "text-slate-300",
    hintStyle: "text-brand-200",
    arrowBox:
      "border-white bg-brand-600 text-white group-hover:bg-white group-hover:text-stage-950",
    iconBox: "border-white/30 bg-stage-900 text-brand-300",
  },
];

export function ExpandingPillars() {
  return (
    <div className="mt-12 flex h-auto w-full flex-col gap-5 lg:h-[320px] lg:flex-row">
      {PILLARS.map((pillar) => {
        const Icon = pillar.icon;

        return (
          <div
            key={pillar.id}
            className={`group relative flex w-full cursor-default flex-col overflow-hidden rounded-3xl border-2 border-stage-950 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] lg:flex-1 lg:flex-row hover:lg:flex-[2.4] ${pillar.cardStyle}`}
          >
            {/* Left Info */}
            <div className="z-10 flex w-full shrink-0 flex-col justify-between p-7 sm:p-8 lg:w-[250px]">
              <div>
                <h3
                  className={`whitespace-pre-line font-display text-2xl sm:text-3xl font-black leading-tight ${pillar.titleStyle}`}
                >
                  {pillar.title}
                </h3>
              </div>

              <div className="mt-8 flex items-center gap-2.5">
                <span
                  className={`text-xs font-black uppercase tracking-wider ${pillar.hintStyle}`}
                >
                  Detail
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 transition-colors ${pillar.arrowBox}`}
                >
                  <ArrowRight className="h-4 w-4 -rotate-45 transition-transform duration-500 group-hover:rotate-0" />
                </div>
              </div>
            </div>

            {/* Right Expandable Content (Reveals on Hover on Desktop, Always Visible on Mobile) */}
            <div className="relative flex flex-1 items-center overflow-hidden">
              <div className="flex w-full items-center gap-5 px-7 pb-7 opacity-100 transition-all duration-700 delay-75 lg:min-w-[300px] lg:-translate-x-8 lg:p-8 lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100">
                <div className="flex-1">
                  <p
                    className={`text-sm sm:text-base font-bold leading-relaxed ${pillar.descStyle}`}
                  >
                    {pillar.description}
                  </p>
                </div>
                <div
                  className={`hidden h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-2 md:flex ${pillar.iconBox}`}
                >
                  <Icon className="h-10 w-10" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
