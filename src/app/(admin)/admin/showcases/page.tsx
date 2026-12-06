import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { showcases } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { AdminShowcasesClient } from "@/components/admin/AdminShowcasesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Showcase Prestasi",
};

export default async function AdminShowcasesPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const rows = await db
    .select()
    .from(showcases)
    .orderBy(desc(showcases.createdAt));

  return (
    <AdminShowcasesClient
      rows={rows}
      canCreate={hasPermission(user.permissions, user.role, "create_showcases")}
      canDelete={hasPermission(user.permissions, user.role, "delete_showcases")}
    />
  );
}
