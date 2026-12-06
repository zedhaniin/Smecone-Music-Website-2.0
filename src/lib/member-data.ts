import { asc, count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  borrowings,
  divisions,
  instruments,
  studioBookings,
  users,
} from "@/db/schema";

export async function getDivisionsSelectList() {
  return db
    .select({ id: divisions.id, name: divisions.name })
    .from(divisions)
    .orderBy(asc(divisions.order), asc(divisions.id));
}

export async function getMemberDashboardData(userId: number) {
  const [userBorrowings, userBookings, approvedBookings, approvedBorrowings] =
    await Promise.all([
      db
        .select({
          id: borrowings.id,
          startDate: borrowings.startDate,
          endDate: borrowings.endDate,
          status: borrowings.status,
          permissionLetterUrl: borrowings.permissionLetterUrl,
          instrumentName: instruments.name,
        })
        .from(borrowings)
        .innerJoin(instruments, eq(borrowings.instrumentId, instruments.id))
        .where(eq(borrowings.userId, userId))
        .orderBy(desc(borrowings.createdAt)),
      db
        .select()
        .from(studioBookings)
        .where(eq(studioBookings.userId, userId))
        .orderBy(desc(studioBookings.createdAt)),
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
    })),
    ...approvedBorrowings.map((b) => ({
      id: `instrument-${b.id}`,
      type: "instrument" as const,
      title: `[Alat] ${b.instrumentName} (${b.userName})`,
      start: new Date(b.startDate).toISOString(),
      end: new Date(b.endDate).toISOString(),
    })),
  ];

  return {
    borrowings: userBorrowings,
    bookings: userBookings,
    events,
    approvedBookings,
  };
}

export async function getInstrumentsWithAvailability() {
  const [allInstruments, activeCounts] = await Promise.all([
    db.select().from(instruments).orderBy(desc(instruments.createdAt)),
    db
      .select({
        instrumentId: borrowings.instrumentId,
        total: count(),
      })
      .from(borrowings)
      .where(eq(borrowings.status, "approved"))
      .groupBy(borrowings.instrumentId),
  ]);

  const countMap = new Map(
    activeCounts.map((c) => [c.instrumentId, Number(c.total)])
  );

  return allInstruments.map((inst) => ({
    ...inst,
    activeBorrowingsCount: countMap.get(inst.id) ?? 0,
  }));
}
