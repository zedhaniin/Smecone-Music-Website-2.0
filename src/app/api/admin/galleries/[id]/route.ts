import { NextResponse } from "next/server";
import { eq, max } from "drizzle-orm";
import { db } from "@/db";
import { galleries, galleryPhotos } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { adminGallerySchema } from "@/lib/validators";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("edit_galleries");
    const { id } = await context.params;
    const galleryId = Number(id);

    const [existing] = await db
      .select()
      .from(galleries)
      .where(eq(galleries.id, galleryId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Album galeri tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = adminGallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data galeri tidak valid.",
        },
        { status: 422 }
      );
    }

    const nextCoverUrl = parsed.data.imageUrl ?? existing.imageUrl;
    const nextCoverPublicId =
      parsed.data.imagePublicId !== undefined
        ? parsed.data.imagePublicId
        : existing.imagePublicId;

    if (
      existing.imagePublicId &&
      nextCoverPublicId &&
      existing.imagePublicId !== nextCoverPublicId
    ) {
      await deleteCloudinaryAsset(existing.imagePublicId, "image");
    }

    await db
      .update(galleries)
      .set({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        eventDate: parsed.data.eventDate
          ? new Date(`${parsed.data.eventDate}T00:00:00.000Z`)
          : null,
        location: parsed.data.location ?? null,
        imageUrl: nextCoverUrl,
        imagePublicId: nextCoverPublicId,
      })
      .where(eq(galleries.id, galleryId));

    if (parsed.data.extraPhotos.length > 0) {
      const [maxRow] = await db
        .select({ maxOrder: max(galleryPhotos.order) })
        .from(galleryPhotos)
        .where(eq(galleryPhotos.galleryId, galleryId));

      let nextOrder = Number(maxRow?.maxOrder ?? 0);
      await db.insert(galleryPhotos).values(
        parsed.data.extraPhotos.map((p) => ({
          galleryId,
          imageUrl: p.url,
          imagePublicId: p.publicId,
          caption: p.caption || null,
          order: ++nextOrder,
        }))
      );
    }

    return NextResponse.json({
      success: true,
      message: "Event galeri berhasil diperbarui.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui album galeri.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("delete_galleries");
    const { id } = await context.params;
    const galleryId = Number(id);

    const [existing] = await db
      .select()
      .from(galleries)
      .where(eq(galleries.id, galleryId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Album galeri tidak ditemukan." },
        { status: 404 }
      );
    }

    const photos = await db
      .select()
      .from(galleryPhotos)
      .where(eq(galleryPhotos.galleryId, galleryId));

    for (const p of photos) {
      await deleteCloudinaryAsset(p.imagePublicId, "image");
    }
    await deleteCloudinaryAsset(existing.imagePublicId, "image");

    await db.delete(galleries).where(eq(galleries.id, galleryId));

    return NextResponse.json({
      success: true,
      message: "Event galeri dan seluruh foto dokumentasi berhasil dihapus.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menghapus album galeri.");
  }
}
