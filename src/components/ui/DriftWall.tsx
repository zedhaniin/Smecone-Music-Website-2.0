"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface DriftWallItem {
  id: number | string;
  title: string;
  slug: string;
  subtitle?: string | null;
  imageUrl: string;
}

export function DriftWall({ items }: { items: DriftWallItem[] }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [paused, setPaused] = useState(false);

  if (items.length === 0) return null;

  // Build 4 rich staggered columns cycling cleanly through available items
  const columns = [0, 1, 2, 3].map((colIdx) => {
    const colItems: DriftWallItem[] = [];
    for (let i = 0; i < Math.max(4, items.length); i++) {
      colItems.push(items[(i + colIdx) % items.length]);
    }
    return [...colItems, ...colItems];
  });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x: nx, y: ny });
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setPointer({ x: 0, y: 0 });
      }}
      className="relative h-[460px] sm:h-[520px] w-full overflow-hidden rounded-[2rem] border-2 border-stage-950 bg-stage-950 shadow-[8px_8px_0px_#5b21b6]"
      style={{ perspective: "1200px" }}
    >
      {/* Subtle Top & Bottom Stage Vignette */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-stage-950 via-stage-950/60 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-stage-950 via-stage-950/75 to-transparent" />

      {/* Helper Pill Overlay */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-30 flex items-center gap-2 rounded-full border border-white/20 bg-stage-950/90 px-3.5 py-1.5 text-[11px] font-bold text-brand-200 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-brand-400 animate-pulse" />
        <span>Arahkan kursor & klik kartu untuk melihat detail album</span>
      </div>

      {/* 3D Tilted Wall */}
      <div
        className="grid h-full grid-cols-2 gap-4 px-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5 sm:px-6 transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${10 + pointer.y * -6}deg) rotateY(${-8 + pointer.x * 8}deg) rotateZ(-4deg) scale(1.12)`,
          transformStyle: "preserve-3d",
        }}
      >
        {columns.map((colItems, colIdx) => {
          const isReverse = colIdx % 2 === 1;
          return (
            <div
              key={colIdx}
              className={`flex flex-col gap-4 ${
                colIdx === 2 ? "hidden sm:flex" : ""
              } ${colIdx === 3 ? "hidden lg:flex" : ""}`}
            >
              <div
                className={`flex flex-col gap-4 ${
                  isReverse ? "animate-drift-down" : "animate-drift-up"
                }`}
                style={{
                  animationPlayState: paused ? "paused" : "running",
                }}
              >
                {colItems.map((item, itemIdx) => (
                  <Link
                    key={`${colIdx}-${item.id}-${itemIdx}`}
                    href={`/gallery/${item.slug}`}
                    className="group relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl border-2 border-white/15 bg-stage-900 shadow-lg transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:scale-[1.06] hover:border-brand-300 hover:shadow-[6px_6px_0px_#7c3aed]"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 45vw, 24vw"
                      className="object-cover grayscale-[20%] transition-all duration-500 group-hover:grayscale-0 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stage-950/90 via-stage-950/20 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5">
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-xs sm:text-sm font-extrabold text-white">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="line-clamp-1 text-[10px] font-medium text-brand-200">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-stage-950 bg-white text-stage-950 transition-transform group-hover:bg-brand-500 group-hover:text-white group-hover:rotate-12">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
