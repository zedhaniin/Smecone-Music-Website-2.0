"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Search, Users } from "lucide-react";

export interface DivisionCardData {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  coverImageUrl: string | null;
  members: Array<{
    id: number;
    name: string;
    position: string;
    imageUrl: string | null;
  }>;
}

export function StructureExplorer({
  divisions,
}: {
  divisions: DivisionCardData[];
}) {
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = divisions.filter(
    (div) =>
      div.name.toLowerCase().includes(q) ||
      (div.description?.toLowerCase().includes(q) ?? false) ||
      div.members.some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.position.toLowerCase().includes(q)
      )
  );

  return (
    <div>
      <div className="mb-12 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari divisi, nama pengurus, atau jabatan..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-800 shadow-xs placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-xs font-extrabold text-brand-700 border border-brand-200/80">
          <Users className="h-3.5 w-3.5" />
          <span>{filtered.length} Divisi Ditampilkan</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((division, idx) => {
          const fallbackMemberImg = division.members.find(
            (m) => m.imageUrl
          )?.imageUrl;
          const coverImg = division.coverImageUrl || fallbackMemberImg || null;

          return (
            <motion.div
              key={division.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="flex flex-col"
            >
              {/* Floating Top Pill */}
              <div className="relative z-20 -mb-4 flex justify-center">
                <Link
                  href={`/struktur/${division.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-slate-900/25 transition-all hover:scale-105 hover:bg-brand-950"
                >
                  <span>{division.name}</span>
                </Link>
              </div>

              {/* Card */}
              <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-5 pt-8 shadow-xl shadow-slate-200/60 transition-all duration-300 hover:-translate-y-2 hover:border-brand-400 hover:shadow-2xl hover:shadow-brand-500/20">
                <Link
                  href={`/struktur/${division.slug}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100 shadow-inner"
                >
                  {coverImg ? (
                    <Image
                      src={coverImg}
                      alt={division.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-slate-100 text-4xl font-black text-brand-400">
                      {division.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-70" />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-slate-900/90 px-3.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-md">
                    {division.members.length} Anggota
                  </span>
                </Link>

                <div className="mt-5 flex flex-1 flex-col justify-between px-1">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {division.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-relaxed text-slate-500">
                      {division.description}
                    </p>

                    <div className="mt-4 mb-5 flex flex-wrap gap-1.5">
                      {division.members.slice(0, 3).map((member) => (
                        <span
                          key={member.id}
                          className="rounded-xl border border-slate-200/80 bg-slate-100/90 px-3 py-1.5 text-[11px] font-bold text-slate-700"
                        >
                          {member.name}
                        </span>
                      ))}
                      {division.members.length > 3 && (
                        <span className="rounded-xl border border-brand-200/80 bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand-700">
                          +{division.members.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/struktur/${division.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-extrabold text-slate-800 transition hover:bg-brand-950 hover:text-white"
                  >
                    <span>Lihat Anggota Divisi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
