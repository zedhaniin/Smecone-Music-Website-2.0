import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import { divisions } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { AdminDivisionEditClient } from "@/components/admin/AdminDivisionEditClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Divisi",
};

export default async function AdminDivisionEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");
  if (!hasPermission(user.permissions, user.role, "edit_members")) {
    redirect("/admin/members");
  }

  const { slug } = await params;
  const [division] = await db
    .select()
    .from(divisions)
    .where(eq(divisions.slug, slug))
    .limit(1);

  if (!division) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/members"
          className="mb-2 inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Struktur Pengurus</span>
        </Link>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Kelola Divisi: {division.name}
        </h1>
      </div>

      <AdminDivisionEditClient division={division} />
    </div>
  );
}
