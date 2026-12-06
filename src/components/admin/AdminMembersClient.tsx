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

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Struktur Pengurus & Divisi
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Kelola 8 divisi kepengurusan dan foto profil personalia Smecone
            Music.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Anggota Pengurus</span>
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

      {/* Divisions Grid */}
      <div>
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Daftar Divisi ({divisions.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {divisions.map((div) => (
            <div
              key={div.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-700">
                    {div.membersCount} Anggota
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">
                  {div.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                  {div.description}
                </p>
              </div>
              {canEdit && (
                <Link
                  href={`/admin/divisions/${div.slug}`}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-brand-950 hover:text-white transition"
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
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Semua Personalia ({members.length})
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
            >
              <div>
                <div className="relative aspect-[3/4] w-full bg-brand-100">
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
                  <p className="truncate text-xs font-extrabold text-slate-900">
                    {m.name}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-brand-600">
                    {m.position}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {m.divisionName || "Tanpa Divisi"}
                  </p>
                </div>
              </div>

              {(canEdit || canDelete) && (
                <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 p-2.5">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                {editing ? "Edit Anggota Pengurus" : "Tambah Anggota Pengurus"}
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
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
                    Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Contoh: Koordinator PDD"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
                    Divisi
                  </label>
                  <select
                    value={divisionId}
                    onChange={(e) => setDivisionId(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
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
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-700">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800"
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
