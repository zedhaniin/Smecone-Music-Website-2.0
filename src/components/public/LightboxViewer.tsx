"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

export interface LightboxPhoto {
  id: number | string;
  imageUrl: string;
  caption: string | null;
}

export function LightboxViewer({
  photos,
  albumTitle,
}: {
  photos: LightboxPhoto[];
  albumTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((curr) =>
      curr === null ? null : (curr - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const next = useCallback(() => {
    setActiveIndex((curr) =>
      curr === null ? null : (curr + 1) % photos.length
    );
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, prev, next]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, idx) => (
          <motion.button
            key={photo.id}
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.35, delay: (idx % 6) * 0.04 }}
            onClick={() => setActiveIndex(idx)}
            className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-2 border-stage-950 bg-stage-950 text-left transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[7px_7px_0px_#6d28d9] focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <Image
              src={photo.imageUrl}
              alt={photo.caption || `${albumTitle} #${idx + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stage-950/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-stage-950 bg-white text-stage-950 opacity-0 transition group-hover:opacity-100">
              <Expand className="h-4 w-4" />
            </div>
            {photo.caption && (
              <div className="absolute bottom-0 inset-x-0 p-4 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <p className="text-xs font-extrabold text-white">
                  {photo.caption}
                </p>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Fullscreen Lightbox 2.0 */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-stage-950/95 p-4 sm:p-6 backdrop-blur-xl text-white"
          >
            {/* Top Toolbar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between"
            >
              <div>
                <p className="font-mono text-xs font-extrabold uppercase tracking-widest text-brand-300">
                  {albumTitle}
                </p>
                <p className="font-mono text-xs text-slate-300">
                  Foto {activeIndex + 1} / {photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Tutup Lightbox"
                className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white bg-brand-600 text-white shadow-[3px_3px_0px_#090514] transition hover:bg-white hover:text-stage-950"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main Image Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative mx-auto my-4 flex h-[64vh] w-full max-w-5xl items-center justify-center"
            >
              <button
                type="button"
                onClick={prev}
                aria-label="Foto sebelumnya"
                className="absolute left-2 sm:left-4 z-20 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white bg-stage-900 text-white shadow-[3px_3px_0px_#6d28d9] transition hover:bg-brand-600"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="relative h-full w-full"
              >
                <Image
                  src={activePhoto.imageUrl}
                  alt={activePhoto.caption || albumTitle}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </motion.div>

              <button
                type="button"
                onClick={next}
                aria-label="Foto berikutnya"
                className="absolute right-2 sm:right-4 z-20 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white bg-stage-900 text-white shadow-[3px_3px_0px_#6d28d9] transition hover:bg-brand-600"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            {/* Caption & Thumbnail Strip */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-4xl flex-col items-center gap-3"
            >
              {activePhoto.caption && (
                <p className="text-center text-sm font-semibold text-slate-200">
                  {activePhoto.caption}
                </p>
              )}

              <div className="flex max-w-full items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {photos.map((thumb, idx) => (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === activeIndex
                        ? "border-brand-400 scale-105"
                        : "border-transparent opacity-50 hover:opacity-85"
                    }`}
                  >
                    <Image
                      src={thumb.imageUrl}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
