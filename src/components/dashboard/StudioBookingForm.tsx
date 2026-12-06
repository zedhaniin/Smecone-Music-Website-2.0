"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Send,
} from "lucide-react";
import { CloudinaryDropzone, UploadedAsset } from "./CloudinaryDropzone";
import { fireCelebrationSideCannons } from "@/components/ui/Confetti";

export interface ApprovedSlot {
  id: number;
  startTime: string;
  endTime: string;
  purpose: string;
  userName: string;
}

const PRESET_SLOTS = [
  { label: "Sesi Siang (13:30 - 15:00)", start: "13:30", end: "15:00" },
  { label: "Sesi Sore 1 (15:15 - 16:45)", start: "15:15", end: "16:45" },
  { label: "Sesi Sore 2 (17:00 - 18:30)", start: "17:00", end: "18:30" },
];

export function StudioBookingForm({
  approvedSlots,
  initialDate,
}: {
  approvedSlots: ApprovedSlot[];
  initialDate: string;
}) {
  const router = useRouter();
  const [date, setDate] = useState(initialDate);
  const [startClock, setStartClock] = useState("15:15");
  const [endClock, setEndClock] = useState("16:45");
  const [purpose, setPurpose] = useState("");
  const [letter, setLetter] = useState<UploadedAsset | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slotsOnDate = useMemo(() => {
    return approvedSlots.filter((slot) => {
      const sDate = new Date(slot.startTime);
      const y = sDate.getFullYear();
      const m = String(sDate.getMonth() + 1).padStart(2, "0");
      const d = String(sDate.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}` === date;
    });
  }, [approvedSlots, date]);

  const conflictSlot = useMemo(() => {
    if (!date || !startClock || !endClock) return null;
    const candidateStart = new Date(`${date}T${startClock}:00`);
    const candidateEnd = new Date(`${date}T${endClock}:00`);
    if (
      Number.isNaN(candidateStart.getTime()) ||
      Number.isNaN(candidateEnd.getTime()) ||
      candidateEnd <= candidateStart
    ) {
      return null;
    }

    return (
      approvedSlots.find((slot) => {
        const slotStart = new Date(slot.startTime);
        const slotEnd = new Date(slot.endTime);
        return slotStart < candidateEnd && slotEnd > candidateStart;
      }) ?? null
    );
  }, [approvedSlots, date, startClock, endClock]);

  const invalidTimeRange = startClock >= endClock;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (invalidTimeRange) {
      setError("Jam selesai harus lebih akhir dari jam mulai.");
      return;
    }

    if (conflictSlot) {
      setError(
        `Jadwal bentrok dengan sesi "${conflictSlot.purpose}". Pilih jam kosong lainnya.`
      );
      return;
    }

    if (!letter) {
      setError("Silakan unggah berkas surat izin penggunaan Studio STM.");
      return;
    }

    setSubmitting(true);
    try {
      const startTime = new Date(`${date}T${startClock}:00`).toISOString();
      const endTime = new Date(`${date}T${endClock}:00`).toISOString();

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startTime,
          endTime,
          purpose,
          permissionLetterUrl: letter.url,
          permissionLetterPublicId: letter.publicId,
          permissionLetterFormat: letter.format,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal mengirim booking studio.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      fireCelebrationSideCannons();
      setTimeout(() => {
        router.push("/dashboard/bookings");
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

      {/* Date & Quick Presets */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
            Tanggal Latihan
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputCls}
          />

          <div className="mt-4 space-y-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Pilih Slot Cepat
            </p>
            {PRESET_SLOTS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setStartClock(preset.start);
                  setEndClock(preset.end);
                }}
                className={`block w-full rounded-2xl border-2 px-3.5 py-2.5 text-left text-xs font-extrabold transition-all ${
                  startClock === preset.start && endClock === preset.end
                    ? "border-brand-600 bg-brand-50 text-brand-800 shadow-[3px_3px_0px_#6d28d9]"
                    : "border-stage-950 bg-white text-stage-950 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-[3px_3px_0px_#090514]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time Pickers + Live Timeline */}
        <div className="space-y-4 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
                Jam Mulai
              </label>
              <input
                type="time"
                required
                value={startClock}
                onChange={(e) => setStartClock(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
                Jam Selesai
              </label>
              <input
                type="time"
                required
                value={endClock}
                onChange={(e) => setEndClock(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Live Conflict Banner */}
          {invalidTimeRange ? (
            <div className="flex items-center gap-2 rounded-2xl border-2 border-stage-950 bg-amber-50 px-4 py-3 text-xs font-extrabold text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Jam selesai harus lebih lambat daripada jam mulai.</span>
            </div>
          ) : conflictSlot ? (
            <div className="flex items-center gap-2 rounded-2xl border-2 border-stage-950 bg-rose-50 px-4 py-3 text-xs font-extrabold text-rose-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Bentrok dengan jadwal: {conflictSlot.purpose} (
                {conflictSlot.userName})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border-2 border-stage-950 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Slot waktu tersedia! Tidak ada bentrok jadwal.</span>
            </div>
          )}

          {/* Occupied Slots on Selected Date */}
          <div className="rounded-2xl border-2 border-stage-950 bg-slate-50 p-4">
            <p className="mb-2.5 font-mono text-[11px] font-extrabold uppercase tracking-wider text-stage-950">
              Jadwal Terisi pada{" "}
              {new Intl.DateTimeFormat("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              }).format(new Date(`${date}T00:00:00`))}
            </p>
            {slotsOnDate.length === 0 ? (
              <p className="text-xs font-semibold text-slate-600">
                Belum ada booking disetujui pada tanggal ini. Studio kosong seharian.
              </p>
            ) : (
              <div className="space-y-2">
                {slotsOnDate.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between rounded-xl border-2 border-stage-950 bg-white px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-extrabold text-stage-950">
                      {slot.purpose} ({slot.userName})
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-brand-700">
                      <Clock className="h-3.5 w-3.5" />
                      {new Intl.DateTimeFormat("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(slot.startTime))}{" "}
                      -{" "}
                      {new Intl.DateTimeFormat("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(slot.endTime))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Purpose */}
      <div>
        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-stage-950">
          Keperluan & Agenda Latihan
        </label>
        <textarea
          rows={3}
          required
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Contoh: Latihan band rutin persiapan event festival musik sekolah Smecone"
          className={inputCls}
        />
      </div>

      {/* Cloudinary Dropzone */}
      <CloudinaryDropzone
        folder="smecone-music/letters/bookings"
        label="Upload Berkas Surat Izin Studio STM (PDF/JPG/PNG, max 5MB) *"
        value={letter}
        onChange={setLetter}
      />

      <div className="flex justify-end border-t-2 border-slate-100 pt-5">
        <button
          type="submit"
          disabled={submitting || submitted || invalidTimeRange || Boolean(conflictSlot)}
          className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-7 py-3.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#090514] disabled:opacity-60"
        >
          {submitted ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Booking Terkirim!</span>
            </>
          ) : submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Mengirim Booking...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Ajukan Booking Studio STM</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
