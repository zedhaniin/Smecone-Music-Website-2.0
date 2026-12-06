"use client";

import { ArrowRight, Music, Sparkles, Users } from "lucide-react";

const PILLARS = [
  {
    id: "latihan",
    title: "Latihan\nRutin",
    description:
      "Jadwal latihan terstruktur dengan pembimbing berpengalaman di Studio Musik (STM).",
    icon: Music,
  },
  {
    id: "fls3n",
    title: "Kompetisi\nFLS3N",
    description:
      "Aktif mengikuti FLS3N dan berbagai kompetisi musik tingkat regional hingga nasional.",
    icon: Sparkles,
  },
  {
    id: "komunitas",
    title: "Komunitas\nSolid",
    description:
      "Bergabung dengan puluhan siswa yang berbagi passion yang sama terhadap musik.",
    icon: Users,
  },
];

export function ExpandingPillars() {
  return (
    <div className="mt-14 flex flex-col lg:flex-row h-auto lg:h-[340px] gap-4 w-full">
      {PILLARS.map((pillar) => {
        const Icon = pillar.icon;

        return (
          <div
            key={pillar.id}
            className="group relative flex flex-col lg:flex-row lg:flex-1 w-full overflow-hidden rounded-[2rem] bg-brand-50 border border-brand-100/50 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:lg:flex-[2.5] hover:bg-brand-100/60 cursor-default"
          >
            {/* Left Info */}
            <div className="flex w-full lg:w-[260px] shrink-0 flex-col justify-between p-8 z-10">
              <div>
                <h3 className="whitespace-pre-line text-2xl font-black text-brand-950 leading-tight">
                  {pillar.title}
                </h3>
              </div>
              <div className="mt-8 flex items-center gap-2">
                <span className="text-sm font-bold text-brand-800">
                  Baca Detail
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-200/50 text-brand-800 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                  <ArrowRight className="h-4 w-4 -rotate-45 transition-transform duration-500 group-hover:rotate-0" />
                </div>
              </div>
            </div>

            {/* Right Expandable Content (Reveals on Hover on Desktop, Always Visible on Mobile) */}
            <div className="relative flex flex-1 items-center overflow-hidden">
              <div className="flex w-full items-center gap-6 px-8 pb-8 lg:p-8 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:-translate-x-8 lg:group-hover:translate-x-0 transition-all duration-700 delay-75 lg:min-w-[300px]">
                <div className="flex-1">
                  <p className="text-brand-900 font-semibold leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
                <div className="hidden md:flex h-24 w-24 shrink-0 rounded-2xl bg-brand-100/80 items-center justify-center text-brand-600 shadow-sm border border-brand-200/50">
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
