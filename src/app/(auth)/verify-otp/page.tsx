import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getOtpPendingCookie } from "@/lib/auth";
import { VerifyOtpForm } from "@/components/auth/VerifyOtpForm";

export const metadata: Metadata = {
  title: "Verifikasi OTP",
};

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ devOtp?: string }>;
}) {
  const params = await searchParams;
  const pending = await getOtpPendingCookie();
  if (!pending) {
    redirect("/register");
  }

  const [user] = await db
    .select({ id: users.id, email: users.email, isApproved: users.isApproved })
    .from(users)
    .where(eq(users.id, pending.userId))
    .limit(1);

  if (!user) {
    redirect("/register");
  }

  if (user.isApproved) {
    redirect("/login");
  }

  const initialDevHint =
    process.env.NODE_ENV !== "production" ? params.devOtp ?? null : null;

  return <VerifyOtpForm email={user.email} initialDevHint={initialDevHint} />;
}
