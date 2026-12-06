import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { showcases } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("delete_showcases");
    const { id } = await context.params;
    const showcaseId = Number(id);

    await db.delete(showcases).where(eq(showcases.id, showcaseId));

    return NextResponse.json({
      success: true,
      message: "Showcase berhasil dihapus.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menghapus showcase.");
  }
}
