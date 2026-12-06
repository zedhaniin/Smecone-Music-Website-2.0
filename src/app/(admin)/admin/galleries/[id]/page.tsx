import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getAdminGalleryById } from "@/lib/admin-data";
import { hasPermission } from "@/lib/rbac";
import { AdminGalleryEditClient } from "@/components/admin/AdminGalleryEditClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Album Galeri",
};

export default async function AdminGalleryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");
  if (!hasPermission(user.permissions, user.role, "edit_galleries")) {
    redirect("/admin/galleries");
  }

  const { id } = await params;
  const galleryId = Number(id);
  const data = await getAdminGalleryById(galleryId);
  if (!data) notFound();

  const { gallery, photos } = data;
  const eventDateStr = gallery.eventDate
    ? new Date(gallery.eventDate).toISOString().slice(0, 10)
    : "";

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/galleries"
          className="mb-2 inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Galeri Foto</span>
        </Link>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Edit Event: {gallery.title}
        </h1>
      </div>

      <AdminGalleryEditClient
        gallery={{
          id: gallery.id,
          title: gallery.title,
          description: gallery.description,
          eventDateStr,
          location: gallery.location,
          imageUrl: gallery.imageUrl,
          imagePublicId: gallery.imagePublicId,
        }}
        photos={photos.map((p) => ({
          id: p.id,
          imageUrl: p.imageUrl,
          caption: p.caption,
        }))}
      />
    </div>
  );
}
