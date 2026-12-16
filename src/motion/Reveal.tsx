"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode, CSSProperties } from "react";
import type { RevealPreset } from "@/theme/types";
import { EASE, revealPoses } from "./presets";

export interface RevealProps {
  preset?: RevealPreset;
  delay?: number;
  duration?: number;
  /** Seconds between direct children when they are wrapped in <RevealItem>. */
  stagger?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  as?: "div" | "section" | "li" | "span" | "figure" | "header";
}

export function Reveal({
  preset = "fade-up",
  delay = 0,
  duration = 0.9,
  stagger = 0,
  className,
  style,
  children,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  if (reduce || preset === "none") {
    return (
      <Comp className={className} style={style}>
        {children}
      </Comp>
    );
  }
  const pose = revealPoses[preset];
  return (
    <Comp
      className={className}
      style={style}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: pose.hidden,
        shown: {
          ...pose.shown,
          transition: { duration, delay, ease: EASE, staggerChildren: stagger, delayChildren: delay },
        },
      }}
    >
      {children}
    </Comp>
  );
}

/** Child of a staggered <Reveal>; inherits the parent's preset. */
export function RevealItem({
  preset = "fade-up",
  className,
  children,
  style,
}: {
  preset?: RevealPreset;
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  if (reduce || preset === "none") return <div className={className} style={style}>{children}</div>;
  const pose = revealPoses[preset];
  return (
    <motion.div
      className={className}
      style={style}
      variants={{ hidden: pose.hidden, shown: { ...pose.shown, transition: { duration: 0.8, ease: EASE } } }}
    >
      {children}
    </motion.div>
  );
}
