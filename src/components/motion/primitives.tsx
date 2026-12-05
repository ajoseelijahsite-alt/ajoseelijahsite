"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Fade and rise into view once. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  amount = 0.25,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  amount?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked line-by-line headline reveal. The in-view trigger sits on the
 * unclipped wrapper (a clipped child never "intersects"), and each line
 * slides up out of its own overflow mask.
 */
export function SplitLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  accentLast = false,
  accentClassName = "",
  onMount = false,
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  accentLast?: boolean;
  accentClassName?: string;
  onMount?: boolean;
}) {
  const reduce = useReducedMotion();
  const accent = (i: number) => (accentLast && i === lines.length - 1 ? accentClassName : "");
  if (reduce) {
    return (
      <span className={`block ${className ?? ""}`}>
        {lines.map((line, i) => (
          <span key={`${line}-${i}`} className={`block pb-[0.08em] ${lineClassName ?? ""} ${accent(i)}`}>
            {line}
          </span>
        ))}
      </span>
    );
  }
  const trigger = onMount
    ? { animate: "show" as const }
    : { whileInView: "show" as const, viewport: { once: true, amount: 0.15 } };
  return (
    <motion.span
      className={`block ${className ?? ""}`}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: delay } } }}
    >
      {lines.map((line, i) => (
        <span key={`${line}-${i}`} className={`block overflow-hidden pb-[0.08em] ${lineClassName ?? ""}`}>
          <motion.span
            className={`block ${accent(i)}`}
            variants={{ hidden: { y: "112%" }, show: { y: "0%", transition: { duration: 1.05, ease: EASE } } }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

function ScrollWord({
  word,
  progress,
  range,
  highlight,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlight: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={highlight ? "text-coral" : undefined}>
      {word}{" "}
    </motion.span>
  );
}

/** Words light up one by one as the paragraph scrolls through the viewport. */
export function ScrollWords({ text, highlight, className }: { text: string; highlight?: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(/\s+/).filter(Boolean);
  const highlightWords = new Set<number>();
  if (highlight) {
    const start = text.indexOf(highlight);
    if (start >= 0) {
      const before = text.slice(0, start).split(/\s+/).filter(Boolean).length;
      const count = highlight.split(/\s+/).filter(Boolean).length;
      for (let i = before; i < before + count; i++) highlightWords.add(i);
    }
  }
  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {words.map((w, i) => (
          <span key={i} className={highlightWords.has(i) ? "text-coral" : undefined}>
            {w}{" "}
          </span>
        ))}
      </p>
    );
  }
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrollWord
          key={i}
          word={w}
          progress={scrollYProgress}
          range={[i / words.length, (i + 1) / words.length]}
          highlight={highlightWords.has(i)}
        />
      ))}
    </p>
  );
}

/** Pulls its child gently toward the cursor. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });
  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className ?? ""}`}
      style={reduce ? undefined : { x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** Counts up to the number inside a label such as "15,000+" when it scrolls into view. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const match = value.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);

  useEffect(() => {
    if (!match || !inView || reduce || !ref.current) return;
    const [, prefix, num, suffix] = match;
    const target = Number(num.replace(/,/g, ""));
    const useCommas = num.includes(",");
    const node = ref.current;
    const controls = animate(0, target, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => {
        const n = Math.round(v);
        node.textContent = `${prefix}${useCommas ? n.toLocaleString("en-US") : n}${suffix}`;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

/** Vertical parallax drift tied to the element's scroll position. */
export function Parallax({ children, range = 60, className }: { children: ReactNode; range?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

/** 3D tilt that follows the pointer. */
export function Tilt({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 16 });
  const sry = useSpring(ry, { stiffness: 160, damping: 16 });
  return (
    <motion.div
      className={className}
      style={reduce ? undefined : { rotateX: srx, rotateY: sry, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Sets --mx / --my on the element so CSS can draw a cursor-following glow. */
export function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** True when the media query matches (false during server render). */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [query]);
  return matches;
}
