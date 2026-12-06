import type { Metadata } from "next";
import { getAllDivisionsWithMembers } from "@/lib/public-data";
import { StructureExplorer } from "@/components/public/StructureExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Struktur Kepengurusan",
};

export default async function StrukturPage() {
  const divisions = await getAllDivisionsWithMembers();

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-stage-950 pt-32 pb-20 text-white sm:pt-40 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="stage-noise pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Struktur Kepengurusan
          </h1>
          <p className="mt-4 text-base sm:text-lg font-medium leading-relaxed text-slate-300">
            Pengurus Smecone Music SMKN 1 Purwokerto yang menjalankan roda
            organisasi dan pembinaan.
          </p>
        </div>
      </section>

      <section className="min-h-screen bg-slate-50/80 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Pilih Divisi Untuk Melihat Detail Anggota
            </h2>
          </div>

          <StructureExplorer divisions={divisions} />
        </div>
      </section>
    </>
  );
}
