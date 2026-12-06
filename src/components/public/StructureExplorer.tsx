"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Search } from "lucide-react";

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
      <div className="mb-12 flex justify-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari divisi, nama pengurus, atau jabatan..."
            className="w-full rounded-2xl border-2 border-stage-950 bg-white py-3 pl-11 pr-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] focus:-translate-x-0.5 focus:-translate-y-0.5 focus:border-brand-600 focus:shadow-[5px_5px_0px_#6d28d9] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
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
              {/* Card */}
              <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-stage-950 bg-white p-4 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1.5 hover:shadow-[7px_7px_0px_#6d28d9] sm:p-5">
                <Link
                  href={`/struktur/${division.slug}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-stage-950 bg-brand-50"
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
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-white font-display text-4xl font-black text-brand-600">
                      {division.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-stage-950/80 via-stage-950/15 to-transparent opacity-70" />
                  <span className="absolute bottom-3 left-3 rounded-xl border border-white/25 bg-stage-950/95 px-3 py-1 font-mono text-[11px] font-extrabold text-brand-200">
                    {division.members.length} Anggota
                  </span>
                </Link>

                <div className="mt-5 flex flex-1 flex-col justify-between px-1">
                  <div>
                    <h3 className="font-display text-lg font-black text-stage-950 group-hover:text-brand-600 transition-colors">
                      {division.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs font-semibold leading-relaxed text-slate-600">
                      {division.description}
                    </p>

                    <div className="mt-4 mb-5 flex flex-wrap gap-1.5">
                      {division.members.slice(0, 3).map((member) => (
                        <span
                          key={member.id}
                          className="rounded-xl border border-stage-950/25 bg-brand-50 px-3 py-1 text-[11px] font-bold text-stage-950"
                        >
                          {member.name}
                        </span>
                      ))}
                      {division.members.length > 3 && (
                        <span className="rounded-xl border border-stage-950 bg-brand-600 px-3 py-1 text-[11px] font-bold text-white">
                          +{division.members.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/struktur/${division.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-black text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:shadow-[4px_4px_0px_#090514]"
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
