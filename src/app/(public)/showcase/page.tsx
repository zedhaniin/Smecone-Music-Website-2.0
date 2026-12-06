import type { Metadata } from "next";
import { getAllShowcases } from "@/lib/public-data";
import { StageShowcaseGrid } from "@/components/public/StageShowcaseModal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prestasi & Karya",
};

export default async function ShowcasePage() {
  const showcases = await getAllShowcases();

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-stage-950 pt-32 pb-20 text-white sm:pt-40 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="stage-noise pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Prestasi & Karya
          </h1>
          <p className="mt-4 text-base sm:text-lg font-medium leading-relaxed text-slate-300">
            Koleksi lengkap penampilan video YouTube dan postingan Instagram
            FLS3N Smecone Music.
          </p>
        </div>
      </section>

      <section className="min-h-screen bg-slate-50/80 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {showcases.length > 0 ? (
            <StageShowcaseGrid showcases={showcases} showFilters />
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center text-sm font-medium text-slate-500">
              Belum ada karya atau prestasi yang ditambahkan.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
