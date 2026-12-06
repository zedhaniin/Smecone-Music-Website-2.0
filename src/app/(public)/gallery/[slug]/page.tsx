import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { getGalleryBySlug } from "@/lib/public-data";
import { LightboxViewer } from "@/components/public/LightboxViewer";

export const dynamic = "force-dynamic";

function formatDateId(date: Date | string | null): string {
  if (!date) return "Resmi";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Resmi";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getGalleryBySlug(slug);
  return {
    title: data
      ? `${data.gallery.title} - Dokumentasi`
      : "Galeri Tidak Ditemukan",
  };
}

export default async function GalleryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getGalleryBySlug(slug);

  if (!data) {
    notFound();
  }

  const { gallery, photos, otherGalleries } = data;
  const displayPhotos =
    photos.length > 0
      ? photos.map((p) => ({
          id: p.id,
          imageUrl: p.imageUrl,
          caption: p.caption,
        }))
      : [
          {
            id: `cover-${gallery.id}`,
            imageUrl: gallery.imageUrl,
            caption: gallery.title,
          },
        ];

  return (
    <>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-stage-950 pt-32 pb-24 text-white sm:pt-36 sm:pb-28">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/gallery"
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Kembali ke Galeri</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-display text-3xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {gallery.title}
              </h1>
              <p className="mt-5 max-w-xl text-sm sm:text-base lg:text-lg font-medium leading-relaxed text-brand-100/90">
                {gallery.description ||
                  "Dokumentasi visual panggung musik, konser festival, dan momen kolaborasi personil Smecone Music."}
              </p>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-[2.5rem] border-4 border-white/20 bg-slate-900 shadow-2xl shadow-black/40">
                <Image
                  src={gallery.imageUrl}
                  alt={gallery.title}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content with Floating Stats Capsule */}
      <section className="relative min-h-screen bg-white pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Floating Info Capsule */}
          <div className="relative z-30 -translate-y-1/2 mb-4 sm:mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex-1 overflow-hidden rounded-2xl sm:rounded-[2.5rem] border border-slate-200/90 bg-white p-4 sm:p-7 shadow-xl shadow-brand-950/10">
                <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
                  <div className="flex flex-col items-center justify-center px-2">
                    <span className="text-xs sm:text-2xl lg:text-3xl font-black tracking-tight text-brand-600">
                      {formatDateId(gallery.eventDate)}
                    </span>
                    <span className="mt-1 text-[9px] sm:text-xs font-bold uppercase tracking-wider text-slate-800">
                      Tanggal Pelaksanaan
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2">
                    <span className="text-xs sm:text-2xl lg:text-3xl font-black tracking-tight text-slate-900">
                      {String(displayPhotos.length).padStart(2, "0")} Foto
                    </span>
                    <span className="mt-1 text-[9px] sm:text-xs font-bold uppercase tracking-wider text-slate-800">
                      Dokumentasi
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2">
                    <span className="line-clamp-1 text-xs sm:text-base lg:text-lg font-black tracking-tight text-slate-900">
                      {gallery.location || "SMK Negeri 1 Purwokerto"}
                    </span>
                    <span className="mt-1 text-[9px] sm:text-xs font-bold uppercase tracking-wider text-slate-800">
                      Lokasi Kegiatan
                    </span>
                  </div>
                </div>
              </div>

              <a
                href="#photo-grid"
                aria-label="Scroll ke daftar foto"
                className="flex h-11 w-11 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-xl shadow-brand-600/35 transition hover:scale-110 hover:bg-brand-700"
              >
                <ArrowDown className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Photo Grid with Lightbox */}
          <div id="photo-grid" className="pt-4">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Koleksi Foto Dokumentasi
              </h2>
              <span className="text-xs font-bold text-slate-500">
                Klik foto untuk membuka Lightbox Viewer
              </span>
            </div>

            <LightboxViewer
              photos={displayPhotos}
              albumTitle={gallery.title}
            />
          </div>

          {/* Other Albums */}
          {otherGalleries.length > 0 && (
            <div className="mt-20 border-t border-slate-100 pt-14">
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                Album Dokumentasi Lainnya
              </h3>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {otherGalleries.map((other) => (
                  <Link
                    key={other.id}
                    href={`/gallery/${other.slug}`}
                    className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                      <Image
                        src={other.imageUrl}
                        alt={other.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <h4 className="font-extrabold text-slate-900 group-hover:text-brand-600">
                        {other.title}
                      </h4>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {Math.max(1, Number(other.photosCount))} Foto
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
