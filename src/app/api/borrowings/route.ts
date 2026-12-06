import { NextResponse } from "next/server";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { borrowings, instruments } from "@/db/schema";
import { AuthError, requireAuth } from "@/lib/auth";
import { createBorrowingSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireAuth();

    const rows = await db
      .select({
        id: borrowings.id,
        instrumentId: borrowings.instrumentId,
        instrumentName: instruments.name,
        instrumentImage: instruments.imageUrl,
        startDate: borrowings.startDate,
        endDate: borrowings.endDate,
        returnedAt: borrowings.returnedAt,
        permissionLetterUrl: borrowings.permissionLetterUrl,
        permissionLetterFormat: borrowings.permissionLetterFormat,
        status: borrowings.status,
        createdAt: borrowings.createdAt,
      })
      .from(borrowings)
      .innerJoin(instruments, eq(borrowings.instrumentId, instruments.id))
      .where(eq(borrowings.userId, user.id))
      .orderBy(desc(borrowings.createdAt));

    return NextResponse.json({ success: true, borrowings: rows });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Gagal memuat data peminjaman." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = createBorrowingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data peminjaman tidak valid.",
        },
        { status: 422 }
      );
    }

    const {
      instrumentIds,
      startDate,
      endDate,
      permissionLetterUrl,
      permissionLetterPublicId,
      permissionLetterFormat,
      notes,
    } = parsed.data;

    const todayStr = new Date().toISOString().slice(0, 10);
    if (startDate < todayStr) {
      return NextResponse.json(
        {
          success: false,
          message: "Tanggal mulai pinjam minimal hari ini.",
        },
        { status: 422 }
      );
    }

    const uniqueIds = [...new Set(instrumentIds)];

    const result = await db.transaction(async (tx) => {
      const selectedInstruments = await tx
        .select()
        .from(instruments)
        .where(inArray(instruments.id, uniqueIds));

      if (selectedInstruments.length !== uniqueIds.length) {
        return {
          ok: false as const,
          status: 404,
          message: "Salah satu alat musik tidak ditemukan.",
        };
      }

      const activeCounts = await tx
        .select({
          instrumentId: borrowings.instrumentId,
          total: count(),
        })
        .from(borrowings)
        .where(
          and(
            inArray(borrowings.instrumentId, uniqueIds),
            eq(borrowings.status, "approved")
          )
        )
        .groupBy(borrowings.instrumentId);

      const activeMap = new Map(
        activeCounts.map((r) => [r.instrumentId, Number(r.total)])
      );

      const unavailable = selectedInstruments.filter((inst) => {
        const active = activeMap.get(inst.id) ?? 0;
        return !inst.isAvailable || inst.quantity - active <= 0;
      });

      if (unavailable.length > 0) {
        return {
          ok: false as const,
          status: 409,
          message: `Alat musik berikut sedang tidak tersedia: ${unavailable
            .map((u) => u.name)
            .join(", ")}`,
        };
      }

      await tx.insert(borrowings).values(
        selectedInstruments.map((inst) => ({
          userId: user.id,
          instrumentId: inst.id,
          startDate: new Date(`${startDate}T00:00:00.000Z`),
          endDate: new Date(`${endDate}T00:00:00.000Z`),
          permissionLetterUrl,
          permissionLetterPublicId,
          permissionLetterFormat,
          status: "pending" as const,
          notes: notes || null,
        }))
      );

      return { ok: true as const, count: selectedInstruments.length };
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json({
      success: true,
      redirectTo: "/dashboard",
      message: `Permintaan peminjaman untuk ${result.count} alat musik berhasil dikirim. Menunggu persetujuan Pengurus.`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Create borrowing error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengirim pengajuan peminjaman." },
      { status: 500 }
    );
  }
}
