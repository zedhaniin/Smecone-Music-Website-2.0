import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getRbacMatrixData } from "@/lib/admin-data";
import { hasPermission } from "@/lib/rbac";
import { RbacMatrixClient } from "@/components/admin/RbacMatrixClient";
import { KineticText } from "@/components/ui/KineticText";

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
      <div className="rounded-3xl border-2 border-stage-950 bg-white p-10 text-center text-sm font-bold text-slate-600">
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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Manajemen Role & Hak Akses" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Atur izin fitur untuk setiap role pengurus Smecone Music secara
            fleksibel via tombol atau drag & drop.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border-2 border-stage-950 bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold text-amber-950">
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
