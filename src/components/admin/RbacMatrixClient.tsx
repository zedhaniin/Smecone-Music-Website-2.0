"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  Check,
  Crown,
  GripVertical,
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

function AvailablePermChip({
  perm,
  assigned,
  onAdd,
}: {
  perm: PermData;
  assigned: boolean;
  onAdd: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `avail-${perm.id}`,
    data: { permId: perm.id, direction: "add", perm },
    disabled: assigned,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex max-w-full items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
        assigned
          ? "pointer-events-none border-slate-300 bg-slate-100 text-slate-400 opacity-45"
          : isDragging
          ? "border-dashed border-brand-600 bg-brand-50 opacity-40"
          : "border-stage-950 bg-white text-stage-950 hover:border-brand-600"
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        className={`flex min-w-0 items-center gap-1.5 select-none touch-none ${
          assigned ? "" : "cursor-grab active:cursor-grabbing"
        }`}
      >
        {!assigned && (
          <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        )}
        <span className="shrink-0 font-mono text-[11px] font-bold text-brand-700">
          {perm.name}
        </span>
        <span className="shrink-0 text-slate-300">|</span>
        <span className="truncate text-[11px] font-semibold text-stage-950">
          {perm.label}
        </span>
      </div>
      {!assigned && (
        <button
          type="button"
          onClick={onAdd}
          title="Tambah Izin"
          className="ml-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-stage-950 bg-brand-50 text-brand-700 transition-colors hover:bg-brand-600 hover:text-white"
        >
          <Plus className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

function AssignedPermChip({
  perm,
  onRemove,
}: {
  perm: PermData;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `assigned-${perm.id}`,
    data: { permId: perm.id, direction: "remove", perm },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex max-w-full items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
        isDragging
          ? "border-dashed border-rose-500 bg-rose-50 opacity-40"
          : "border-stage-950 bg-white text-stage-950 hover:border-brand-600"
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        className="flex min-w-0 cursor-grab items-center gap-1.5 select-none touch-none active:cursor-grabbing"
      >
        <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="shrink-0 font-mono text-[11px] font-bold text-brand-700">
          {perm.name}
        </span>
        <span className="shrink-0 text-slate-300">|</span>
        <span className="truncate text-[11px] font-semibold text-stage-950">
          {perm.label}
        </span>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Cabut ${perm.name}`}
        className="ml-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-stage-950 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-500 hover:text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

function AvailableDropzone({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: "available-dropzone" });

  return (
    <div
      ref={setNodeRef}
      className={`max-h-[540px] flex-1 space-y-4 overflow-y-auto rounded-2xl border-2 p-2 transition-colors ${
        isOver
          ? "border-dashed border-rose-500 bg-rose-50/60"
          : "border-transparent"
      }`}
    >
      {children}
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
      className={`min-h-[360px] max-h-[540px] flex-1 overflow-y-auto rounded-2xl border-2 border-dashed p-4 transition-colors ${
        isOver
          ? "border-brand-600 bg-brand-50 shadow-[inset_0_0_0_2px_#6d28d9]"
          : "border-stage-950 bg-slate-50"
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
  const [activeDragPerm, setActiveDragPerm] = useState<{
    perm: PermData;
    direction: "add" | "remove";
  } | null>(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 160,
        tolerance: 6,
      },
    })
  );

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

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current as
      | { perm?: PermData; direction?: "add" | "remove" }
      | undefined;
    if (data?.perm && data.direction) {
      setActiveDragPerm({ perm: data.perm, direction: data.direction });
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDragPerm(null);
    const overId = event.over?.id;
    const data = event.active.data.current as
      | { permId?: number; direction?: "add" | "remove" }
      | undefined;
    if (!data?.permId) return;

    if (overId === "assigned-dropzone" && data.direction === "add") {
      addPerm(data.permId);
    } else if (overId === "available-dropzone" && data.direction === "remove") {
      removePerm(data.permId);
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
          className={`rounded-2xl border-2 border-stage-950 px-4 py-3 text-xs font-bold ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900"
              : "bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Role Selector Tabs */}
      <div className="rounded-3xl border-2 border-stage-950 bg-white p-4">
        <p className="px-2 pb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Pilih Role Pengurus yang Ingin Dikelola:
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {roles.map((r) => {
            const isSelected = r.slug === selectedRole.slug;
            const rSuper = ["ketua", "wakil", "admin"].includes(r.slug);
            return (
              <Link
                key={r.slug}
                href={`/admin/roles?role=${r.slug}`}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-2 border-stage-950 px-4 py-2 text-xs font-extrabold transition-all ${
                  isSelected
                    ? "bg-brand-600 text-white shadow-[3px_3px_0px_#090514]"
                    : "bg-white text-stage-950 hover:bg-brand-50"
                }`}
              >
                {rSuper && (
                  <Crown
                    className={`h-3.5 w-3.5 ${
                      isSelected ? "text-amber-300" : "text-amber-500"
                    }`}
                  />
                )}
                <span>{r.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    isSelected
                      ? "bg-white/25 text-white"
                      : "bg-slate-100 text-slate-600"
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
        <div className="rounded-3xl border-2 border-stage-950 bg-amber-50 p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-stage-950 bg-amber-400 text-stage-950">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-stage-950">
                Role {selectedRole.name} adalah Super Admin (Pengurus Inti)
              </h3>
              <p className="mt-1 max-w-2xl text-xs font-medium leading-relaxed text-amber-950">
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
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-3 py-1.5 text-[11px] font-extrabold text-stage-950"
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
        <DndContext
          id="rbac-dnd-context"
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveDragPerm(null)}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Box 1: Available Permissions */}
            <div className="flex flex-col rounded-3xl border-2 border-stage-950 bg-white p-5">
              <div className="mb-4 flex items-center justify-between border-b-2 border-slate-100 pb-3">
                <div>
                  <h3 className="font-display flex items-center gap-2 text-sm font-extrabold text-stage-950">
                    <span>Katalog Hak Akses Tersedia</span>
                    <span className="rounded-full border border-stage-950 bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-stage-950">
                      {allPermissions.length - assignedIds.length}
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    Klik tombol <strong>[+]</strong> atau <strong>drag</strong> ke
                    kotak kanan untuk mengaktifkan akses.
                  </p>
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari izin akses (misal: create_instruments, view_...)"
                  className="w-full rounded-2xl border-2 border-stage-950 bg-white py-2 pl-10 pr-4 text-xs font-semibold text-stage-950 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none"
                />
              </div>

              <AvailableDropzone>
                {groupedPermissions.map(([groupName, groupPerms]) => (
                  <div
                    key={groupName}
                    className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3.5"
                  >
                    <h4 className="mb-2.5 flex items-center justify-between font-mono text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      <span>{groupName}</span>
                      <span>{groupPerms.length} Izin</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {groupPerms.map((perm) => (
                        <AvailablePermChip
                          key={perm.id}
                          perm={perm}
                          assigned={assignedSet.has(perm.id)}
                          onAdd={() => addPerm(perm.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </AvailableDropzone>
            </div>

            {/* Box 2: Assigned Permissions Dropzone */}
            <div className="flex flex-col rounded-3xl border-2 border-stage-950 bg-white p-5">
              <div className="mb-4 flex items-center justify-between border-b-2 border-slate-100 pb-3">
                <div>
                  <h3 className="font-display flex items-center gap-2 text-sm font-extrabold text-stage-950">
                    <span>Hak Akses Aktif Role {selectedRole.name}</span>
                    <span className="rounded-full border border-stage-950 bg-brand-100 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-900">
                      {assignedPerms.length}
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    Klik <strong>[×]</strong> atau drag balik ke kiri untuk mencabut izin.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={applyViewOnlyPreset}
                  className="rounded-full border-2 border-stage-950 bg-white px-3 py-1.5 text-[11px] font-extrabold text-stage-950 transition hover:bg-brand-50"
                >
                  Set View-Only
                </button>
              </div>

              <AssignedDropzone>
                {assignedPerms.length === 0 ? (
                  <div className="flex h-full min-h-[260px] items-center justify-center text-center text-xs font-bold text-slate-500">
                    Belum ada izin aktif. Seret izin dari kiri ke sini atau klik
                    [+].
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {assignedPerms.map((perm) => (
                      <AssignedPermChip
                        key={perm.id}
                        perm={perm}
                        onRemove={() => removePerm(perm.id)}
                      />
                    ))}
                  </div>
                )}
              </AssignedDropzone>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={resetDefault}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-stage-950 bg-white px-4 py-2.5 text-xs font-extrabold text-stage-950 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Default</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={saveMatrix}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-6 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] disabled:opacity-60"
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

          <DragOverlay dropAnimation={null}>
            {activeDragPerm ? (
              <div
                className={`inline-flex cursor-grabbing items-center gap-2 rounded-xl border-2 border-stage-950 px-3.5 py-2 text-xs font-extrabold shadow-[5px_5px_0px_#090514] ${
                  activeDragPerm.direction === "add"
                    ? "bg-brand-600 text-white"
                    : "bg-rose-500 text-white"
                }`}
              >
                <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-85" />
                <span className="font-mono text-[11px]">
                  {activeDragPerm.perm.name}
                </span>
                <span className="opacity-50">|</span>
                <span className="text-[11px]">{activeDragPerm.perm.label}</span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
