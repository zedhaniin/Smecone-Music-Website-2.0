import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { galleries, galleryPhotos } from "@/db/schema";
import { handleApiError } from "@/lib/api-utils";
import { requirePermission } from "@/lib/auth";
import { toSlug } from "@/lib/slug";
import { adminGallerySchema } from "@/lib/validators";

async function generateUniqueSlug(title: string): Promise<string> {
  const base = toSlug(title) || "galeri-kegiatan";
  let candidate = base;
  let counter = 1;

  while (true) {
    const [found] = await db
      .select({ id: galleries.id })
      .from(galleries)
      .where(eq(galleries.slug, candidate))
      .limit(1);

    if (!found) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("create_galleries");
    const body = await request.json();
    const parsed = adminGallerySchema.safeParse(body);

    if (!parsed.success || !parsed.data.imageUrl) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error?.issues[0]?.message ||
            "Cover galeri wajib diunggah ke Cloudinary.",
        },
        { status: 422 }
      );
    }

    const { title, description, eventDate, location, imageUrl, imagePublicId, extraPhotos } =
      parsed.data;

    const slug = await generateUniqueSlug(title);

    const galleryId = await db.transaction(async (tx) => {
      const [inserted] = await tx.insert(galleries).values({
        title,
        slug,
        description: description || null,
        eventDate: eventDate ? new Date(`${eventDate}T00:00:00.000Z`) : null,
        location: location || null,
        imageUrl,
        imagePublicId: imagePublicId || null,
      });

      const newId = Number(inserted.insertId);
      const photoRows = [
        {
          galleryId: newId,
          imageUrl,
          imagePublicId: imagePublicId || null,
          caption: "Foto Utama",
          order: 1,
        },
        ...extraPhotos.map((p, idx) => ({
          galleryId: newId,
          imageUrl: p.url,
          imagePublicId: p.publicId,
          caption: p.caption || null,
          order: idx + 2,
        })),
      ];

      await tx.insert(galleryPhotos).values(photoRows);
      return newId;
    });

    return NextResponse.json({
      success: true,
      id: galleryId,
      slug,
      message: "Event galeri dan foto dokumentasi berhasil ditambahkan.",
    });
  } catch (error) {
    return handleApiError(error, "Gagal menambahkan album galeri.");
  }
}
