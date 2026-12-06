"use client";

import { motion } from "motion/react";

interface AnimatedContentProps {
  children: React.ReactNode;
  distance?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  delay?: number;
  duration?: number;
  scale?: number;
  className?: string;
}

export function AnimatedContent({
  children,
  distance = 26,
  direction = "vertical",
  reverse = false,
  delay = 0,
  duration = 0.5,
  scale = 0.98,
  className = "",
}: AnimatedContentProps) {
  const offset = reverse ? -distance : distance;
  const initialOffset =
    direction === "horizontal" ? { x: offset, y: 0 } : { x: 0, y: offset };

  return (
    <motion.div
      initial={{ opacity: 0, scale, ...initialOffset }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        type: "spring",
        stiffness: 220,
        damping: 24,
        delay,
        duration,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
