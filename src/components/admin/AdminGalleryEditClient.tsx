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

  const inputCls =
    "w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none";

  return (
    <div className="space-y-8">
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

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
              Judul Event
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
            />
          </div>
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
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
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
        </div>

        <CloudinaryDropzone
          folder="smecone-music/galleries"
          accept="image/*"
          allowPdf={false}
          label="Ganti Cover Album (Opsional)"
          value={newCover}
          onChange={setNewCover}
        />

        <div className="space-y-3 rounded-2xl border-2 border-stage-950 bg-brand-50 p-4">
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
              className={inputCls}
            />
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-6 py-3 text-xs font-extrabold text-white transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] disabled:opacity-60"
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
      <div className="rounded-3xl border-2 border-stage-950 bg-white p-6">
        <h3 className="font-display mb-4 text-base font-extrabold text-stage-950">
          Foto Tersimpan ({photos.length})
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl border-2 border-stage-950 bg-slate-100 transition-all hover:-translate-y-1 hover:shadow-[4px_4px_0px_#6d28d9]"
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
                className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-stage-950 bg-rose-500 text-white transition hover:bg-rose-600"
                title="Hapus Foto"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              {photo.caption && (
                <p className="truncate border-t-2 border-stage-950 bg-white p-2 text-[11px] font-bold text-stage-950">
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
