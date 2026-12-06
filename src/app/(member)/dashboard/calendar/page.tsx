import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMemberDashboardData } from "@/lib/member-data";
import { InteractiveCalendar } from "@/components/dashboard/InteractiveCalendar";
import { KineticText } from "@/components/ui/KineticText";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kalender Jadwal Studio & Alat",
};

export default async function MemberCalendarPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { events } = await getMemberDashboardData(user.id);
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard"
            className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Dashboard</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
            <KineticText text="Kalender Jadwal Studio & Alat" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Lihat jadwal pemakaian Studio Musik (STM) dan peminjaman alat yang
            sudah disetujui.
          </p>
        </div>

        <InteractiveHoverButton
          href="/dashboard/bookings/new"
          variant="primary"
          className="self-start rounded-full px-5 py-2.5 text-xs"
        >
          Booking Studio STM
        </InteractiveHoverButton>
      </div>

      <div className="rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8">
        <InteractiveCalendar events={events} todayStr={todayStr} />
      </div>
    </div>
  );
}
