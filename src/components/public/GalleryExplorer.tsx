"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Calendar, ImageIcon, MapPin, Search } from "lucide-react";

export interface GallerySummary {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  eventDateFormatted: string | null;
  location: string | null;
  imageUrl: string;
  photosCount: number;
}

export function GalleryExplorer({
  galleries,
}: {
  galleries: GallerySummary[];
}) {
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = galleries.filter(
    (g) =>
      g.title.toLowerCase().includes(q) ||
      (g.description?.toLowerCase().includes(q) ?? false) ||
      (g.location?.toLowerCase().includes(q) ?? false)
  );

  return (
    <div>
      {/* Neo-Brutalist Search Bar */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari album kegiatan atau lokasi (misal: SAF, MARA)..."
            className="w-full rounded-2xl border-2 border-stage-950 bg-white py-3 pl-11 pr-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] focus:-translate-x-0.5 focus:-translate-y-0.5 focus:border-brand-600 focus:shadow-[5px_5px_0px_#6d28d9] focus:outline-none"
          />
        </div>
        <div className="inline-flex self-start rounded-xl border-2 border-stage-950 bg-white px-4 py-2 text-xs font-extrabold text-stage-950 transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]">
          Menampilkan <span className="mx-1 text-brand-600">{filtered.length}</span>{" "}
          album dokumentasi
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border-2 border-stage-950 bg-white p-14 text-center transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_#090514]">
          <p className="text-sm font-bold text-slate-700">
            Tidak ada album galeri yang cocok dengan pencarian &ldquo;{search}
            &rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((gallery, idx) => (
            <motion.div
              key={gallery.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <Link
                href={`/gallery/${gallery.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1.5 hover:shadow-[7px_7px_0px_#6d28d9]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-stage-950 bg-stage-950">
                  <Image
                    src={gallery.imageUrl}
                    alt={gallery.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stage-950/70 via-transparent to-black/25" />

                  {gallery.eventDateFormatted && (
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-white px-3 py-1 text-[11px] font-black text-stage-950">
                      <Calendar className="h-3.5 w-3.5 text-brand-600" />
                      <span>{gallery.eventDateFormatted}</span>
                    </div>
                  )}

                  <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-brand-600 px-3 py-1 text-[11px] font-black text-white">
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>{Math.max(1, gallery.photosCount)} Foto</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    {gallery.location && (
                      <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-700">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{gallery.location}</span>
                      </div>
                    )}
                    <h3 className="line-clamp-2 font-display text-lg sm:text-xl font-black leading-snug tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                      {gallery.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-xs sm:text-sm font-medium leading-relaxed text-slate-600">
                      {gallery.description ||
                        "Dokumentasi kegiatan dan penampilan musik Smecone Music."}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t-2 border-stage-950/10 pt-4">
                    <span className="text-xs font-black text-stage-950 group-hover:text-brand-600">
                      Lihat Detail Event & Foto
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-stage-950 bg-brand-50 text-stage-950 transition-all group-hover:translate-x-1 group-hover:bg-brand-600 group-hover:text-white">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
