"use client";

import { useState } from "react";

interface KineticTextProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

export function KineticText({
  text,
  className = "",
  as: Tag = "span",
}: KineticTextProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const words = text.split(" ");
  let globalIndex = 0;

  return (
    <Tag
      className={`inline-block select-none ${className}`}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {words.map((word, wordIdx) => (
        <span key={wordIdx} className="inline-block whitespace-nowrap">
          {word.split("").map((char) => {
            const idx = globalIndex++;
            const distance =
              hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);

            let weightClass = "";
            let transformClass = "";
            if (distance === 0) {
              weightClass = "font-black scale-110";
              transformClass = "-translate-y-1";
            } else if (distance === 1) {
              weightClass = "font-extrabold";
              transformClass = "-translate-y-0.5";
            } else if (distance === 2) {
              weightClass = "font-bold";
            }

            return (
              <span
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                className={`inline-block transition-all duration-200 ease-out will-change-transform ${weightClass} ${transformClass}`}
              >
                {char}
              </span>
            );
          })}
          {wordIdx < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}
