import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDivisionBySlug } from "@/lib/public-data";
import { KineticText } from "@/components/ui/KineticText";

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
      <section className="relative overflow-hidden pt-32 pb-12 text-stage-950 sm:pt-36 sm:pb-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/struktur"
              className="group inline-flex items-center gap-2 rounded-xl border-2 border-stage-950 bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:shadow-[4px_4px_0px_#090514]"
            >
              <ArrowLeft className="h-4 w-4 text-brand-600 transition-transform group-hover:-translate-x-1 group-hover:text-white" />
              <span>Kembali ke Semua Divisi</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div
              className={
                division.coverImageUrl ? "lg:col-span-7" : "lg:col-span-9"
              }
            >
              <h1 className="font-display text-3xl font-black uppercase tracking-tight text-stage-950 sm:text-5xl">
                <KineticText text={division.name} />
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base font-semibold leading-relaxed text-slate-600">
                {division.description}
              </p>
            </div>

            {division.coverImageUrl ? (
              <div className="flex justify-center lg:col-span-5 lg:justify-end">
                <div className="group relative aspect-[4/3] w-full max-w-sm overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#6d28d9]">
                  <Image
                    src={division.coverImageUrl}
                    alt={division.name}
                    fill
                    priority
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            ) : (
              <div className="hidden lg:col-span-3 lg:flex lg:justify-end">
                <div className="rounded-3xl border-2 border-stage-950 bg-brand-600 px-6 py-4 text-center transition-all hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#090514]">
                  <span className="block font-display text-3xl font-black text-white">
                    {members.length}
                  </span>
                  <span className="mt-1 block font-mono text-xs font-extrabold uppercase tracking-wider text-brand-100">
                    Total Anggota
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="min-h-screen py-10 pb-20 sm:py-14 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {members.length > 0 ? (
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1.5 hover:shadow-[7px_7px_0px_#6d28d9]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden border-b-2 border-stage-950 bg-brand-100">
                    {member.imageUrl ? (
                      <Image
                        src={member.imageUrl}
                        alt={member.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 20vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-200 via-brand-100 to-white font-display text-5xl font-black text-brand-600">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="bg-white p-4">
                    <h3 className="line-clamp-1 font-display text-sm sm:text-base font-black tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                      {member.name}
                    </h3>
                    <span className="mt-1.5 inline-block max-w-full truncate rounded-lg border border-stage-950 bg-brand-50 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                      {member.position}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-stage-950 bg-white p-12 text-center text-slate-600 transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_#090514]">
              <p className="text-sm font-bold">
                Belum ada anggota terdaftar di divisi {division.name}.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
