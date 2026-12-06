"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface GalleryItem {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  imageUrl: string;
}

interface MemberItem {
  id: number;
  name: string;
  position: string;
  imageUrl: string | null;
}

export function GalleryMarquee({ galleries }: { galleries: GalleryItem[] }) {
  if (galleries.length === 0) return null;

  const loopItems = [...galleries, ...galleries, ...galleries];

  return (
    <div className="mt-10 overflow-hidden py-6 marquee-fade-edge">
      <div className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused]">
        {loopItems.map((gallery, idx) => (
          <Link
            key={`${gallery.id}-${idx}`}
            href={`/gallery/${gallery.slug}`}
            className="group flex w-[280px] sm:w-[320px] md:w-[360px] shrink-0 flex-col overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-2 hover:shadow-[7px_7px_0px_#6d28d9]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-stage-950 bg-stage-950">
              <Image
                src={gallery.imageUrl}
                alt={gallery.title}
                fill
                sizes="(max-width: 768px) 280px, 360px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>

            <div className="flex items-center justify-between gap-3 p-5">
              <div className="min-w-0">
                <p className="line-clamp-1 font-display text-base sm:text-lg font-black tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                  {gallery.title}
                </p>
                {gallery.description && (
                  <p className="mt-1 line-clamp-1 text-xs font-semibold text-slate-600">
                    {gallery.description}
                  </p>
                )}
              </div>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-stage-950 bg-brand-50 text-stage-950 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function MemberMarquee({ members }: { members: MemberItem[] }) {
  if (members.length === 0) {
    return (
      <div className="mt-12 rounded-3xl border-2 border-stage-950 bg-white p-10 text-center text-sm font-bold text-slate-600">
        Struktur kepengurusan belum ditambahkan.
      </div>
    );
  }

  const loopItems = [...members, ...members];

  return (
    <div className="mt-10 overflow-hidden py-6 marquee-fade-edge">
      <div className="flex w-max animate-marquee-slow gap-6 hover:[animation-play-state:paused]">
        {loopItems.map((member, idx) => (
          <Link
            key={`${member.id}-${idx}`}
            href="/struktur"
            className="group flex w-[225px] sm:w-[250px] shrink-0 flex-col overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-2 hover:shadow-[7px_7px_0px_#6d28d9]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden border-b-2 border-stage-950 bg-brand-100">
              {member.imageUrl ? (
                <Image
                  src={member.imageUrl}
                  alt={member.name}
                  fill
                  sizes="250px"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-200 via-brand-100 to-white font-display text-6xl font-black text-brand-600">
                  {member.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2.5 bg-white p-4">
              <div className="min-w-0">
                <h3 className="line-clamp-1 font-display text-sm sm:text-base font-black tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                  {member.name}
                </h3>
                <span className="mt-1.5 inline-block max-w-full truncate rounded-lg border border-stage-950 bg-brand-50 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                  {member.position}
                </span>
              </div>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-stage-950 bg-brand-50 text-stage-950 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
