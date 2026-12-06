import type { Metadata } from "next";
import { getAllShowcases } from "@/lib/public-data";
import { StageShowcaseGrid } from "@/components/public/StageShowcaseModal";
import { KineticText } from "@/components/ui/KineticText";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prestasi & Karya",
};

export default async function ShowcasePage() {
  const showcases = await getAllShowcases();

  return (
    <>
      <section className="pt-32 pb-10 sm:pt-36 sm:pb-12">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-black tracking-tight text-stage-950 sm:text-5xl">
            <KineticText text="Prestasi & Karya" />
          </h1>
          <p className="mt-4 text-base sm:text-lg font-semibold leading-relaxed text-slate-600">
            Koleksi lengkap penampilan video YouTube dan postingan Instagram
            FLS3N Smecone Music.
          </p>
        </div>
      </section>

      <section className="min-h-screen py-10 pb-20 sm:py-14 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {showcases.length > 0 ? (
            <StageShowcaseGrid showcases={showcases} showFilters />
          ) : (
            <div className="rounded-3xl border-2 border-stage-950 bg-white p-14 text-center text-sm font-bold text-slate-600 transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_#090514]">
              Belum ada karya atau prestasi yang ditambahkan.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
