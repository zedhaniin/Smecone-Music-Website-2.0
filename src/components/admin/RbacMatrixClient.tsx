"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import {
  Check,
  Crown,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shield,
  X,
} from "lucide-react";

export interface RoleData {
  id: number;
  name: string;
  slug: string;
  group: string;
  description: string | null;
}

export interface PermData {
  id: number;
  name: string;
  label: string;
  group: string;
}

function DraggablePermChip({
  perm,
  assigned,
  onAdd,
}: {
  perm: PermData;
  assigned: boolean;
  onAdd: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `avail-${perm.id}`,
      data: { permId: perm.id },
      disabled: assigned,
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
        assigned
          ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400 opacity-45"
          : isDragging
          ? "border-brand-500 bg-brand-50 shadow-xl"
          : "border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:border-brand-400"
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        className="flex items-center gap-1.5 cursor-grab active:cursor-grabbing"
      >
        <span className="font-mono text-[11px] text-brand-600">{perm.name}</span>
        <span className="text-slate-300">|</span>
        <span className="text-[11px] text-slate-600">{perm.label}</span>
      </div>
      {!assigned && (
        <button
          type="button"
          onClick={onAdd}
          title="Tambah Izin"
          className="ml-1 flex h-5 w-5 items-center justify-center rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white"
        >
          <Plus className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

function AssignedDropzone({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: "assigned-dropzone" });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[360px] max-h-[540px] flex-1 overflow-y-auto rounded-2xl border-2 border-dashed p-4 transition ${
        isOver
          ? "border-brand-500 bg-brand-50/70"
          : "border-slate-200 bg-slate-50/50"
      }`}
    >
      {children}
    </div>
  );
}

export function RbacMatrixClient({
  roles,
  selectedRole,
  allPermissions,
  initialAssignedIds,
}: {
  roles: RoleData[];
  selectedRole: RoleData;
  allPermissions: PermData[];
  initialAssignedIds: number[];
}) {
  const router = useRouter();
  const [assignedIds, setAssignedIds] = useState<number[]>(initialAssignedIds);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isSuperAdmin = ["ketua", "wakil", "admin"].includes(selectedRole.slug);

  const groupedPermissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map<string, PermData[]>();
    for (const p of allPermissions) {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.label.toLowerCase().includes(q) &&
        !p.group.toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = map.get(p.group) ?? [];
      list.push(p);
      map.set(p.group, list);
    }
    return Array.from(map.entries());
  }, [allPermissions, search]);

  const assignedSet = new Set(assignedIds);
  const assignedPerms = allPermissions.filter((p) => assignedSet.has(p.id));

  function addPerm(id: number) {
    setAssignedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function removePerm(id: number) {
    setAssignedIds((prev) => prev.filter((item) => item !== id));
  }

  function applyViewOnlyPreset() {
    const viewIds = allPermissions
      .filter((p) => p.name.startsWith("view_"))
      .map((p) => p.id);
    setAssignedIds(viewIds);
  }

  function handleDragEnd(event: DragEndEvent) {
    if (event.over?.id === "assigned-dropzone") {
      const permId = event.active.data.current?.permId as number | undefined;
      if (permId) addPerm(permId);
    }
  }

  async function saveMatrix() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/roles/${selectedRole.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissionIds: assignedIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal simpan." });
      } else {
        setFeedback({ type: "success", text: data.message });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function resetDefault() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/roles/${selectedRole.slug}/reset`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal reset." });
      } else {
        if (Array.isArray(data.assignedIds)) {
          setAssignedIds(data.assignedIds);
        }
        setFeedback({ type: "success", text: data.message });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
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

      {/* Role Selector Tabs */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-3 shadow-sm">
        <p className="px-3 pt-1 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
          Pilih Role Pengurus yang Ingin Dikelola:
        </p>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {roles.map((r) => {
            const isSelected = r.slug === selectedRole.slug;
            const rSuper = ["ketua", "wakil", "admin"].includes(r.slug);
            return (
              <Link
                key={r.slug}
                href={`/admin/roles?role=${r.slug}`}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
                  isSelected
                    ? "bg-brand-950 text-white shadow-lg shadow-brand-950/20"
                    : "border border-slate-200/70 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {rSuper && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                <span>{r.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 text-slate-500"
                  }`}
                >
                  {r.group}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {isSuperAdmin ? (
        <div className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50 via-white to-amber-50/40 p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-amber-950">
                Role {selectedRole.name} adalah Super Admin (Pengurus Inti)
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-amber-800">
                Role ini secara otomatis memiliki{" "}
                <strong>seluruh hak akses (Full Access)</strong> pada setiap
                modul di Smecone Music, termasuk wewenang mengubah hak akses
                role lain. Hak akses Super Admin bersifat permanen.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {Array.from(new Set(allPermissions.map((p) => p.group))).map(
                  (grp) => (
                    <span
                      key={grp}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-white px-3 py-1.5 text-[11px] font-bold text-amber-900"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{grp} (Full)</span>
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <DndContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Box 1: Available Permissions */}
            <div className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                    <span>Katalog Hak Akses Tersedia</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {allPermissions.length - assignedIds.length}
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Klik tombol <strong>[+]</strong> atau <strong>drag</strong> ke
                    kotak kanan untuk mengaktifkan akses.
                  </p>
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari izin akses (misal: create_instruments, view_...)"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="max-h-[540px] flex-1 space-y-4 overflow-y-auto pr-1">
                {groupedPermissions.map(([groupName, groupPerms]) => (
                  <div
                    key={groupName}
                    className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5"
                  >
                    <h4 className="mb-2.5 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      <span>{groupName}</span>
                      <span>{groupPerms.length} Izin</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {groupPerms.map((perm) => (
                        <DraggablePermChip
                          key={perm.id}
                          perm={perm}
                          assigned={assignedSet.has(perm.id)}
                          onAdd={() => addPerm(perm.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Box 2: Assigned Permissions Dropzone */}
            <div className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                    <span>Hak Akses Aktif Role {selectedRole.name}</span>
                    <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-800">
                      {assignedPerms.length}
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Klik <strong>[×]</strong> untuk mencabut izin dari role ini.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={applyViewOnlyPreset}
                  className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
                >
                  Set View-Only
                </button>
              </div>

              <AssignedDropzone>
                {assignedPerms.length === 0 ? (
                  <div className="flex h-full min-h-[260px] items-center justify-center text-center text-xs font-semibold text-slate-400">
                    Belum ada izin aktif. Seret izin dari kiri ke sini atau klik
                    [+].
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {assignedPerms.map((perm) => (
                      <div
                        key={perm.id}
                        className="flex items-center gap-2 rounded-xl border border-brand-300 bg-white px-3 py-1.5 text-xs font-bold text-brand-950 shadow-2xs"
                      >
                        <span className="font-mono text-[11px] text-brand-600">
                          {perm.name}
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="text-[11px] text-slate-700">
                          {perm.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => removePerm(perm.id)}
                          aria-label={`Cabut ${perm.name}`}
                          className="ml-1 flex h-5 w-5 items-center justify-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </AssignedDropzone>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={resetDefault}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Default</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={saveMatrix}
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-brand-600/25 hover:bg-brand-700 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>
          </div>
        </DndContext>
      )}
    </div>
  );
}
