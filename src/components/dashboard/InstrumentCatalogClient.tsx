"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Music, Plus, Search } from "lucide-react";

export interface CatalogInstrument {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  quantity: number;
  isAvailable: boolean;
  activeBorrowingsCount: number;
}

export function InstrumentCatalogClient({
  instruments,
}: {
  instruments: CatalogInstrument[];
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "borrowed">("all");

  const availableCount = instruments.filter(
    (i) => i.isAvailable && i.quantity - i.activeBorrowingsCount > 0
  ).length;
  const borrowedCount = instruments.filter(
    (i) => i.activeBorrowingsCount > 0
  ).length;

  const q = search.trim().toLowerCase();
  const filtered = instruments.filter((inst) => {
    const matchesSearch =
      !q ||
      inst.name.toLowerCase().includes(q) ||
      (inst.description?.toLowerCase().includes(q) ?? false);

    if (!matchesSearch) return false;
    if (statusFilter === "available") {
      return inst.isAvailable && inst.quantity - inst.activeBorrowingsCount > 0;
    }
    if (statusFilter === "borrowed") {
      return inst.activeBorrowingsCount > 0;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari gitar, bass, drum, keyboard..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "all", label: `Semua (${instruments.length})` },
            { key: "available", label: `Tersedia (${availableCount})` },
            { key: "borrowed", label: `Sedang Dipinjam (${borrowedCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() =>
                setStatusFilter(tab.key as "all" | "available" | "borrowed")
              }
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                statusFilter === tab.key
                  ? "bg-brand-950 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center text-sm font-semibold text-slate-500">
          Tidak ada alat musik yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((inst) => {
            const remaining = Math.max(
              0,
              inst.quantity - inst.activeBorrowingsCount
            );
            const canBorrow = inst.isAvailable && remaining > 0;

            return (
              <div
                key={inst.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-xl"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {inst.imageUrl ? (
                      <Image
                        src={inst.imageUrl}
                        alt={inst.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-brand-50 text-brand-300">
                        <Music className="h-14 w-14" />
                      </div>
                    )}

                    <span
                      className={`absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold backdrop-blur-md shadow-sm ${
                        canBorrow
                          ? "bg-emerald-950/80 text-emerald-300 border border-emerald-400/30"
                          : "bg-rose-950/85 text-rose-300 border border-rose-400/30"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>
                        {canBorrow
                          ? `Tersedia ${remaining}/${inst.quantity}`
                          : "Sedang Dipinjam / Nonaktif"}
                      </span>
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-brand-700">
                      {inst.name}
                    </h3>
                    <p className="mt-2 whitespace-pre-line text-xs font-medium leading-relaxed text-slate-500">
                      {inst.description || "Alat musik inventaris Smecone Music."}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 p-5 pt-4">
                  {canBorrow ? (
                    <Link
                      href={`/dashboard/borrowings/new?instrumentId=${inst.id}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-700"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Ajukan Pinjam Alat Ini</span>
                    </Link>
                  ) : (
                    <span className="block w-full rounded-2xl bg-slate-100 px-4 py-2.5 text-center text-xs font-bold text-slate-400">
                      Stok Kosong
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
