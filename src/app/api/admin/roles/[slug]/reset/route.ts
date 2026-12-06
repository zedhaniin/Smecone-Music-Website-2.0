import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, roles } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { isSuperAdminRole } from "@/lib/rbac";

const DEFAULT_ROLE_PERMS: Record<string, string[]> = {
  sekretaris: [
    "approve_users",
    "edit_users",
    "create_members",
    "edit_members",
    "delete_members",
    "approve_borrowings",
    "approve_bookings",
  ],
  bendahara: [
    "approve_users",
    "edit_users",
    "create_members",
    "edit_members",
    "delete_members",
    "approve_borrowings",
    "approve_bookings",
  ],
  pengurus_perkap: [
    "create_instruments",
    "edit_instruments",
    "delete_instruments",
    "approve_borrowings",
    "approve_bookings",
  ],
  pengurus_pdd: [
    "create_members",
    "edit_members",
    "delete_members",
    "create_galleries",
    "edit_galleries",
    "delete_galleries",
    "create_showcases",
    "delete_showcases",
  ],
  pengurus_alat_musik: [
    "create_instruments",
    "edit_instruments",
    "delete_instruments",
  ],
};

export async function POST(
  _request: Request,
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
        { success: false, message: "Role Super Admin tidak perlu direset." },
        { status: 422 }
      );
    }

    const allPerms = await db.select().from(permissions);
    const defaultExtras = new Set(DEFAULT_ROLE_PERMS[role.slug] ?? []);

    const targetIds = allPerms
      .filter((p) => p.name.startsWith("view_") || defaultExtras.has(p.name))
      .map((p) => p.id);

    await db.transaction(async (tx) => {
      await tx
        .delete(rolePermissions)
        .where(eq(rolePermissions.roleId, role.id));

      if (targetIds.length > 0) {
        await tx.insert(rolePermissions).values(
          targetIds.map((permissionId) => ({
            roleId: role.id,
            permissionId,
          }))
        );
      }
    });

    return NextResponse.json({
      success: true,
      assignedIds: targetIds,
      message: `Hak akses role ${role.name} berhasil direset ke pengaturan bawaan.`,
    });
  } catch (error) {
    return handleApiError(error, "Gagal mereset hak akses role.");
  }
}
