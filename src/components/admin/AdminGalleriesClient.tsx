"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, ImageIcon, Loader2, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  CloudinaryDropzone,
  UploadedAsset,
} from "@/components/dashboard/CloudinaryDropzone";
import { KineticText } from "@/components/ui/KineticText";

export interface AdminGalleryRow {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  eventDateFormatted: string | null;
  location: string | null;
  imageUrl: string;
  photosCount: number;
}

export function AdminGalleriesClient({
  rows,
  canCreate,
  canEdit,
  canDelete,
}: {
  rows: AdminGalleryRow[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [cover, setCover] = useState<UploadedAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!cover) {
      setFeedback({ type: "error", text: "Foto cover utama wajib diunggah." });
      return;
    }
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/galleries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          eventDate: eventDate || null,
          location: location || null,
          imageUrl: cover.url,
          imagePublicId: cover.publicId,
          extraPhotos: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal membuat galeri." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setModalOpen(false);
        setTitle("");
        setDescription("");
        setEventDate("");
        setLocation("");
        setCover(null);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: AdminGalleryRow) {
    if (!confirm(`Hapus album "${item.title}" dan seluruh fotonya?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/galleries/${item.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.message || "Gagal menghapus." });
    } else {
      setFeedback({ type: "success", text: data.message });
      router.refresh();
    }
  }

  const inputCls =
    "w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Kelola Galeri Kegiatan" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Buat album event baru, unggah multi-foto ke Cloudinary, dan kelola
            dokumentasi.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 self-start rounded-full border-2 border-stage-950 bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Album Event</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border-2 border-stage-950 px-4 py-3 text-xs font-bold ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900"
              : "bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((item) => (
          <div
            key={item.id}
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1.5 hover:shadow-[6px_6px_0px_#6d28d9]"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-stage-950 bg-slate-100">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border-2 border-stage-950 bg-white px-3 py-1 text-[10px] font-extrabold text-stage-950">
                  <ImageIcon className="h-3 w-3 text-brand-600" />
                  {Math.max(1, item.photosCount)} Foto
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-extrabold text-stage-950">
                  {item.title}
                </h3>
                <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-bold text-slate-600">
                  {item.eventDateFormatted && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-brand-600" />
                      {item.eventDateFormatted}
                    </span>
                  )}
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand-600" />
                      {item.location}
                    </span>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-xs font-medium text-slate-600">
                  {item.description || "Tanpa deskripsi."}
                </p>
              </div>
            </div>

            {(canEdit || canDelete) && (
              <div className="flex items-center justify-end gap-2 border-t-2 border-slate-100 p-4">
                {canEdit && (
                  <Link
                    href={`/admin/galleries/${item.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-3.5 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-y-0.5 hover:bg-brand-50 hover:text-brand-700 hover:shadow-[3px_3px_0px_#090514]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit & Kelola Foto</span>
                  </Link>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-rose-50 px-3.5 py-1.5 text-xs font-extrabold text-rose-700 transition-all hover:-translate-y-0.5 hover:bg-rose-500 hover:text-white hover:shadow-[3px_3px_0px_#090514]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stage-950/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border-2 border-stage-950 bg-white p-6 shadow-[8px_8px_0px_#090514]"
          >
            <div className="mb-5 flex items-center justify-between border-b-2 border-slate-100 pb-4">
              <h3 className="font-display text-lg font-extrabold text-stage-950">
                Tambah Album Galeri Event
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border-2 border-stage-950 bg-white p-1.5 text-stage-950 hover:bg-brand-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                  Judul Event *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                    Tanggal Event
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: MARA Studio"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputCls}
                />
              </div>

              <CloudinaryDropzone
                folder="smecone-music/galleries"
                accept="image/*"
                allowPdf={false}
                label="Foto Cover Utama *"
                value={cover}
                onChange={setCover}
              />

              <div className="flex justify-end gap-3 border-t-2 border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border-2 border-stage-950 bg-white px-5 py-2 text-xs font-extrabold text-stage-950 transition hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-6 py-2 text-xs font-extrabold text-white transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Buat Album</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
