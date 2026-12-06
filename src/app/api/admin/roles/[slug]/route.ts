import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { rolePermissions, roles } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { isSuperAdminRole } from "@/lib/rbac";

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await requirePermission("manage_roles");
    const { slug } = await context.params;

    const [role] = await db
      .select()
      .from(roles)
      .where(eq(roles.slug, slug))
      .limit(1);

    if (!role) {
      return NextResponse.json(
        { success: false, message: "Role tidak ditemukan." },
        { status: 404 }
      );
    }

    if (isSuperAdminRole(role.slug)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Role Super Admin (Ketua / Wakil) memiliki hak akses penuh permanen.",
        },
        { status: 422 }
      );
    }

    const body = (await request.json()) as { permissionIds?: unknown };
    const rawIds = Array.isArray(body.permissionIds) ? body.permissionIds : [];
    const permissionIds = [
      ...new Set(
        rawIds.map(Number).filter((n) => Number.isInteger(n) && n > 0)
      ),
    ];

    await db.transaction(async (tx) => {
      await tx
        .delete(rolePermissions)
        .where(eq(rolePermissions.roleId, role.id));

      if (permissionIds.length > 0) {
        await tx.insert(rolePermissions).values(
          permissionIds.map((permissionId) => ({
            roleId: role.id,
            permissionId,
          }))
        );
      }
    });

    return NextResponse.json({
      success: true,
      assignedCount: permissionIds.length,
      message: `Hak akses role ${role.name} berhasil diperbarui.`,
    });
  } catch (error) {
    return handleApiError(error, "Gagal menyimpan hak akses role.");
  }
}
