import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  setOtpPendingCookie,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { isAdminRole } from "@/lib/rbac";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Data login tidak valid.",
        },
        { status: 422 }
      );
    }

    const { email, password, remember } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!user || !(await verifyPassword(password, user.password))) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah." },
        { status: 401 }
      );
    }

    if (!user.isApproved) {
      if (user.otpCode) {
        await setOtpPendingCookie(user.id, user.email);
        return NextResponse.json(
          {
            success: false,
            requiresOtp: true,
            redirectTo: "/verify-otp",
            message:
              "Akun Anda belum diverifikasi. Silakan masukkan kode OTP yang telah dikirimkan ke email Anda.",
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message:
            "Akun Anda saat ini dinonaktifkan atau belum disetujui oleh Pengurus.",
        },
        { status: 403 }
      );
    }

    await setSessionCookie(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      remember
    );

    const redirectTo = isAdminRole(user.role) ? "/admin" : "/dashboard";

    return NextResponse.json({
      success: true,
      message: `Selamat datang kembali, ${user.name}!`,
      redirectTo,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}
