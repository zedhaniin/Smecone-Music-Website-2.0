import { NextResponse } from "next/server";
import { db } from "@/db";
import { memberStructures } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { adminMemberSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await requirePermission("create_members");
    const body = await request.json();
    const parsed = adminMemberSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data pengurus tidak valid.",
        },
        { status: 422 }
      );
    }

    const [inserted] = await db.insert(memberStructures).values({
      name: parsed.data.name,
      position: parsed.data.position,
      divisionId: parsed.data.divisionId ?? null,
      order: parsed.data.order,
      imageUrl: parsed.data.imageUrl || null,
      imagePublicId: parsed.data.imagePublicId || null,
    });

    return NextResponse.json({
      success: true,
      id: Number(inserted.insertId),
      message: "Anggota struktur berhasil ditambahkan.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menambahkan anggota pengurus.");
  }
}
