"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Maximize2, Sparkles, X } from "lucide-react";
import { InstagramIcon, YoutubeIcon } from "@/components/ui/BrandIcons";
import { fireSmeconeConfetti } from "@/components/ui/Confetti";
import { extractInstagramEmbedPath, extractYoutubeId } from "@/lib/embed";

export interface ShowcaseItem {
  id: number;
  title: string;
  description: string | null;
  embedType: "youtube" | "instagram";
  embedUrl: string;
}

export function StageShowcaseGrid({
  showcases,
  showFilters = false,
}: {
  showcases: ShowcaseItem[];
  showFilters?: boolean;
}) {
  const [filter, setFilter] = useState<"all" | "youtube" | "instagram">("all");
  const [activeItem, setActiveItem] = useState<ShowcaseItem | null>(null);

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem]);

  const filtered = showcases.filter((item) =>
    filter === "all" ? true : item.embedType === filter
  );

  return (
    <>
      {showFilters && (
        <div className="mb-8 flex flex-wrap items-center gap-2.5">
          {[
            { key: "all", label: `Semua (${showcases.length})` },
            {
              key: "youtube",
              label: `YouTube (${
                showcases.filter((s) => s.embedType === "youtube").length
              })`,
            },
            {
              key: "instagram",
              label: `Instagram (${
                showcases.filter((s) => s.embedType === "instagram").length
              })`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() =>
                setFilter(tab.key as "all" | "youtube" | "instagram")
              }
              className={`rounded-xl border-2 border-stage-950 px-4 py-2 text-xs font-black transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] ${
                filter === tab.key
                  ? "bg-brand-600 text-white"
                  : "bg-white text-stage-950 hover:bg-brand-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const ytId =
            item.embedType === "youtube"
              ? extractYoutubeId(item.embedUrl)
              : null;
          const igPath =
            item.embedType === "instagram"
              ? extractInstagramEmbedPath(item.embedUrl)
              : null;

          return (
            <div
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-stage-950 bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1.5 hover:shadow-[7px_7px_0px_#6d28d9]"
            >
              {/* Direct Embedded Media Container */}
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b-2 border-stage-950 bg-stage-950">
                {item.embedType === "youtube" && ytId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}`}
                    title={item.title}
                    className="absolute inset-0 h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : item.embedType === "instagram" && igPath ? (
                  <iframe
                    src={`https://www.instagram.com/${igPath}/embed`}
                    title={item.title}
                    className="absolute -top-[52px] left-0 h-[calc(100%+56px)] w-full border-0 bg-white"
                    scrolling="no"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">
                    Pratinjau tidak tersedia
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-lg font-black leading-snug tracking-tight text-stage-950 group-hover:text-brand-600 transition-colors">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t-2 border-stage-950/10 pt-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      fireSmeconeConfetti({
                        particleCount: 40,
                        origin: {
                          x: (rect.left + rect.width / 2) / window.innerWidth,
                          y: (rect.top + rect.height / 2) / window.innerHeight,
                        },
                      });
                    }}
                    title="Apresiasi karya!"
                    className={`inline-flex items-center gap-1.5 rounded-lg border border-stage-950 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider transition hover:-translate-y-0.5 ${
                      item.embedType === "youtube"
                        ? "bg-red-50 text-red-700"
                        : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    {item.embedType === "youtube" ? (
                      <>
                        <YoutubeIcon className="h-3.5 w-3.5" />
                        <span>YouTube</span>
                      </>
                    ) : (
                      <>
                        <InstagramIcon className="h-3.5 w-3.5" />
                        <span>Instagram</span>
                      </>
                    )}
                    <Sparkles className="h-3 w-3 opacity-70" />
                  </button>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stage-950 bg-stage-950 px-2.5 py-1 text-xs font-extrabold text-white transition hover:bg-brand-600"
                      title="Perbesar di Modal"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Fokus</span>
                    </button>

                    <a
                      href={item.embedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-stage-950 bg-white px-2.5 py-1 text-xs font-extrabold text-stage-950 transition hover:bg-brand-50"
                    >
                      <span>Buka</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Focus Theater Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stage-950/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-white bg-stage-900 text-white shadow-[8px_8px_0px_#6d28d9]"
            >
              <div className="flex items-center justify-between border-b-2 border-white/15 px-6 py-4">
                <div className="min-w-0 pr-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-300">
                    Stage Theater •{" "}
                    {activeItem.embedType === "youtube"
                      ? "YouTube"
                      : "Instagram"}
                  </p>
                  <h3 className="truncate font-display text-base sm:text-lg font-black text-white">
                    {activeItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Tutup Player"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-brand-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative aspect-[16/9] w-full bg-black">
                {activeItem.embedType === "youtube" &&
                extractYoutubeId(activeItem.embedUrl) ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${extractYoutubeId(
                      activeItem.embedUrl
                    )}?autoplay=1`}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : activeItem.embedType === "instagram" &&
                  extractInstagramEmbedPath(activeItem.embedUrl) ? (
                  <iframe
                    src={`https://www.instagram.com/${extractInstagramEmbedPath(
                      activeItem.embedUrl
                    )}/embed`}
                    className="h-full w-full border-0 bg-white"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-center">
                    <a
                      href={activeItem.embedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border-2 border-white bg-brand-600 px-5 py-3 text-sm font-extrabold text-white"
                    >
                      Buka Konten di Tab Baru
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
