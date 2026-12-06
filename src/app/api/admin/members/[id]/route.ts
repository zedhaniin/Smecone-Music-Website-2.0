import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { memberStructures } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { adminMemberSchema } from "@/lib/validators";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("edit_members");
    const { id } = await context.params;
    const memberId = Number(id);

    const [existing] = await db
      .select()
      .from(memberStructures)
      .where(eq(memberStructures.id, memberId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Anggota pengurus tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = adminMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data pengurus tidak valid.",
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
      .update(memberStructures)
      .set({
        name: parsed.data.name,
        position: parsed.data.position,
        divisionId: parsed.data.divisionId ?? existing.divisionId,
        order: parsed.data.order,
        imageUrl: nextImageUrl,
        imagePublicId: nextPublicId,
      })
      .where(eq(memberStructures.id, memberId));

    return NextResponse.json({
      success: true,
      message: "Data anggota pengurus berhasil diperbarui.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui anggota pengurus.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("delete_members");
    const { id } = await context.params;
    const memberId = Number(id);

    const [existing] = await db
      .select()
      .from(memberStructures)
      .where(eq(memberStructures.id, memberId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Anggota pengurus tidak ditemukan." },
        { status: 404 }
      );
    }

    await deleteCloudinaryAsset(existing.imagePublicId, "image");
    await db.delete(memberStructures).where(eq(memberStructures.id, memberId));

    return NextResponse.json({
      success: true,
      message: "Anggota struktur berhasil dihapus.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menghapus anggota pengurus.");
  }
}
