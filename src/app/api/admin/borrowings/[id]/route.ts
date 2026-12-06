import { NextResponse } from "next/server";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { borrowings, instruments } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requirePermission("approve_borrowings");
    const { id } = await context.params;
    const borrowingId = Number(id);
    if (!Number.isInteger(borrowingId) || borrowingId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID peminjaman tidak valid." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as {
      action?: "approve" | "reject" | "returned";
    };

    if (!body.action || !["approve", "reject", "returned"].includes(body.action)) {
      return NextResponse.json(
        { success: false, message: "Aksi tidak valid." },
        { status: 422 }
      );
    }

    if (body.action === "approve") {
      const txRes = await db.transaction(async (tx) => {
        const [item] = await tx
          .select()
          .from(borrowings)
          .where(eq(borrowings.id, borrowingId))
          .limit(1);

        if (!item) {
          return { ok: false as const, status: 404, message: "Data tidak ditemukan." };
        }

        const [inst] = await tx
          .select()
          .from(instruments)
          .where(eq(instruments.id, item.instrumentId))
          .limit(1);

        if (!inst) {
          return { ok: false as const, status: 404, message: "Alat tidak ditemukan." };
        }

        const [{ total: activeCount }] = await tx
          .select({ total: count() })
          .from(borrowings)
          .where(
            and(
              eq(borrowings.instrumentId, inst.id),
              eq(borrowings.status, "approved")
            )
          );

        if (!inst.isAvailable || inst.quantity - Number(activeCount) <= 0) {
          return {
            ok: false as const,
            status: 409,
            message: `Stok ${inst.name} sedang habis dipinjam.`,
          };
        }

        await tx
          .update(borrowings)
          .set({ status: "approved", approvedBy: admin.id })
          .where(eq(borrowings.id, borrowingId));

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
        message: "Peminjaman berhasil disetujui.",
      });
    }

    if (body.action === "reject") {
      await db
        .update(borrowings)
        .set({ status: "rejected", approvedBy: admin.id })
        .where(eq(borrowings.id, borrowingId));

      return NextResponse.json({
        success: true,
        message: "Peminjaman berhasil ditolak.",
      });
    }

    await db
      .update(borrowings)
      .set({ status: "returned", returnedAt: new Date() })
      .where(eq(borrowings.id, borrowingId));

    return NextResponse.json({
      success: true,
      message: "Alat berhasil ditandai sebagai dikembalikan.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui status peminjaman.");
  }
}
