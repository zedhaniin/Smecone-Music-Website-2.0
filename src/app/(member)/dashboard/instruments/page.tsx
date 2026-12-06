import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getInstrumentsWithAvailability } from "@/lib/member-data";
import { InstrumentCatalogClient } from "@/components/dashboard/InstrumentCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Alat Musik",
};

export default async function MemberInstrumentsPage() {
  const instruments = await getInstrumentsWithAvailability();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Katalog Inventaris Alat Musik
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Cek ketersediaan stok alat musik Smecone Music sebelum mengajukan
            peminjaman.
          </p>
        </div>

        <Link
          href="/dashboard/borrowings/new"
          className="inline-flex items-center gap-2 self-start rounded-2xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Ajukan Peminjaman</span>
        </Link>
      </div>

      <InstrumentCatalogClient instruments={instruments} />
    </div>
  );
}
