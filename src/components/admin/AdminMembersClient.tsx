"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import {
  CloudinaryDropzone,
  UploadedAsset,
} from "@/components/dashboard/CloudinaryDropzone";
import { KineticText } from "@/components/ui/KineticText";

export interface AdminDivisionRow {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  coverImageUrl: string | null;
  membersCount: number;
}

export interface AdminMemberRow {
  id: number;
  divisionId: number | null;
  divisionName: string | null;
  name: string;
  position: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  order: number;
}

export function AdminMembersClient({
  divisions,
  members,
  canCreate,
  canEdit,
  canDelete,
}: {
  divisions: AdminDivisionRow[];
  members: AdminMemberRow[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMemberRow | null>(null);
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [divisionId, setDivisionId] = useState<string>("");
  const [order, setOrder] = useState(0);
  const [photo, setPhoto] = useState<UploadedAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function openCreate() {
    setEditing(null);
    setName("");
    setPosition("");
    setDivisionId(divisions[0] ? String(divisions[0].id) : "");
    setOrder(0);
    setPhoto(null);
    setModalOpen(true);
  }

  function openEdit(m: AdminMemberRow) {
    setEditing(m);
    setName(m.name);
    setPosition(m.position);
    setDivisionId(m.divisionId ? String(m.divisionId) : "");
    setOrder(m.order);
    setPhoto(
      m.imageUrl
        ? {
            url: m.imageUrl,
            publicId: m.imagePublicId ?? "",
            format: "image",
            originalName: m.name,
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
        ? `/api/admin/members/${editing.id}`
        : "/api/admin/members";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          position,
          divisionId: divisionId ? Number(divisionId) : null,
          order: Number(order),
          imageUrl: photo?.url || null,
          imagePublicId: photo?.publicId || null,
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

  async function handleDelete(m: AdminMemberRow) {
    if (!confirm(`Hapus "${m.name}" dari struktur pengurus?`)) return;
    const res = await fetch(`/api/admin/members/${m.id}`, {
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
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Struktur Pengurus & Divisi" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Kelola 8 divisi kepengurusan dan foto profil personalia Smecone
            Music.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 self-start rounded-full border-2 border-stage-950 bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Anggota Pengurus</span>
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

      {/* Divisions Grid */}
      <div>
        <h2 className="mb-3 font-mono text-xs font-extrabold uppercase tracking-wider text-stage-950">
          Daftar Divisi ({divisions.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {divisions.map((div) => (
            <div
              key={div.id}
              className="flex flex-col justify-between rounded-3xl border-2 border-stage-950 bg-white p-4 transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#6d28d9]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-stage-950 bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-800">
                    {div.membersCount} Anggota
                  </span>
                </div>
                <h3 className="font-display mt-2.5 text-base font-extrabold text-stage-950">
                  {div.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] font-medium text-slate-600">
                  {div.description}
                </p>
              </div>
              {canEdit && (
                <Link
                  href={`/admin/divisions/${div.slug}`}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-3 py-2 text-xs font-extrabold text-stage-950 transition-all hover:bg-brand-600 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Kelola Divisi</span>
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Members Grid */}
      <div>
        <h2 className="mb-3 font-mono text-xs font-extrabold uppercase tracking-wider text-stage-950">
          Semua Personalia ({members.length})
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[4px_4px_0px_#6d28d9]"
            >
              <div>
                <div className="relative aspect-[3/4] w-full border-b-2 border-stage-950 bg-brand-50">
                  {m.imageUrl ? (
                    <Image
                      src={m.imageUrl}
                      alt={m.name}
                      fill
                      sizes="20vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-brand-400">
                      <Users className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-xs font-extrabold text-stage-950">
                    {m.name}
                  </p>
                  <p className="truncate text-[11px] font-bold text-brand-700">
                    {m.position}
                  </p>
                  <p className="truncate text-[10px] font-semibold text-slate-500">
                    {m.divisionName || "Tanpa Divisi"}
                  </p>
                </div>
              </div>

              {(canEdit || canDelete) && (
                <div className="flex items-center justify-end gap-1.5 border-t-2 border-slate-100 p-2.5">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded-xl border border-stage-950 bg-white p-1.5 text-stage-950 transition hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      className="rounded-xl border border-stage-950 bg-rose-50 p-1.5 text-rose-700 transition hover:bg-rose-500 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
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
                {editing ? "Edit Anggota Pengurus" : "Tambah Anggota Pengurus"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border-2 border-stage-950 bg-white p-1.5 text-stage-950 hover:bg-brand-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                    Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Contoh: Koordinator PDD"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                    Divisi
                  </label>
                  <select
                    value={divisionId}
                    onChange={(e) => setDivisionId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">-- Tanpa Divisi --</option>
                    {divisions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-stage-950">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className={inputCls}
                />
              </div>

              <CloudinaryDropzone
                folder="smecone-music/members"
                accept="image/*"
                allowPdf={false}
                label="Foto Portrait Anggota (Opsional)"
                value={photo}
                onChange={setPhoto}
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
