import { NextResponse } from "next/server";
import { db } from "@/db";
import { instruments } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { adminInstrumentSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await requirePermission("create_instruments");
    const body = await request.json();
    const parsed = adminInstrumentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data alat musik tidak valid.",
        },
        { status: 422 }
      );
    }

    const [inserted] = await db.insert(instruments).values({
      name: parsed.data.name,
      description: parsed.data.description || null,
      quantity: parsed.data.quantity,
      isAvailable: parsed.data.isAvailable,
      imageUrl: parsed.data.imageUrl || null,
      imagePublicId: parsed.data.imagePublicId || null,
    });

    return NextResponse.json({
      success: true,
      id: Number(inserted.insertId),
      message: "Alat musik berhasil ditambahkan.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menambahkan alat musik.");
  }
}
