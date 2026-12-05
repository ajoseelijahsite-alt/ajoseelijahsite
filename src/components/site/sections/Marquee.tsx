"use client";

import { Sparkle } from "@phosphor-icons/react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { Fragment, useRef } from "react";
import type { SectionOf } from "@/lib/content/schema";

const STAR = ["text-brand-blue", "text-brand-red", "text-brand-yellow", "text-brand-green"];
const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Row({ words }: { words: string[] }) {
  // Repeat so one copy is always wider than the viewport.
  const repeated = Array.from({ length: Math.max(2, Math.ceil(8 / words.length)) }, () => words).flat();
  return (
    <div className="flex shrink-0 items-center">
      {repeated.map((word, i) => (
        <Fragment key={i}>
          <span
            className={`type-display px-6 text-[clamp(4.2rem,11vw,10rem)] leading-[1] sm:px-10 ${
              i % 2 === 1 ? "text-outline text-charcoal" : "text-charcoal"
            }`}
          >
            {word}
          </span>
          <Sparkle weight="fill" aria-hidden className={`size-10 shrink-0 sm:size-14 ${STAR[i % STAR.length]}`} />
        </Fragment>
      ))}
    </div>
  );
}

export function Marquee({ section }: { section: SectionOf<"marquee"> }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const direction = useRef(-1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const f = factor.get();
    if (f < 0) direction.current = 1;
    else if (f > 0) direction.current = -1;
    let move = direction.current * 2.2 * (delta / 1000);
    move += move * Math.abs(f);
    baseX.set(baseX.get() + move);
  });

  return (
    <section
      id={section.anchor || undefined}
      aria-label={section.words.join(", ")}
      className="overflow-hidden border-y border-charcoal/10 bg-white py-6 sm:py-8"
    >
      <motion.div aria-hidden style={{ x }} className="flex w-max">
        <Row words={section.words} />
        <Row words={section.words} />
      </motion.div>
    </section>
  );
}
