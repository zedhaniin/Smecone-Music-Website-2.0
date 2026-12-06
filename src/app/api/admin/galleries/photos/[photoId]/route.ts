import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { galleryPhotos } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ photoId: string }> }
) {
  try {
    await requirePermission("edit_galleries");
    const { photoId } = await context.params;
    const id = Number(photoId);

    const [photo] = await db
      .select()
      .from(galleryPhotos)
      .where(eq(galleryPhotos.id, id))
      .limit(1);

    if (!photo) {
      return NextResponse.json(
        { success: false, message: "Foto dokumentasi tidak ditemukan." },
        { status: 404 }
      );
    }

    await deleteCloudinaryAsset(photo.imagePublicId, "image");
    await db.delete(galleryPhotos).where(eq(galleryPhotos.id, id));

    return NextResponse.json({
      success: true,
      message: "Foto dokumentasi berhasil dihapus.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menghapus foto dokumentasi.");
  }
}
