"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Music, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  CloudinaryDropzone,
  UploadedAsset,
} from "@/components/dashboard/CloudinaryDropzone";

export interface AdminInstrumentRow {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imagePublicId: string | null;
  quantity: number;
  isAvailable: boolean;
}

export function AdminInstrumentsClient({
  rows,
  canCreate,
  canEdit,
  canDelete,
}: {
  rows: AdminInstrumentRow[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminInstrumentRow | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isAvailable, setIsAvailable] = useState(true);
  const [image, setImage] = useState<UploadedAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function openCreate() {
    setEditing(null);
    setName("");
    setDescription("");
    setQuantity(1);
    setIsAvailable(true);
    setImage(null);
    setModalOpen(true);
  }

  function openEdit(item: AdminInstrumentRow) {
    setEditing(item);
    setName(item.name);
    setDescription(item.description ?? "");
    setQuantity(item.quantity);
    setIsAvailable(item.isAvailable);
    setImage(
      item.imageUrl
        ? {
            url: item.imageUrl,
            publicId: item.imagePublicId ?? "",
            format: "image",
            originalName: item.name,
          }
        : null
    );
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const endpoint = editing
        ? `/api/admin/instruments/${editing.id}`
        : "/api/admin/instruments";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || null,
          quantity: Number(quantity),
          isAvailable,
          imageUrl: image?.url || null,
          imagePublicId: image?.publicId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal simpan." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setModalOpen(false);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: AdminInstrumentRow) {
    if (!confirm(`Hapus alat musik "${item.name}"?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/instruments/${item.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.message || "Gagal hapus." });
    } else {
      setFeedback({ type: "success", text: data.message });
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Master Inventaris Alat Musik
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Kelola daftar instrumen inventaris sekolah, stok unit, dan foto di
            Cloudinary.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-brand-600/25 hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Alat Musik</span>
          </button>
        )}
      </div>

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

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
          >
            <div>
              <div className="relative aspect-[4/3] w-full bg-slate-100">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-brand-300">
                    <Music className="h-12 w-12" />
                  </div>
                )}
                <span
                  className={`absolute top-3 right-3 rounded-full px-3 py-1 text-[10px] font-extrabold ${
                    item.isAvailable
                      ? "bg-emerald-950/80 text-emerald-300"
                      : "bg-rose-950/80 text-rose-300"
                  }`}
                >
                  {item.isAvailable ? `Tersedia • ${item.quantity} unit` : "Nonaktif"}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  {item.name}
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-xs text-slate-500">
                  {item.description || "Tidak ada deskripsi kondisi."}
                </p>
              </div>
            </div>

            {(canEdit || canDelete) && (
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                {editing ? "Edit Alat Musik" : "Tambah Alat Musik Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
                  Nama Alat Musik *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
                  Deskripsi / Kondisi Fisik
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
                    Jumlah Unit *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAvailable}
                      onChange={(e) => setIsAvailable(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                    <span className="text-xs font-bold text-slate-700">
                      Tersedia untuk dipinjam
                    </span>
                  </label>
                </div>
              </div>

              <CloudinaryDropzone
                folder="smecone-music/instruments"
                accept="image/*"
                allowPdf={false}
                label="Foto Alat Musik (Opsional)"
                value={image}
                onChange={setImage}
              />

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan Alat</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
