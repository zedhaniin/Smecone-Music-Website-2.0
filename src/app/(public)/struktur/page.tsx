import type { Metadata } from "next";
import { getAllDivisionsWithMembers } from "@/lib/public-data";
import { StructureExplorer } from "@/components/public/StructureExplorer";
import { KineticText } from "@/components/ui/KineticText";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Struktur Kepengurusan",
};

export default async function StrukturPage() {
  const divisions = await getAllDivisionsWithMembers();

  return (
    <>
      <section className="pt-32 pb-10 sm:pt-36 sm:pb-12">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-black tracking-tight text-stage-950 sm:text-5xl">
            <KineticText text="Struktur Kepengurusan" />
          </h1>
          <p className="mt-4 text-base sm:text-lg font-semibold leading-relaxed text-slate-600">
            Pengurus Smecone Music SMKN 1 Purwokerto yang menjalankan roda
            organisasi dan pembinaan.
          </p>
        </div>
      </section>

      <section className="min-h-screen py-10 pb-20 sm:py-14 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-2xl font-black tracking-tight text-stage-950 sm:text-3xl">
              Pilih Divisi Untuk Melihat Detail Anggota
            </h2>
          </div>

          <StructureExplorer divisions={divisions} />
        </div>
      </section>
    </>
  );
}
