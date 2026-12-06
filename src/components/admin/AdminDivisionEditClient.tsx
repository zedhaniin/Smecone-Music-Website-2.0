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

  const inputCls =
    "w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none";

  return (
    <form
      onSubmit={handleSave}
      className="max-w-3xl space-y-5 rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8"
    >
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

      {division.coverImageUrl && (
        <div className="relative aspect-[16/7] w-full overflow-hidden rounded-2xl border-2 border-stage-950 bg-slate-100">
          <Image
            src={division.coverImageUrl}
            alt={division.name}
            fill
            className="object-cover"
          />
        </div>
      )}

      <div>
        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
          Nama Divisi *
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
          Deskripsi Divisi
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputCls}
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

      <div className="flex justify-end border-t-2 border-slate-100 pt-4">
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
          <span>Simpan Informasi Divisi</span>
        </button>
      </div>
    </form>
  );
}
