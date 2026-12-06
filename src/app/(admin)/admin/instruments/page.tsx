import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { instruments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { AdminInstrumentsClient } from "@/components/admin/AdminInstrumentsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inventaris Alat Musik",
};

export default async function AdminInstrumentsPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const rows = await db
    .select()
    .from(instruments)
    .orderBy(desc(instruments.createdAt));

  return (
    <AdminInstrumentsClient
      rows={rows}
      canCreate={hasPermission(user.permissions, user.role, "create_instruments")}
      canEdit={hasPermission(user.permissions, user.role, "edit_instruments")}
      canDelete={hasPermission(user.permissions, user.role, "delete_instruments")}
    />
  );
}
