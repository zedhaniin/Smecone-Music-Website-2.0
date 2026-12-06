"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  Music,
  Search,
  Send,
  X,
} from "lucide-react";
import { CloudinaryDropzone, UploadedAsset } from "./CloudinaryDropzone";
import { fireCelebrationSideCannons } from "@/components/ui/Confetti";

export interface BorrowableInstrument {
  id: number;
  name: string;
  imageUrl: string | null;
  quantity: number;
  available: number;
}

export function BorrowCartForm({
  instruments,
  initialSelectedIds,
  todayStr,
}: {
  instruments: BorrowableInstrument[];
  initialSelectedIds: number[];
  todayStr: string;
}) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<number[]>(initialSelectedIds);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [notes, setNotes] = useState("");
  const [letter, setLetter] = useState<UploadedAsset | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleInstrument(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const q = search.trim().toLowerCase();
  const filtered = instruments.filter((i) =>
    !q ? true : i.name.toLowerCase().includes(q)
  );

  const selectedItems = instruments.filter((i) => selectedIds.includes(i.id));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (selectedIds.length === 0) {
      setError("Silakan pilih minimal 1 alat musik yang ingin dipinjam.");
      return;
    }

    if (!letter) {
      setError("Silakan unggah berkas surat izin bertanda tangan terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/borrowings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instrumentIds: selectedIds,
          startDate,
          endDate,
          permissionLetterUrl: letter.url,
          permissionLetterPublicId: letter.publicId,
          permissionLetterFormat: letter.format,
          notes: notes || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal mengirim peminjaman.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      fireCelebrationSideCannons();
      setTimeout(() => {
        router.push("/dashboard/borrowings");
        router.refresh();
      }, 650);
    } catch {
      setError("Gagal terhubung ke server.");
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-3 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border-2 border-stage-950 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Selected Cart Chips */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
            Alat Musik Dipilih ({selectedItems.length})
          </label>
          {selectedItems.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-extrabold text-rose-600 hover:underline"
            >
              Kosongkan Pilihan
            </button>
          )}
        </div>

        {selectedItems.length > 0 ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {selectedItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-50 px-3.5 py-1.5 text-xs font-extrabold text-brand-800"
              >
                <span>{item.name}</span>
                <button
                  type="button"
                  onClick={() => toggleInstrument(item.id)}
                  className="rounded-full bg-brand-200 p-0.5 text-brand-950 hover:bg-brand-600 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="mb-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
            Klik kartu alat musik di bawah ini untuk memasukkannya ke keranjang pinjam.
          </p>
        )}

        {/* Search Instruments */}
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari alat musik..."
            className="w-full rounded-2xl border-2 border-stage-950 bg-white py-2.5 pl-11 pr-4 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none"
          />
        </div>

        {/* Selectable Grid */}
        <div className="grid max-h-72 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {filtered.map((inst) => {
            const isSelected = selectedIds.includes(inst.id);
            const isDisabled = inst.available <= 0 && !isSelected;

            return (
              <button
                key={inst.id}
                type="button"
                disabled={isDisabled}
                onClick={() => toggleInstrument(inst.id)}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3 text-left transition-all ${
                  isSelected
                    ? "border-brand-600 bg-brand-50 shadow-[4px_4px_0px_#6d28d9]"
                    : isDisabled
                    ? "cursor-not-allowed border-slate-300 bg-slate-100 opacity-50"
                    : "border-stage-950 bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-stage-950 bg-slate-100">
                    {inst.imageUrl ? (
                      <Image
                        src={inst.imageUrl}
                        alt={inst.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-brand-500">
                        <Music className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-stage-950">
                      {inst.name}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold text-slate-600">
                      Sisa stok: {inst.available}/{inst.quantity}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-stage-950 ${
                    isSelected
                      ? "bg-brand-600 text-white"
                      : "bg-white"
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
            Tanggal Mulai Pinjam
          </label>
          <input
            type="date"
            required
            min={todayStr}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (endDate < e.target.value) setEndDate(e.target.value);
            }}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
            Tanggal Pengembalian
          </label>
          <input
            type="date"
            required
            min={startDate}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
          Catatan Tambahan (Opsional)
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Dipakai untuk persiapan pentas seni kelas"
          className={inputCls}
        />
      </div>

      {/* Cloudinary Dropzone */}
      <CloudinaryDropzone
        folder="smecone-music/letters/borrowings"
        label="Upload Berkas Surat Izin Peminjaman (PDF/JPG/PNG, max 5MB) *"
        value={letter}
        onChange={setLetter}
      />

      <div className="flex justify-end border-t-2 border-slate-100 pt-5">
        <button
          type="submit"
          disabled={submitting || submitted}
          className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-7 py-3.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#090514] disabled:opacity-60"
        >
          {submitted ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Pengajuan Terkirim!</span>
            </>
          ) : submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Mengirim Pengajuan...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Kirim Pengajuan ({selectedIds.length} Alat)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
