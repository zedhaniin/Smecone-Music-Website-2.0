"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Plus, Trash2, X } from "lucide-react";
import { InstagramIcon, YoutubeIcon } from "@/components/ui/BrandIcons";
import { KineticText } from "@/components/ui/KineticText";

export interface AdminShowcaseRow {
  id: number;
  title: string;
  description: string | null;
  embedType: "youtube" | "instagram";
  embedUrl: string;
}

export function AdminShowcasesClient({
  rows,
  canCreate,
  canDelete,
}: {
  rows: AdminShowcaseRow[];
  canCreate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [embedType, setEmbedType] = useState<"youtube" | "instagram">("youtube");
  const [embedUrl, setEmbedUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/showcases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          embedType,
          embedUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal simpan." });
      } else {
        setFeedback({ type: "success", text: data.message });
        setModalOpen(false);
        setTitle("");
        setDescription("");
        setEmbedUrl("");
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: AdminShowcaseRow) {
    if (!confirm(`Hapus showcase "${item.title}"?`)) return;
    const res = await fetch(`/api/admin/showcases/${item.id}`, {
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

  const inputCls =
    "w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-semibold text-stage-950 transition-all focus:border-brand-600 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Kelola Showcase & Prestasi" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Tambahkan video YouTube atau postingan Instagram ke etalase prestasi
            Smecone Music.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 self-start rounded-full border-2 border-stage-950 bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Showcase</span>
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

      <div className="overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
        <div className="divide-y-2 divide-slate-100">
          {rows.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 px-3 py-0.5 text-[10px] font-extrabold uppercase ${
                    item.embedType === "youtube"
                      ? "bg-rose-100 text-rose-900"
                      : "bg-pink-100 text-pink-900"
                  }`}
                >
                  {item.embedType === "youtube" ? (
                    <YoutubeIcon className="h-3 w-3" />
                  ) : (
                    <InstagramIcon className="h-3 w-3" />
                  )}
                  {item.embedType}
                </span>
                <h3 className="font-display mt-2 text-base font-extrabold text-stage-950">
                  {item.title}
                </h3>
                <a
                  href={item.embedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                >
                  <span className="max-w-md truncate">{item.embedUrl}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>

              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1.5 self-start rounded-full border-2 border-stage-950 bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-700 transition-all hover:-translate-y-0.5 hover:bg-rose-500 hover:text-white hover:shadow-[3px_3px_0px_#090514] sm:self-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stage-950/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border-2 border-stage-950 bg-white p-6 shadow-[8px_8px_0px_#090514]"
          >
            <div className="mb-5 flex items-center justify-between border-b-2 border-slate-100 pb-4">
              <h3 className="font-display text-lg font-extrabold text-stage-950">
                Tambah Showcase Baru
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
                  Judul Karya / Prestasi *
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
                  Platform *
                </label>
                <select
                  value={embedType}
                  onChange={(e) =>
                    setEmbedType(e.target.value as "youtube" | "instagram")
                  }
                  className={inputCls}
                >
                  <option value="youtube">YouTube</option>
                  <option value="instagram">Instagram</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                  URL Video / Postingan *
                </label>
                <input
                  type="url"
                  required
                  value={embedUrl}
                  onChange={(e) => setEmbedUrl(e.target.value)}
                  placeholder="https://youtu.be/... atau https://www.instagram.com/p/..."
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputCls}
                />
              </div>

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
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
