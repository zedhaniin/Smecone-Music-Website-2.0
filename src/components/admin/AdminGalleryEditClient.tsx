"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  CloudinaryDropzone,
  UploadedAsset,
} from "@/components/dashboard/CloudinaryDropzone";

export function AdminGalleryEditClient({
  gallery,
  photos,
}: {
  gallery: {
    id: number;
    title: string;
    description: string | null;
    eventDateStr: string;
    location: string | null;
    imageUrl: string;
    imagePublicId: string | null;
  };
  photos: Array<{
    id: number;
    imageUrl: string;
    caption: string | null;
  }>;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(gallery.title);
  const [description, setDescription] = useState(gallery.description ?? "");
  const [eventDate, setEventDate] = useState(gallery.eventDateStr);
  const [location, setLocation] = useState(gallery.location ?? "");
  const [newCover, setNewCover] = useState<UploadedAsset | null>(null);
  const [extraPhoto, setExtraPhoto] = useState<UploadedAsset | null>(null);
  const [extraCaption, setExtraCaption] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/galleries/${gallery.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          eventDate: eventDate || null,
          location: location || null,
          imageUrl: newCover?.url ?? gallery.imageUrl,
          imagePublicId: newCover?.publicId ?? gallery.imagePublicId,
          extraPhotos: extraPhoto
            ? [
                {
                  url: extraPhoto.url,
                  publicId: extraPhoto.publicId,
                  caption: extraCaption || null,
                },
              ]
            : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal update." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setNewCover(null);
        setExtraPhoto(null);
        setExtraCaption("");
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function deletePhoto(photoId: number) {
    if (!confirm("Hapus foto ini dari album?")) return;
    const res = await fetch(`/api/admin/galleries/photos/${photoId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.message || "Gagal hapus foto." });
    } else {
      setFeedback({ type: "success", text: data.message });
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-slate-200/70 bg-white p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
              Judul Event
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
              Tanggal Event
            </label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
              Lokasi
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
              Deskripsi
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
            />
          </div>
        </div>

        <CloudinaryDropzone
          folder="smecone-music/galleries"
          accept="image/*"
          allowPdf={false}
          label="Ganti Cover Album (Opsional)"
          value={newCover}
          onChange={setNewCover}
        />

        <div className="rounded-2xl border border-brand-200/70 bg-brand-50/30 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-brand-900">
            <Plus className="h-4 w-4" />
            <span>Tambah Foto Dokumentasi Baru ke Album Ini</span>
          </div>
          <CloudinaryDropzone
            folder="smecone-music/galleries"
            accept="image/*"
            allowPdf={false}
            label="Pilih Foto Baru"
            value={extraPhoto}
            onChange={setExtraPhoto}
          />
          {extraPhoto && (
            <input
              type="text"
              value={extraCaption}
              onChange={(e) => setExtraCaption(e.target.value)}
              placeholder="Caption foto (opsional)"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800"
            />
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3 text-xs font-extrabold text-white shadow-md hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Simpan Perubahan Galeri</span>
          </button>
        </div>
      </form>

      {/* Existing Photos Grid */}
      <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-extrabold text-slate-900">
          Foto Tersimpan ({photos.length})
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={photo.imageUrl}
                  alt={photo.caption || gallery.title}
                  fill
                  sizes="25vw"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => deletePhoto(photo.id)}
                className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-xl bg-rose-600/90 text-white shadow-md transition hover:bg-rose-700"
                title="Hapus Foto"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              {photo.caption && (
                <p className="truncate p-2 text-[11px] font-semibold text-slate-700">
                  {photo.caption}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
