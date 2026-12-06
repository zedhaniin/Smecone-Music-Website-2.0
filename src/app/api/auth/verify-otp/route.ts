import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  clearOtpPendingCookie,
  getOtpPendingCookie,
  setSessionCookie,
} from "@/lib/auth";
import { verifyOtpSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Kode OTP harus 6 digit angka.",
        },
        { status: 422 }
      );
    }

    const pending = await getOtpPendingCookie();
    if (!pending) {
      return NextResponse.json(
        {
          success: false,
          message: "Sesi verifikasi telah berakhir. Silakan login atau daftar ulang.",
        },
        { status: 401 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, pending.userId))
      .limit(1);

    if (!user || !user.otpCode) {
      return NextResponse.json(
        { success: false, message: "Data verifikasi tidak valid." },
        { status: 400 }
      );
    }

    if (!user.otpExpiresAt || new Date() > new Date(user.otpExpiresAt)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Kode OTP telah kadaluarsa. Silakan klik "Kirim Ulang OTP".',
        },
        { status: 400 }
      );
    }

    if (user.otpCode !== parsed.data.otp.trim()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Kode OTP yang Anda masukkan salah. Silakan periksa kembali email Anda.",
        },
        { status: 400 }
      );
    }

    await db
      .update(users)
      .set({
        isApproved: true,
        emailVerifiedAt: new Date(),
        otpCode: null,
        otpExpiresAt: null,
      })
      .where(eq(users.id, user.id));

    await clearOtpPendingCookie();
    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      redirectTo: "/dashboard",
      message: `Selamat datang di Smecone Music, ${user.name}! Akun Anda telah aktif dan terverifikasi.`,
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memverifikasi kode OTP." },
      { status: 500 }
    );
  }
}
