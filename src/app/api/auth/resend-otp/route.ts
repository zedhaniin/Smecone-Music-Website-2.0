import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getOtpPendingCookie, setOtpPendingCookie } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mailer";

const COOLDOWN_SECONDS = 60;

export async function POST() {
  try {
    const pending = await getOtpPendingCookie();
    if (!pending) {
      return NextResponse.json(
        {
          success: false,
          message: "Sesi verifikasi tidak ditemukan. Silakan daftar atau login ulang.",
        },
        { status: 401 }
      );
    }

    const elapsedSeconds = Math.floor((Date.now() - pending.lastSentAt) / 1000);
    if (elapsedSeconds < COOLDOWN_SECONDS) {
      const remaining = COOLDOWN_SECONDS - elapsedSeconds;
      return NextResponse.json(
        {
          success: false,
          remainingSeconds: remaining,
          message: `Mohon tunggu ${remaining} detik sebelum meminta kode OTP baru.`,
        },
        { status: 429 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, pending.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    if (user.isApproved) {
      return NextResponse.json(
        {
          success: false,
          message: "Akun Anda sudah aktif. Silakan langsung login.",
        },
        { status: 400 }
      );
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await db
      .update(users)
      .set({ otpCode: otp, otpExpiresAt })
      .where(eq(users.id, user.id));

    await setOtpPendingCookie(user.id, user.email);

    try {
      await sendOtpEmail({ to: user.email, name: user.name, otp });
      return NextResponse.json({
        success: true,
        message: `Kode OTP baru telah berhasil dikirimkan ke ${user.email}.`,
      });
    } catch (mailErr) {
      console.error("Resend OTP mail error:", mailErr);
      const isDev = process.env.NODE_ENV !== "production";
      return NextResponse.json({
        success: true,
        warning: true,
        devOtpHint: isDev ? otp : undefined,
        message: isDev
          ? `Pengiriman email mengalami kendala. Untuk testing lokal, gunakan kode OTP: ${otp}`
          : "Pengiriman email sedang mengalami kendala. Silakan coba lagi sebentar.",
      });
    }
  } catch (error) {
    console.error("Resend OTP error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengirim ulang kode OTP." },
      { status: 500 }
    );
  }
}
