import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { instruments } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { adminInstrumentSchema } from "@/lib/validators";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("edit_instruments");
    const { id } = await context.params;
    const instrumentId = Number(id);

    const [existing] = await db
      .select()
      .from(instruments)
      .where(eq(instruments.id, instrumentId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Alat musik tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = adminInstrumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data alat musik tidak valid.",
        },
        { status: 422 }
      );
    }

    const nextImageUrl = parsed.data.imageUrl ?? existing.imageUrl;
    const nextPublicId = parsed.data.imagePublicId ?? existing.imagePublicId;

    if (
      existing.imagePublicId &&
      nextPublicId &&
      existing.imagePublicId !== nextPublicId
    ) {
      await deleteCloudinaryAsset(existing.imagePublicId, "image");
    }

    await db
      .update(instruments)
      .set({
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        quantity: parsed.data.quantity,
        isAvailable: parsed.data.isAvailable,
        imageUrl: nextImageUrl,
        imagePublicId: nextPublicId,
      })
      .where(eq(instruments.id, instrumentId));

    return NextResponse.json({
      success: true,
      message: "Alat musik berhasil diperbarui.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui alat musik.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("delete_instruments");
    const { id } = await context.params;
    const instrumentId = Number(id);

    const [existing] = await db
      .select()
      .from(instruments)
      .where(eq(instruments.id, instrumentId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Alat musik tidak ditemukan." },
        { status: 404 }
      );
    }

    await deleteCloudinaryAsset(existing.imagePublicId, "image");
    await db.delete(instruments).where(eq(instruments.id, instrumentId));

    return NextResponse.json({
      success: true,
      message: "Alat musik berhasil dihapus.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menghapus alat musik.");
  }
}
