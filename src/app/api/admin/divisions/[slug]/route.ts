import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { divisions } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { adminDivisionSchema } from "@/lib/validators";

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await requirePermission("edit_members");
    const { slug } = await context.params;

    const [existing] = await db
      .select()
      .from(divisions)
      .where(eq(divisions.slug, slug))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Divisi tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = adminDivisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data divisi tidak valid.",
        },
        { status: 422 }
      );
    }

    const nextCoverUrl = parsed.data.coverImageUrl ?? existing.coverImageUrl;
    const nextPublicId =
      parsed.data.coverImagePublicId ?? existing.coverImagePublicId;

    if (
      existing.coverImagePublicId &&
      nextPublicId &&
      existing.coverImagePublicId !== nextPublicId
    ) {
      await deleteCloudinaryAsset(existing.coverImagePublicId, "image");
    }

    await db
      .update(divisions)
      .set({
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        coverImageUrl: nextCoverUrl,
        coverImagePublicId: nextPublicId,
      })
      .where(eq(divisions.id, existing.id));

    return NextResponse.json({
      success: true,
      message: "Informasi dan foto cover divisi berhasil diperbarui.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui divisi.");
  }
}
