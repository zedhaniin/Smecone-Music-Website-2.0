"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Loader2,
  Music,
  Search,
  Send,
  X,
} from "lucide-react";
import { CloudinaryDropzone, UploadedAsset } from "./CloudinaryDropzone";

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

      router.push("/dashboard/borrowings");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Selected Cart Chips */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Alat Musik Dipilih ({selectedItems.length})
          </label>
          {selectedItems.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-bold text-rose-600 hover:underline"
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
                className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-extrabold text-brand-800"
              >
                <span>{item.name}</span>
                <button
                  type="button"
                  onClick={() => toggleInstrument(item.id)}
                  className="rounded-full bg-brand-200/70 p-0.5 text-brand-900 hover:bg-brand-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="mb-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500">
            Klik kartu alat musik di bawah ini untuk memasukkannya ke keranjang pinjam.
          </p>
        )}

        {/* Search Instruments */}
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari alat musik..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Selectable Grid */}
        <div className="grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {filtered.map((inst) => {
            const isSelected = selectedIds.includes(inst.id);
            const isDisabled = inst.available <= 0 && !isSelected;

            return (
              <button
                key={inst.id}
                type="button"
                disabled={isDisabled}
                onClick={() => toggleInstrument(inst.id)}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                  isSelected
                    ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20"
                    : isDisabled
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-50"
                    : "border-slate-200 bg-white hover:border-brand-300"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {inst.imageUrl ? (
                      <Image
                        src={inst.imageUrl}
                        alt={inst.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-brand-400">
                        <Music className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {inst.name}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                      Sisa stok: {inst.available}/{inst.quantity}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-slate-300 bg-white"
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
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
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
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
            Tanggal Pengembalian
          </label>
          <input
            type="date"
            required
            min={startDate}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
          Catatan Tambahan (Opsional)
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Dipakai untuk persiapan pentas seni kelas"
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Cloudinary Dropzone */}
      <CloudinaryDropzone
        folder="smecone-music/letters/borrowings"
        label="Upload Berkas Surat Izin Peminjaman (PDF/JPG/PNG, max 5MB) *"
        value={letter}
        onChange={setLetter}
      />

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? (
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
