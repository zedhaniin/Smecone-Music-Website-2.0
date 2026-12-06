import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { sendResetPasswordEmail } from "@/lib/mailer";
import { forgotPasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Email tidak valid.",
        },
        { status: 422 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Kami tidak menemukan akun dengan alamat email tersebut.",
        },
        { status: 404 }
      );
    }

    const token = crypto.randomBytes(32).toString("hex");

    await db
      .insert(passwordResetTokens)
      .values({
        email: user.email,
        token,
        createdAt: new Date(),
      })
      .onDuplicateKeyUpdate({
        set: {
          token,
          createdAt: new Date(),
        },
      });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(
      token
    )}&email=${encodeURIComponent(user.email)}`;

    try {
      await sendResetPasswordEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresMinutes: 60,
      });

      return NextResponse.json({
        success: true,
        message: `Tautan reset kata sandi telah dikirimkan ke email Anda (${user.email}). Silakan periksa inbox atau folder spam.`,
      });
    } catch (mailErr) {
      console.error("Failed sending reset password email:", mailErr);
      const isDev = process.env.NODE_ENV !== "production";
      return NextResponse.json({
        success: true,
        warning: true,
        devResetUrl: isDev ? resetUrl : undefined,
        message: isDev
          ? "Pengiriman email SMTP mengalami kendala. Gunakan tautan reset di bawah untuk testing lokal."
          : "Pengiriman email sedang mengalami kendala. Silakan coba beberapa saat lagi.",
      });
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat memproses permintaan reset password.",
      },
      { status: 500 }
    );
  }
}
