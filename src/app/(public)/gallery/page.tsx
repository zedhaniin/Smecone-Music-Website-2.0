import type { Metadata } from "next";
import { getAllGalleriesWithCounts } from "@/lib/public-data";
import { GalleryExplorer } from "@/components/public/GalleryExplorer";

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
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-stage-950 pt-32 pb-20 text-white sm:pt-40 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="stage-noise pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Galeri Kegiatan
          </h1>
          <p className="mt-4 text-base sm:text-lg font-medium leading-relaxed text-slate-300">
            Dokumentasi momen berharga, penampilan panggung, konser, sesi
            latihan, dan kegiatan seru Smecone Music.
          </p>
        </div>
      </section>

      <section className="min-h-screen bg-slate-50/80 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryExplorer galleries={galleries} />
        </div>
      </section>
    </>
  );
}
