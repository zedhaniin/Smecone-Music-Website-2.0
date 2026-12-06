import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  AuthError,
  hashPassword,
  requireAuth,
  verifyPassword,
} from "@/lib/auth";
import { passwordUpdateSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  try {
    const authUser = await requireAuth();
    const body = await request.json();
    const parsed = passwordUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data password tidak valid.",
        },
        { status: 422 }
      );
    }

    const [dbUser] = await db
      .select({ id: users.id, password: users.password })
      .from(users)
      .where(eq(users.id, authUser.id))
      .limit(1);

    if (
      !dbUser ||
      !(await verifyPassword(parsed.data.currentPassword, dbUser.password))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Password saat ini yang Anda masukkan tidak sesuai.",
        },
        { status: 422 }
      );
    }

    const nextHash = await hashPassword(parsed.data.password);
    await db
      .update(users)
      .set({ password: nextHash })
      .where(eq(users.id, authUser.id));

    return NextResponse.json({
      success: true,
      message: "Password akun berhasil diperbarui.",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui password." },
      { status: 500 }
    );
  }
}
