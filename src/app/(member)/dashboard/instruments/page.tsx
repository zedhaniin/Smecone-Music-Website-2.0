import type { Metadata } from "next";
import { getInstrumentsWithAvailability } from "@/lib/member-data";
import { InstrumentCatalogClient } from "@/components/dashboard/InstrumentCatalogClient";
import { KineticText } from "@/components/ui/KineticText";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Katalog Inventaris Alat Musik" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Cek ketersediaan stok alat musik Smecone Music sebelum mengajukan
            peminjaman.
          </p>
        </div>

        <InteractiveHoverButton
          href="/dashboard/borrowings/new"
          variant="primary"
          className="self-start rounded-full px-5 py-2.5 text-xs"
        >
          Ajukan Peminjaman
        </InteractiveHoverButton>
      </div>

      <InstrumentCatalogClient instruments={instruments} />
    </div>
  );
}
