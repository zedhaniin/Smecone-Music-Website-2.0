import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdminGalleries } from "@/lib/admin-data";
import { hasPermission } from "@/lib/rbac";
import { AdminGalleriesClient } from "@/components/admin/AdminGalleriesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Galeri Foto",
};

function fmtDate(d: Date | string | null): string | null {
  if (!d) return null;
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export default async function AdminGalleriesPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const rows = await getAdminGalleries();

  return (
    <AdminGalleriesClient
      canCreate={hasPermission(user.permissions, user.role, "create_galleries")}
      canEdit={hasPermission(user.permissions, user.role, "edit_galleries")}
      canDelete={hasPermission(user.permissions, user.role, "delete_galleries")}
      rows={rows.map((g) => ({
        id: g.id,
        title: g.title,
        slug: g.slug,
        description: g.description,
        eventDateFormatted: fmtDate(g.eventDate),
        location: g.location,
        imageUrl: g.imageUrl,
        photosCount: Number(g.photosCount ?? 0),
      }))}
    />
  );
}
