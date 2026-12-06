import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { AlertTriangle } from "lucide-react";
import { db } from "@/db";
import { passwordResetTokens } from "@/db/schema";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
};

async function verifyResetRecord(email: string, token: string) {
  const [record] = await db
    .select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.email, email))
    .limit(1);

  if (!record) return false;
  if (record.token !== token) return false;

  const ageMinutes =
    (Date.now() - new Date(record.createdAt).getTime()) / (1000 * 60);
  return ageMinutes <= 60;
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const { token, email } = await searchParams;

  if (!token || !email) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="mt-3 text-lg font-extrabold text-slate-900">
          Tautan Tidak Valid
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Token atau email reset password tidak ditemukan.
        </p>
        <Link
          href="/forgot-password"
          className="mt-5 inline-flex rounded-xl bg-brand-950 px-5 py-2.5 text-xs font-extrabold text-white"
        >
          Minta Tautan Baru
        </Link>
      </div>
    );
  }

  const normalizedEmail = email.toLowerCase();
  const isValid = await verifyResetRecord(normalizedEmail, token);

  if (!isValid) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="mt-3 text-lg font-extrabold text-slate-900">
          Tautan Kadaluarsa / Tidak Valid
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Tautan reset password berlaku 60 menit atau sudah pernah digunakan.
        </p>
        <Link
          href="/forgot-password"
          className="mt-5 inline-flex rounded-xl bg-brand-950 px-5 py-2.5 text-xs font-extrabold text-white"
        >
          Ajukan Ulang Reset Password
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} email={normalizedEmail} />;
}
