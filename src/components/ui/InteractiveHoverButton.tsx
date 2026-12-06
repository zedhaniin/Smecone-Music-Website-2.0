"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fireSmeconeConfetti } from "@/components/ui/Confetti";

type Variant = "primary" | "white" | "dark";

interface InteractiveHoverButtonProps {
  children: React.ReactNode;
  href?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  confettiOnClick?: boolean;
  variant?: Variant;
  className?: string;
  showArrow?: boolean;
  showDot?: boolean;
}

const VARIANT_CLASSES: Record<
  Variant,
  {
    base: string;
    dot: string;
    hoverText: string;
  }
> = {
  primary: {
    base: "bg-brand-600 text-white border-stage-950 hover:shadow-[5px_5px_0px_#090514]",
    dot: "bg-white",
    hoverText: "text-stage-950",
  },
  white: {
    base: "bg-white text-stage-950 border-stage-950 hover:shadow-[5px_5px_0px_#6d28d9]",
    dot: "bg-stage-950",
    hoverText: "text-white",
  },
  dark: {
    base: "bg-stage-950 text-white border-stage-950 hover:shadow-[5px_5px_0px_#6d28d9]",
    dot: "bg-brand-600",
    hoverText: "text-white",
  },
};

export function InteractiveHoverButton({
  children,
  href,
  external = false,
  type = "button",
  disabled = false,
  onClick,
  confettiOnClick = false,
  variant = "primary",
  className = "",
  showArrow = true,
  showDot = false,
}: InteractiveHoverButtonProps) {
  const theme = VARIANT_CLASSES[variant];
  const sharedClass = `group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 px-6 py-3.5 text-sm font-extrabold tracking-tight transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-60 ${theme.base} ${className}`;

  function handleAction(e: React.MouseEvent<HTMLElement>) {
    if (confettiOnClick) {
      const rect = e.currentTarget.getBoundingClientRect();
      fireSmeconeConfetti({
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
      });
    }
    onClick?.();
  }

  const innerContent = (
    <>
      {showDot ? (
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-[110] ${theme.dot}`}
          />
          <span className="inline-flex items-center gap-2 transition-all duration-300 group-hover:translate-x-10 group-hover:opacity-0">
            {children}
          </span>
        </div>
      ) : (
        <>
          <span
            className={`pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-300 group-hover:translate-x-0 ${theme.dot}`}
          />
          <span className="relative z-10 inline-flex items-center gap-2 transition-all duration-300 group-hover:translate-x-10 group-hover:opacity-0">
            {children}
          </span>
        </>
      )}

      <div
        className={`absolute inset-0 z-10 flex -translate-x-8 items-center justify-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 ${theme.hoverText}`}
      >
        <span className="inline-flex items-center gap-2">{children}</span>
        {showArrow && <ArrowRight className="h-4 w-4 shrink-0" />}
      </div>
    </>
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleAction}
          className={sharedClass}
        >
          {innerContent}
        </a>
      );
    }
    return (
      <Link href={href} onClick={handleAction} className={sharedClass}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleAction}
      className={sharedClass}
    >
      {innerContent}
    </button>
  );
}
