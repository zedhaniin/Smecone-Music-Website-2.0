import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowLeft, Calendar } from "lucide-react";
import { db } from "@/db";
import { studioBookings, users } from "@/db/schema";
import { StudioBookingForm } from "@/components/dashboard/StudioBookingForm";
import { KineticText } from "@/components/ui/KineticText";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Form Booking Studio Musik",
};

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const params = await searchParams;

  const approvedRows = await db
    .select({
      id: studioBookings.id,
      startTime: studioBookings.startTime,
      endTime: studioBookings.endTime,
      purpose: studioBookings.purpose,
      userName: users.name,
    })
    .from(studioBookings)
    .innerJoin(users, eq(studioBookings.userId, users.id))
    .where(eq(studioBookings.status, "approved"));

  const approvedSlots = approvedRows.map((s) => ({
    id: s.id,
    startTime: new Date(s.startTime).toISOString(),
    endTime: new Date(s.endTime).toISOString(),
    purpose: s.purpose,
    userName: s.userName,
  }));

  const defaultTomorrow = new Date();
  defaultTomorrow.setDate(defaultTomorrow.getDate() + 1);
  const tomorrowStr = defaultTomorrow.toISOString().slice(0, 10);

  const initialDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : tomorrowStr;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/bookings"
          className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-stage-950 bg-white px-4 py-1.5 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar Booking</span>
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stage-950">
          <KineticText text="Form Booking Studio Musik (STM)" />
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
          Pilih jadwal latihan band dengan validasi otomatis anti-bentrok.
        </p>
      </div>

      <div className="max-w-5xl rounded-3xl border-2 border-stage-950 bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3.5 border-b-2 border-slate-100 pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-stage-950 bg-sky-50 text-sky-700">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-base font-extrabold text-stage-950">
              Reservasi Jadwal Studio STM
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Slot terpakai pada tanggal terpilih akan ditampilkan langsung di
              panel sebelah kanan.
            </p>
          </div>
        </div>

        <StudioBookingForm
          approvedSlots={approvedSlots}
          initialDate={initialDate}
        />
      </div>
    </div>
  );
}
