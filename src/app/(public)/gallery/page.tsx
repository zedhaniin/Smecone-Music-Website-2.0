import type { Metadata } from "next";
import { getAllGalleriesWithCounts } from "@/lib/public-data";
import { GalleryExplorer } from "@/components/public/GalleryExplorer";
import { KineticText } from "@/components/ui/KineticText";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galeri Kegiatan",
};

function formatDateId(date: Date | string | null): string | null {
  if (!date) return null;
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export default async function GalleryPage() {
  const rows = await getAllGalleriesWithCounts();

  const galleries = rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    eventDateFormatted: formatDateId(row.eventDate),
    location: row.location,
    imageUrl: row.imageUrl,
    photosCount: Number(row.photosCount ?? 0),
  }));

  return (
    <>
      <section className="pt-32 pb-10 sm:pt-36 sm:pb-12">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-black tracking-tight text-stage-950 sm:text-5xl">
            <KineticText text="Galeri Kegiatan" />
          </h1>
          <p className="mt-4 text-base sm:text-lg font-semibold leading-relaxed text-slate-600">
            Dokumentasi momen berharga, penampilan panggung, konser, sesi
            latihan, dan kegiatan seru Smecone Music.
          </p>
        </div>
      </section>

      <section className="min-h-screen py-10 pb-20 sm:py-14 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryExplorer galleries={galleries} />
        </div>
      </section>
    </>
  );
}
