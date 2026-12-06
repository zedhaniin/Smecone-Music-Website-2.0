"use client";

import Image from "next/image";
import Link from "next/link";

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
    <div className="mt-10 overflow-hidden py-4 marquee-fade-edge">
      <div className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused]">
        {loopItems.map((gallery, idx) => (
          <Link
            key={`${gallery.id}-${idx}`}
            href={`/gallery/${gallery.slug}`}
            className="group relative block w-[280px] sm:w-[320px] md:w-[360px] shrink-0 overflow-hidden rounded-3xl bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-500/20"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
              <Image
                src={gallery.imageUrl}
                alt={gallery.title}
                fill
                sizes="(max-width: 768px) 280px, 360px"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/25 to-transparent opacity-80 sm:opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:translate-y-3 sm:opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <p className="text-lg font-extrabold tracking-tight text-white">
                {gallery.title}
              </p>
              {gallery.description && (
                <p className="mt-1 line-clamp-1 text-xs font-medium text-brand-200">
                  {gallery.description}
                </p>
              )}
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
      <div className="mt-12 text-center text-sm font-medium text-slate-500">
        Struktur kepengurusan belum ditambahkan.
      </div>
    );
  }

  const loopItems = [...members, ...members];

  return (
    <div className="mt-10 overflow-hidden py-4 marquee-fade-edge">
      <div className="flex w-max animate-marquee-slow gap-6 hover:[animation-play-state:paused]">
        {loopItems.map((member, idx) => (
          <div
            key={`${member.id}-${idx}`}
            className="group relative w-[200px] sm:w-[230px] shrink-0 overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-2.5 hover:shadow-2xl hover:shadow-brand-500/25"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-brand-100">
              {member.imageUrl ? (
                <Image
                  src={member.imageUrl}
                  alt={member.name}
                  fill
                  sizes="230px"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-200 via-brand-100 to-brand-50 text-6xl font-extrabold text-brand-400">
                  {member.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/95 via-brand-950/65 to-transparent px-4 pb-4 pt-12">
              <h3 className="line-clamp-1 text-sm font-extrabold tracking-tight text-white">
                {member.name}
              </h3>
              <span className="mt-1 inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold text-white/95 backdrop-blur-sm">
                {member.position}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
