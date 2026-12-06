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
      {/* Search Bar */}
      <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari album kegiatan atau lokasi (misal: SAF, MARA)..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-800 shadow-xs placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <p className="text-xs font-bold text-slate-500">
          Menampilkan <span className="text-brand-700">{filtered.length}</span>{" "}
          album dokumentasi
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
          <p className="text-sm font-bold text-slate-600">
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
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-600/15"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <Image
                    src={gallery.imageUrl}
                    alt={gallery.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/30" />

                  {gallery.eventDateFormatted && (
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/80 px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-md">
                      <Calendar className="h-3.5 w-3.5 text-brand-400" />
                      <span>{gallery.eventDateFormatted}</span>
                    </div>
                  )}

                  <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-950/85 px-3 py-1 text-[11px] font-extrabold text-brand-200 backdrop-blur-md">
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>{Math.max(1, gallery.photosCount)} Foto</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    {gallery.location && (
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-brand-600">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{gallery.location}</span>
                      </div>
                    )}
                    <h3 className="line-clamp-2 text-lg sm:text-xl font-extrabold leading-snug tracking-tight text-slate-900 group-hover:text-brand-700 transition-colors">
                      {gallery.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-xs sm:text-sm font-medium leading-relaxed text-slate-600">
                      {gallery.description ||
                        "Dokumentasi kegiatan dan penampilan musik Smecone Music."}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-extrabold text-brand-600 group-hover:text-brand-700">
                      Lihat Detail Event & Foto
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all group-hover:translate-x-1 group-hover:bg-brand-600 group-hover:text-white">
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
