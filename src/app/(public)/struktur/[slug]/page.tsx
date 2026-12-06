import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDivisionBySlug } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getDivisionBySlug(slug);
  return {
    title: data ? data.division.name : "Divisi Tidak Ditemukan",
  };
}

export default async function StrukturDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getDivisionBySlug(slug);

  if (!data) {
    notFound();
  }

  const { division, members } = data;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-stage-950 pt-32 pb-20 text-white sm:pt-36 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/struktur"
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4 text-brand-300 transition-transform group-hover:-translate-x-1" />
              <span>Kembali ke Semua Divisi</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div
              className={
                division.coverImageUrl ? "lg:col-span-7" : "lg:col-span-9"
              }
            >
              <span className="inline-flex rounded-full border border-brand-400/30 bg-brand-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-200">
                {division.category}
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
                {division.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base font-medium leading-relaxed text-slate-300">
                {division.description}
              </p>
            </div>

            {division.coverImageUrl ? (
              <div className="flex justify-center lg:col-span-5 lg:justify-end">
                <div className="relative aspect-[4/3] w-full max-w-sm overflow-hidden rounded-[2rem] border-4 border-white/20 bg-slate-900 shadow-2xl">
                  <Image
                    src={division.coverImageUrl}
                    alt={division.name}
                    fill
                    priority
                    className="object-cover"
                  />
                </div>
              </div>
            ) : (
              <div className="hidden lg:col-span-3 lg:flex lg:justify-end">
                <div className="rounded-2xl border border-brand-800 bg-brand-900/80 px-6 py-4 text-center">
                  <span className="block text-3xl font-extrabold text-white">
                    {members.length}
                  </span>
                  <span className="mt-1 block text-xs font-extrabold uppercase tracking-wider text-brand-300">
                    Total Anggota
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="min-h-screen bg-slate-50/80 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {members.length > 0 ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="group relative overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-2.5 hover:shadow-2xl hover:shadow-brand-500/25"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-brand-100">
                    {member.imageUrl ? (
                      <Image
                        src={member.imageUrl}
                        alt={member.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 20vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-200 via-brand-100 to-brand-50 text-5xl font-extrabold text-brand-400">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/95 via-brand-950/65 to-transparent px-4 pb-4 pt-12">
                    <h3 className="line-clamp-1 text-sm font-extrabold tracking-tight text-white">
                      {member.name}
                    </h3>
                    <span className="mt-1 inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold text-white/95 backdrop-blur-sm">
                      {member.position}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-500">
              <p className="text-sm font-semibold">
                Belum ada anggota terdaftar di divisi {division.name}.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
