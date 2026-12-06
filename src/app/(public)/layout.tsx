import { getCurrentUser } from "@/lib/auth";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicNavbar } from "@/components/public/PublicNavbar";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-white neo-dots text-stage-950">
      <PublicNavbar
        user={user ? { name: user.name, isAdmin: user.isAdmin } : null}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
