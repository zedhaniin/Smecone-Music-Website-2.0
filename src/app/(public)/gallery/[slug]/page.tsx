import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { getGalleryBySlug } from "@/lib/public-data";
import { LightboxViewer } from "@/components/public/LightboxViewer";
import { KineticText } from "@/components/ui/KineticText";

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
      <section className="relative overflow-hidden pt-32 pb-16 text-stage-950 sm:pt-36 sm:pb-20">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/gallery"
              className="group inline-flex items-center gap-2 rounded-xl border-2 border-stage-950 bg-white px-4 py-2 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:shadow-[4px_4px_0px_#090514]"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Kembali ke Galeri</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-display text-3xl font-black leading-[1.1] tracking-tight text-stage-950 sm:text-5xl lg:text-6xl">
                <KineticText text={gallery.title} />
              </h1>
              <p className="mt-5 max-w-xl text-sm sm:text-base lg:text-lg font-semibold leading-relaxed text-slate-600">
                {gallery.description ||
                  "Dokumentasi visual panggung musik, konser festival, dan momen kolaborasi personil Smecone Music."}
              </p>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="group relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#6d28d9]">
                <Image
                  src={gallery.imageUrl}
                  alt={gallery.title}
                  fill
                  priority
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="relative min-h-screen pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Info Capsule */}
          <div className="mb-10 flex items-center gap-3 sm:gap-4">
            <div className="flex-1 overflow-hidden rounded-3xl border-2 border-stage-950 bg-white p-4 sm:p-7 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#090514]">
              <div className="grid grid-cols-3 divide-x-2 divide-stage-950/15 text-center">
                <div className="flex flex-col items-center justify-center px-2">
                  <span className="font-display text-xs sm:text-2xl lg:text-3xl font-black tracking-tight text-brand-600">
                    {formatDateId(gallery.eventDate)}
                  </span>
                  <span className="mt-1 text-[9px] sm:text-xs font-black uppercase tracking-wider text-stage-950">
                    Tanggal Pelaksanaan
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center px-2">
                  <span className="font-display text-xs sm:text-2xl lg:text-3xl font-black tracking-tight text-stage-950">
                    {String(displayPhotos.length).padStart(2, "0")} Foto
                  </span>
                  <span className="mt-1 text-[9px] sm:text-xs font-black uppercase tracking-wider text-stage-950">
                    Dokumentasi
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center px-2">
                  <span className="line-clamp-1 font-display text-xs sm:text-base lg:text-lg font-black tracking-tight text-stage-950">
                    {gallery.location || "SMK Negeri 1 Purwokerto"}
                  </span>
                  <span className="mt-1 text-[9px] sm:text-xs font-black uppercase tracking-wider text-stage-950">
                    Lokasi Kegiatan
                  </span>
                </div>
              </div>
            </div>

            <a
              href="#photo-grid"
              aria-label="Scroll ke daftar foto"
              className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-stage-950 bg-brand-600 text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-stage-950 hover:shadow-[4px_4px_0px_#6d28d9]"
            >
              <ArrowDown className="h-5 w-5" />
            </a>
          </div>

          {/* Photo Grid with Lightbox */}
          <div id="photo-grid" className="pt-2">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-black text-stage-950">
                Koleksi Foto Dokumentasi
              </h2>
              <span className="rounded-lg border-2 border-stage-950 bg-white px-3 py-1 font-mono text-xs font-bold text-stage-950">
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
            <div className="mt-20 pt-10">
              <h3 className="font-display text-2xl font-black text-stage-950">
                Album Dokumentasi Lainnya
              </h3>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {otherGalleries.map((other) => (
                  <Link
                    key={other.id}
                    href={`/gallery/${other.slug}`}
                    className="group overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1.5 hover:shadow-[7px_7px_0px_#6d28d9]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-stage-950 bg-stage-950">
                      <Image
                        src={other.imageUrl}
                        alt={other.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <h4 className="font-display font-black text-stage-950 group-hover:text-brand-600">
                        {other.title}
                      </h4>
                      <p className="mt-1 font-mono text-xs font-bold text-brand-700">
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
