import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({
    success: true,
    redirectTo: "/login",
    message: "Berhasil keluar dari akun.",
  });
}
