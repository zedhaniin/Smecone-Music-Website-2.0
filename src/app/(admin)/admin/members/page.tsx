import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdminMembersAndDivisions } from "@/lib/admin-data";
import { hasPermission } from "@/lib/rbac";
import { AdminMembersClient } from "@/components/admin/AdminMembersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Struktur Pengurus",
};

export default async function AdminMembersPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const { divisions, members } = await getAdminMembersAndDivisions();

  return (
    <AdminMembersClient
      canCreate={hasPermission(user.permissions, user.role, "create_members")}
      canEdit={hasPermission(user.permissions, user.role, "edit_members")}
      canDelete={hasPermission(user.permissions, user.role, "delete_members")}
      divisions={divisions.map((d) => ({
        ...d,
        membersCount: Number(d.membersCount ?? 0),
      }))}
      members={members}
    />
  );
}
