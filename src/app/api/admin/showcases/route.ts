import { NextResponse } from "next/server";
import { db } from "@/db";
import { showcases } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { adminShowcaseSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await requirePermission("create_showcases");
    const body = await request.json();
    const parsed = adminShowcaseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data showcase tidak valid.",
        },
        { status: 422 }
      );
    }

    const [inserted] = await db.insert(showcases).values({
      title: parsed.data.title,
      description: parsed.data.description || null,
      embedType: parsed.data.embedType,
      embedUrl: parsed.data.embedUrl,
    });

    return NextResponse.json({
      success: true,
      id: Number(inserted.insertId),
      message: "Showcase berhasil ditambahkan.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menambahkan showcase.");
  }
}
