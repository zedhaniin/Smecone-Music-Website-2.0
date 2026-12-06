import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AuthError, requireAuth } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Data profil tidak valid.",
        },
        { status: 422 }
      );
    }

    const { name, phone, className, instrumentDivision, managementDivision } =
      parsed.data;

    const updatePayload: {
      name: string;
      phone: string | null;
      className: string | null;
      instrumentDivision: string | null;
      managementDivision?: string | null;
    } = {
      name,
      phone: phone || null,
      className: className || null,
      instrumentDivision: instrumentDivision || null,
    };

    if (user.isAdmin && managementDivision !== undefined) {
      updatePayload.managementDivision = managementDivision || null;
    }

    await db.update(users).set(updatePayload).where(eq(users.id, user.id));

    return NextResponse.json({
      success: true,
      message: "Pengaturan profil akun berhasil disimpan.",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
