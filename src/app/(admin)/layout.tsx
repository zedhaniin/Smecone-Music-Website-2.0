import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDivisionsSelectList } from "@/lib/member-data";
import { getRoleLabel } from "@/lib/rbac";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!user.isAdmin) {
    redirect("/dashboard");
  }

  const divisions = await getDivisionsSelectList();
  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <DashboardShell
      mode="admin"
      formattedDate={formattedDate}
      divisions={divisions}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        className: user.className,
        instrumentDivision: user.instrumentDivision,
        managementDivision: user.managementDivision,
        roleLabel: getRoleLabel(user.role),
        isAdmin: user.isAdmin,
      }}
    >
      {children}
    </DashboardShell>
  );
}
