import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Music } from "lucide-react";
import { getInstrumentsWithAvailability } from "@/lib/member-data";
import { BorrowCartForm } from "@/components/dashboard/BorrowCartForm";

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
          className="mb-2 inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Riwayat Peminjaman</span>
        </Link>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Form Peminjaman Alat Musik
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Pilih satu atau beberapa alat musik sekaligus, tentukan tanggal, dan
          sertakan surat izin yang valid.
        </p>
      </div>

      <div className="max-w-5xl rounded-3xl border border-slate-200/70 bg-white p-6 sm:p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3.5 border-b border-slate-100 pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Music className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Pengajuan Peminjaman Alat Musik
            </h3>
            <p className="text-xs text-slate-500">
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
