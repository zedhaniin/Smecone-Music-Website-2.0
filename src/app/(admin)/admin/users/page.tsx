import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdminUsersWithCounts } from "@/lib/admin-data";
import { getRoleLabel, hasPermission } from "@/lib/rbac";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manajemen Akun Pengguna",
};

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const { users, roles } = await getAdminUsersWithCounts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Manajemen Akun Pengguna & Verifikasi Siswa
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Verifikasi identitas anggota SMKN 1 Purwokerto, atur role pengurus,
          atau hubungi langsung via WhatsApp.
        </p>
      </div>

      <AdminUsersClient
        currentUserId={user.id}
        canApprove={hasPermission(user.permissions, user.role, "approve_users")}
        canEdit={hasPermission(user.permissions, user.role, "edit_users")}
        canDelete={hasPermission(user.permissions, user.role, "delete_users")}
        roles={roles.map((r) => ({
          slug: r.slug,
          name: r.name,
          group: r.group,
        }))}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          className: u.className,
          instrumentDivision: u.instrumentDivision,
          managementDivision: u.managementDivision,
          role: u.role,
          roleLabel: getRoleLabel(u.role),
          isApproved: u.isApproved,
          emailVerified: Boolean(u.emailVerifiedAt),
          borrowingsCount: u.borrowingsCount,
          bookingsCount: u.bookingsCount,
        }))}
      />
    </div>
  );
}
