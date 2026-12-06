import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getRbacMatrixData } from "@/lib/admin-data";
import { hasPermission } from "@/lib/rbac";
import { RbacMatrixClient } from "@/components/admin/RbacMatrixClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manajemen Role & Hak Akses",
};

export default async function AdminRolesPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  if (!hasPermission(user.permissions, user.role, "manage_roles")) {
    redirect("/admin");
  }

  const params = await searchParams;
  const { roles, permissions, rolePermissions } = await getRbacMatrixData();

  const selectedSlug = params.role || "ketua";
  const selectedRole =
    roles.find((r) => r.slug === selectedSlug) ?? roles[0];

  if (!selectedRole) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm font-semibold text-slate-500">
        Data role belum tersedia. Jalankan seeding database terlebih dahulu.
      </div>
    );
  }

  const assignedIds = ["ketua", "wakil", "admin"].includes(selectedRole.slug)
    ? permissions.map((p) => p.id)
    : rolePermissions
        .filter((rp) => rp.roleId === selectedRole.id)
        .map((rp) => rp.permissionId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-slate-900">
            <Shield className="h-6 w-6 text-brand-600" />
            <span>Manajemen Role & Hak Akses Pengurus</span>
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Atur izin fitur untuk setiap role pengurus Smecone Music secara
            fleksibel via tombol atau drag & drop.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-extrabold text-amber-800">
          Akses Khusus: Ketua & Wakil
        </span>
      </div>

      <RbacMatrixClient
        key={selectedRole.slug}
        roles={roles}
        selectedRole={selectedRole}
        allPermissions={permissions}
        initialAssignedIds={assignedIds}
      />
    </div>
  );
}
