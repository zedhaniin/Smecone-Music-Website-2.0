import { NextResponse } from "next/server";
import { and, eq, gt, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { studioBookings } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requirePermission("approve_bookings");
    const { id } = await context.params;
    const bookingId = Number(id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID booking tidak valid." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as {
      action?: "approve" | "reject";
    };

    if (!body.action || !["approve", "reject"].includes(body.action)) {
      return NextResponse.json(
        { success: false, message: "Aksi tidak valid." },
        { status: 422 }
      );
    }

    if (body.action === "reject") {
      await db
        .update(studioBookings)
        .set({ status: "rejected", approvedBy: admin.id })
        .where(eq(studioBookings.id, bookingId));

      return NextResponse.json({
        success: true,
        message: "Booking studio berhasil ditolak.",
      });
    }

    const txRes = await db.transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(studioBookings)
        .where(eq(studioBookings.id, bookingId))
        .limit(1);

      if (!target) {
        return {
          ok: false as const,
          status: 404,
          message: "Data booking tidak ditemukan.",
        };
      }

      const conflicts = await tx
        .select({ id: studioBookings.id })
        .from(studioBookings)
        .where(
          and(
            ne(studioBookings.id, bookingId),
            eq(studioBookings.status, "approved"),
            lt(studioBookings.startTime, target.endTime),
            gt(studioBookings.endTime, target.startTime)
          )
        )
        .limit(1);

      if (conflicts.length > 0) {
        return {
          ok: false as const,
          status: 409,
          message: "Jadwal bentrok dengan booking yang sudah disetujui.",
        };
      }

      await tx
        .update(studioBookings)
        .set({ status: "approved", approvedBy: admin.id })
        .where(eq(studioBookings.id, bookingId));

      return { ok: true as const };
    });

    if (!txRes.ok) {
      return NextResponse.json(
        { success: false, message: txRes.message },
        { status: txRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Booking studio berhasil disetujui.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui status booking studio.");
  }
}
