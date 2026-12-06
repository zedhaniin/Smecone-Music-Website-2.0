"use client";

import { useEffect } from "react";
import confetti, { type Options } from "canvas-confetti";

const SMECONE_COLORS = ["#6d28d9", "#8b5cf6", "#c4b5fd", "#090514", "#ffffff"];

export function fireSmeconeConfetti(overrides?: Options) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  confetti({
    particleCount: 70,
    spread: 72,
    origin: { y: 0.62 },
    colors: SMECONE_COLORS,
    ...overrides,
  });
}

export function fireCelebrationSideCannons() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  confetti({
    particleCount: 45,
    angle: 60,
    spread: 55,
    origin: { x: 0, y: 0.65 },
    colors: SMECONE_COLORS,
  });
  confetti({
    particleCount: 45,
    angle: 120,
    spread: 55,
    origin: { x: 1, y: 0.65 },
    colors: SMECONE_COLORS,
  });
}

export function ConfettiButton({
  children,
  className = "",
  onClick,
  options,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  options?: Options;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (rect.left + rect.width / 2) / window.innerWidth;
        const y = (rect.top + rect.height / 2) / window.innerHeight;
        fireSmeconeConfetti({ origin: { x, y }, ...options });
        onClick?.();
      }}
      className={className}
    >
      {children}
    </button>
  );
}

export function ConfettiOnTrigger({ active }: { active: boolean }) {
  useEffect(() => {
    if (!active) return;
    fireCelebrationSideCannons();
  }, [active]);

  return null;
}
