"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

interface RotatingTextProps {
  texts: string[];
  fontClasses?: string[];
  rotationInterval?: number;
  staggerDuration?: number;
  pauseOnHover?: boolean;
  mainClassName?: string;
  splitLevelClassName?: string;
  elementLevelClassName?: string;
}

export function RotatingText({
  texts,
  fontClasses,
  rotationInterval = 2200,
  staggerDuration = 0.02,
  pauseOnHover = true,
  mainClassName = "",
  splitLevelClassName = "",
  elementLevelClassName = "",
}: RotatingTextProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const isFontMode = Boolean(fontClasses && fontClasses.length > 0);
  const cycleCount = isFontMode ? fontClasses!.length : texts.length;

  useEffect(() => {
    if (cycleCount <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % cycleCount);
    }, rotationInterval);
    return () => clearInterval(timer);
  }, [cycleCount, rotationInterval, paused]);

  const currentText = texts[index % texts.length] ?? "";
  const activeFontClass = isFontMode
    ? fontClasses![index % fontClasses!.length]
    : "";

  // Phrase-level crisp transition when cycling fonts on identical text so letters never slice mid-swap
  if (isFontMode) {
    return (
      <span
        onMouseEnter={() => pauseOnHover && setPaused(true)}
        onMouseLeave={() => pauseOnHover && setPaused(false)}
        className={`relative inline-flex items-center overflow-hidden px-1 ${mainClassName}`}
      >
        <span className="sr-only">{currentText}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={index}
            aria-hidden="true"
            initial={{ y: 6, opacity: 0.55, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -6, opacity: 0.55, scale: 0.98 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className={`inline-block whitespace-nowrap ${activeFontClass} ${splitLevelClassName}`}
          >
            {currentText}
          </motion.span>
        </AnimatePresence>
      </span>
    );
  }

  const characters = Array.from(currentText);

  return (
    <span
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
      className={`relative inline-flex flex-wrap items-center overflow-hidden ${mainClassName}`}
    >
      <span className="sr-only">{currentText}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={`${index}-${currentText}`}
          aria-hidden="true"
          className={`inline-flex flex-wrap ${splitLevelClassName}`}
        >
          {characters.map((char, charIdx) => (
            <motion.span
              key={`${index}-${charIdx}`}
              initial={{ y: "90%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{
                type: "spring",
                damping: 24,
                stiffness: 340,
                delay: charIdx * staggerDuration,
              }}
              className={`inline-block ${elementLevelClassName}`}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
