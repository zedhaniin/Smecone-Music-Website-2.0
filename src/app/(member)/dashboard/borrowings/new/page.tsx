import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Music } from "lucide-react";
import { getInstrumentsWithAvailability } from "@/lib/member-data";
import { BorrowCartForm } from "@/components/dashboard/BorrowCartForm";
import { KineticText } from "@/components/ui/KineticText";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Form Peminjaman Alat Musik",
};

export default async function NewBorrowingPage({
  searchParams,
}: {
  searchParams: Promise<{ instrumentId?: string }>;
}) {
  const params = await searchParams;
  const allInstruments = await getInstrumentsWithAvailability();

  const borrowable = allInstruments
    .filter((i) => i.isAvailable)
    .map((i) => ({
      id: i.id,
      name: i.name,
      imageUrl: i.imageUrl,
      quantity: i.quantity,
      available: Math.max(0, i.quantity - i.activeBorrowingsCount),
    }));

  const preselectedId = params.instrumentId ? Number(params.instrumentId) : NaN;
  const initialSelectedIds =
    Number.isInteger(preselectedId) &&
    borrowable.some((b) => b.id === preselectedId && b.available > 0)
      ? [preselectedId]
      : [];

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/borrowings"
          className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Riwayat Peminjaman</span>
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
          <KineticText text="Form Peminjaman Alat Musik" />
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
          Pilih satu atau beberapa alat musik sekaligus, tentukan tanggal, dan
          sertakan surat izin yang valid.
        </p>
      </div>

      <div className="max-w-5xl rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3.5 border-b-2 border-slate-100 pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-stage-950 bg-brand-50 text-brand-700">
            <Music className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-base font-extrabold text-stage-950">
              Pengajuan Peminjaman Alat Musik
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Anda dapat meminjam beberapa instrumen sekaligus dalam 1 pengajuan
              surat izin.
            </p>
          </div>
        </div>

        <BorrowCartForm
          instruments={borrowable}
          initialSelectedIds={initialSelectedIds}
          todayStr={todayStr}
        />
      </div>
    </div>
  );
}
