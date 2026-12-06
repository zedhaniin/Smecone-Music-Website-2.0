import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { borrowings, instruments, studioBookings, users } from "@/db/schema";
import { AuthError, requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth();

    const [approvedBookings, approvedBorrowings] = await Promise.all([
      db
        .select({
          id: studioBookings.id,
          purpose: studioBookings.purpose,
          startTime: studioBookings.startTime,
          endTime: studioBookings.endTime,
          userName: users.name,
        })
        .from(studioBookings)
        .innerJoin(users, eq(studioBookings.userId, users.id))
        .where(eq(studioBookings.status, "approved")),
      db
        .select({
          id: borrowings.id,
          startDate: borrowings.startDate,
          endDate: borrowings.endDate,
          instrumentName: instruments.name,
          userName: users.name,
        })
        .from(borrowings)
        .innerJoin(users, eq(borrowings.userId, users.id))
        .innerJoin(instruments, eq(borrowings.instrumentId, instruments.id))
        .where(eq(borrowings.status, "approved")),
    ]);

    const events = [
      ...approvedBookings.map((b) => ({
        id: `studio-${b.id}`,
        type: "studio" as const,
        title: `[Studio] ${b.purpose} (${b.userName})`,
        start: new Date(b.startTime).toISOString(),
        end: new Date(b.endTime).toISOString(),
        color: "#6C5CE7",
      })),
      ...approvedBorrowings.map((b) => ({
        id: `instrument-${b.id}`,
        type: "instrument" as const,
        title: `[Alat] ${b.instrumentName} (${b.userName})`,
        start: new Date(b.startDate).toISOString(),
        end: new Date(b.endDate).toISOString(),
        color: "#10B981",
      })),
    ];

    return NextResponse.json({ success: true, events });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Gagal memuat kalender." },
      { status: 500 }
    );
  }
}
