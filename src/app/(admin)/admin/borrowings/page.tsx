import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdminBorrowings } from "@/lib/admin-data";
import { hasPermission } from "@/lib/rbac";
import { AdminBorrowingsClient } from "@/components/admin/AdminBorrowingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Persetujuan Peminjaman Alat",
};

function fmtDate(d: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(d));
}

export default async function AdminBorrowingsPage() {
  const user = await getCurrentUser();
  if (!user || !user.isAdmin) redirect("/login");

  const rows = await getAdminBorrowings();
  const canApprove = hasPermission(
    user.permissions,
    user.role,
    "approve_borrowings"
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Persetujuan Peminjaman Alat Musik
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Verifikasi surat izin peminjaman dan catat pengembalian fisik
          instrumen.
        </p>
      </div>

      <AdminBorrowingsClient
        canApprove={canApprove}
        rows={rows.map((r) => ({
          id: r.id,
          status: r.status,
          startDateFormatted: fmtDate(r.startDate),
          endDateFormatted: fmtDate(r.endDate),
          permissionLetterUrl: r.permissionLetterUrl,
          notes: r.notes,
          userName: r.userName,
          userEmail: r.userEmail,
          userClass: r.userClass,
          instrumentName: r.instrumentName,
        }))}
      />
    </div>
  );
}
