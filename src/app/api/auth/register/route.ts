import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setOtpPendingCookie } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mailer";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data registrasi tidak valid.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "Alamat email ini sudah terdaftar. Silakan login.",
        },
        { status: 409 }
      );
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const hashedPassword = await hashPassword(password);

    const [inserted] = await db.insert(users).values({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
      isApproved: false,
      otpCode: otp,
      otpExpiresAt,
    });

    const userId = Number(inserted.insertId);
    await setOtpPendingCookie(userId, normalizedEmail);

    try {
      await sendOtpEmail({ to: normalizedEmail, name, otp });
      return NextResponse.json({
        success: true,
        redirectTo: "/verify-otp",
        message: `Kode OTP 6 digit telah dikirimkan ke email ${normalizedEmail}. Silakan periksa inbox atau folder spam Anda.`,
      });
    } catch (mailErr) {
      console.error("Failed sending OTP email:", mailErr);
      const isDev = process.env.NODE_ENV !== "production";
      return NextResponse.json({
        success: true,
        redirectTo: "/verify-otp",
        warning: true,
        devOtpHint: isDev ? otp : undefined,
        message: isDev
          ? `Pendaftaran berhasil, namun SMTP email mengalami kendala. Untuk testing lokal, gunakan kode OTP: ${otp}`
          : "Pendaftaran berhasil, namun pengiriman email sedang mengalami kendala. Silakan coba Kirim Ulang OTP.",
      });
    }
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat memproses pendaftaran.",
      },
      { status: 500 }
    );
  }
}
