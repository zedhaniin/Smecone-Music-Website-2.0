import { NextResponse } from "next/server";
import { and, desc, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { studioBookings, users } from "@/db/schema";
import { AuthError, requireAuth } from "@/lib/auth";
import { createBookingSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireAuth();

    const [myBookings, approvedSlots] = await Promise.all([
      db
        .select()
        .from(studioBookings)
        .where(eq(studioBookings.userId, user.id))
        .orderBy(desc(studioBookings.createdAt)),
      db
        .select({
          id: studioBookings.id,
          startTime: studioBookings.startTime,
          endTime: studioBookings.endTime,
          purpose: studioBookings.purpose,
          userName: users.name,
        })
        .from(studioBookings)
        .innerJoin(users, eq(studioBookings.userId, users.id))
        .where(eq(studioBookings.status, "approved")),
    ]);

    return NextResponse.json({
      success: true,
      bookings: myBookings,
      approvedSlots,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Gagal memuat data booking studio." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data booking tidak valid.",
        },
        { status: 422 }
      );
    }

    const startTime = new Date(parsed.data.startTime);
    const endTime = new Date(parsed.data.endTime);

    if (startTime <= new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "Waktu mulai latihan harus di masa mendatang.",
        },
        { status: 422 }
      );
    }

    const result = await db.transaction(async (tx) => {
      const conflicts = await tx
        .select({ id: studioBookings.id })
        .from(studioBookings)
        .where(
          and(
            eq(studioBookings.status, "approved"),
            lt(studioBookings.startTime, endTime),
            gt(studioBookings.endTime, startTime)
          )
        )
        .limit(1);

      if (conflicts.length > 0) {
        return {
          ok: false as const,
          status: 409,
          message:
            "Jadwal yang dipilih bentrok dengan booking studio yang sudah disetujui. Silakan pilih waktu lain.",
        };
      }

      await tx.insert(studioBookings).values({
        userId: user.id,
        startTime,
        endTime,
        purpose: parsed.data.purpose,
        permissionLetterUrl: parsed.data.permissionLetterUrl,
        permissionLetterPublicId: parsed.data.permissionLetterPublicId,
        permissionLetterFormat: parsed.data.permissionLetterFormat,
        status: "pending",
      });

      return { ok: true as const };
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
      message:
        "Permintaan booking Studio STM berhasil dikirim beserta surat izin. Menunggu persetujuan Pengurus.",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Create booking error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengirim pengajuan booking studio." },
      { status: 500 }
    );
  }
}
