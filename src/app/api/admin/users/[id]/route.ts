import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { roles, users } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { getRoleLabel } from "@/lib/rbac";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID user tidak valid." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as {
      action?: "approve" | "reject" | "role";
      role?: string;
    };

    if (body.action === "approve" || body.action === "reject") {
      await requirePermission("approve_users");
      const [target] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!target) {
        return NextResponse.json(
          { success: false, message: "User tidak ditemukan." },
          { status: 404 }
        );
      }

      const nextApproved = body.action === "approve";
      await db
        .update(users)
        .set({ isApproved: nextApproved })
        .where(eq(users.id, userId));

      return NextResponse.json({
        success: true,
        message: nextApproved
          ? `Akun ${target.name} berhasil disetujui.`
          : `Akun ${target.name} berhasil dinonaktifkan.`,
      });
    }

    if (body.action === "role") {
      const actor = await requirePermission("edit_users");
      const [target] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!target) {
        return NextResponse.json(
          { success: false, message: "User tidak ditemukan." },
          { status: 404 }
        );
      }

      if (
        ["ketua", "wakil"].includes(target.role) &&
        !actor.isSuperAdmin
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Hanya Super Admin yang dapat mengubah role Ketua atau Wakil.",
          },
          { status: 403 }
        );
      }

      const validRoleRows = await db.select({ slug: roles.slug }).from(roles);
      const validSlugs = new Set([...validRoleRows.map((r) => r.slug), "admin"]);

      if (!body.role || !validSlugs.has(body.role)) {
        return NextResponse.json(
          { success: false, message: "Role tujuan tidak valid." },
          { status: 422 }
        );
      }

      await db
        .update(users)
        .set({ role: body.role })
        .where(eq(users.id, userId));

      return NextResponse.json({
        success: true,
        message: `Role ${target.name} berhasil diubah menjadi ${getRoleLabel(
          body.role
        )}.`,
      });
    }

    return NextResponse.json(
      { success: false, message: "Aksi tidak valid." },
      { status: 422 }
    );
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui data user.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission("delete_users");
    const { id } = await context.params;
    const userId = Number(id);

    if (userId === actor.id) {
      return NextResponse.json(
        { success: false, message: "Anda tidak dapat menghapus akun Anda sendiri." },
        { status: 422 }
      );
    }

    const [target] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!target) {
      return NextResponse.json(
        { success: false, message: "User tidak ditemukan." },
        { status: 404 }
      );
    }

    if (["ketua", "wakil"].includes(target.role) && !actor.isSuperAdmin) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Hanya Ketua atau Wakil (Super Admin) yang dapat menghapus akun pengurus inti.",
        },
        { status: 403 }
      );
    }

    await db.delete(users).where(eq(users.id, userId));

    return NextResponse.json({
      success: true,
      message: `Akun ${target.name} berhasil dihapus.`,
    });
  } catch (error) {
    return handleApiError(error, "Gagal menghapus akun user.");
  }
}
