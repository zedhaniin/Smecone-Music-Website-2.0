"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";

interface CodeSlotsProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  ariaLabel?: string;
}

export function CodeSlots({
  value,
  onChange,
  length = 6,
  disabled = false,
  ariaLabel = "One-time code",
}: CodeSlotsProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  function updateAt(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    const next = [...digits];

    if (!clean) {
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, length).split("");
      chars.forEach((char, offset) => {
        if (index + offset < length) {
          next[index + offset] = char;
        }
      });
      onChange(next.join(""));
      const nextFocus = Math.min(length - 1, index + chars.length);
      inputsRef.current[nextFocus]?.focus();
      return;
    }

    next[index] = clean;
    onChange(next.join(""));
    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="grid grid-cols-6 gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => {
        const filled = Boolean(digit);
        return (
          <div key={index} className="relative h-14 sm:h-16">
            <input
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={length}
              disabled={disabled}
              value={digit}
              onChange={(e) => updateAt(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              aria-label={`Digit ${index + 1}`}
              className={`peer h-full w-full rounded-2xl border-2 border-stage-950 text-center font-mono text-transparent caret-brand-600 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] focus:-translate-x-0.5 focus:-translate-y-0.5 focus:border-brand-600 focus:bg-brand-50 focus:shadow-[4px_4px_0px_#6d28d9] focus:outline-none ${
                filled ? "bg-brand-50" : "bg-white"
              }`}
            />

            {/* Animated Rolling Slot Digit */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                {filled ? (
                  <motion.span
                    key={`${index}-${digit}`}
                    initial={{ y: 20, opacity: 0, scale: 0.7 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: -20, opacity: 0, scale: 0.7 }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 22,
                      delay: index * 0.02,
                    }}
                    className="font-mono text-2xl font-black text-stage-950"
                  >
                    {digit}
                  </motion.span>
                ) : (
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                )}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}
