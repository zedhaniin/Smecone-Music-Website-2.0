"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import {
  CloudinaryDropzone,
  UploadedAsset,
} from "@/components/dashboard/CloudinaryDropzone";

export function AdminDivisionEditClient({
  division,
}: {
  division: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    coverImageUrl: string | null;
    coverImagePublicId: string | null;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(division.name);
  const [description, setDescription] = useState(division.description ?? "");
  const [cover, setCover] = useState<UploadedAsset | null>(null);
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
      const res = await fetch(`/api/admin/divisions/${division.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || null,
          coverImageUrl: cover?.url ?? division.coverImageUrl,
          coverImagePublicId: cover?.publicId ?? division.coverImagePublicId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal update." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setCover(null);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="max-w-3xl space-y-5 rounded-3xl border border-slate-200/70 bg-white p-6 sm:p-8 shadow-sm"
    >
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

      {division.coverImageUrl && (
        <div className="relative aspect-[16/7] w-full overflow-hidden rounded-2xl bg-slate-100">
          <Image
            src={division.coverImageUrl}
            alt={division.name}
            fill
            className="object-cover"
          />
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
          Nama Divisi *
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
          Deskripsi Divisi
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
        />
      </div>

      <CloudinaryDropzone
        folder="smecone-music/divisions"
        accept="image/*"
        allowPdf={false}
        label="Ganti Foto Cover Divisi (Opsional)"
        value={cover}
        onChange={setCover}
      />

      <div className="flex justify-end border-t border-slate-100 pt-4">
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
          <span>Simpan Informasi Divisi</span>
        </button>
      </div>
    </form>
  );
}
