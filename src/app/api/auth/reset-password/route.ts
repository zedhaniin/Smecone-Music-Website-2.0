import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { resetPasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message ||
            "Data reset password tidak valid.",
        },
        { status: 422 }
      );
    }

    const { token, password } = parsed.data;
    const email = parsed.data.email.toLowerCase();

    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.email, email))
      .limit(1);

    if (!record || record.token !== token) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Tautan reset kata sandi tidak valid atau sudah pernah digunakan.",
        },
        { status: 400 }
      );
    }

    const ageMinutes =
      (Date.now() - new Date(record.createdAt).getTime()) / (1000 * 60);
    if (ageMinutes > 60) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Tautan reset kata sandi telah kadaluarsa (berlaku 60 menit). Silakan ajukan permohonan baru.",
        },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    await db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.email, email));

    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.email, email));

    return NextResponse.json({
      success: true,
      redirectTo: "/login",
      message:
        "Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengatur ulang kata sandi." },
      { status: 500 }
    );
  }
}
