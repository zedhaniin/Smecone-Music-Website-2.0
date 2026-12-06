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
import { KineticText } from "@/components/ui/KineticText";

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
          className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Struktur Pengurus</span>
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
          <KineticText text={`Kelola Divisi: ${division.name}`} />
        </h1>
      </div>

      <AdminDivisionEditClient division={division} />
    </div>
  );
}
