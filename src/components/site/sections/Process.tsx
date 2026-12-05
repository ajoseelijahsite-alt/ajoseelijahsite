"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useMemo, useRef } from "react";
import { Reveal, SplitLines } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";

const DOT = ["bg-brand-blue", "bg-brand-red", "bg-brand-yellow", "bg-brand-green", "bg-coral", "bg-brand-blue"];

// Smooth rising "growth curve" through one checkpoint per step.
function buildCurve(n: number) {
  const pts: [number, number][] = [[0, 188]];
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * 1000;
    const y = 170 - (n === 1 ? 0.5 : i / (n - 1)) * 140;
    pts.push([x, y]);
  }
  pts.push([1000, 12]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[k - 1] ?? pts[k];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[k + 2] ?? p2;
    d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${
      p2[1] - (p3[1] - p1[1]) / 6
    } ${p2[0]} ${p2[1]}`;
  }
  return { d, checkpoints: pts.slice(1, -1) };
}

function Step({
  index,
  total,
  step,
  progress,
  point,
}: {
  index: number;
  total: number;
  step: { title: string; text: string };
  progress: MotionValue<number>;
  point: [number, number];
}) {
  const at = (index + 0.5) / total;
  const active = useTransform(progress, [at - 0.08, at], [0, 1]);
  const scale = useTransform(active, [0, 1], [0.4, 1]);
  const textOpacity = useTransform(active, [0, 1], [0.35, 1]);
  const textY = useTransform(active, [0, 1], [16, 0]);
  return (
    <>
      <motion.span
        aria-hidden
        style={{ left: `${point[0] / 10}%`, top: `${point[1]}px`, scale, opacity: active }}
        className={`absolute z-10 hidden size-5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[6px] ring-white md:block ${DOT[index % DOT.length]}`}
      />
      <motion.li style={{ opacity: textOpacity, y: textY }} className="relative flex flex-col gap-3 border-l border-charcoal/10 pl-6 md:border-l-0 md:pl-0">
        <span className={`absolute -left-[7px] top-1 size-3.5 rounded-full md:hidden ${DOT[index % DOT.length]}`} />
        <span className="font-mono text-xs text-slate-warm">{String(index + 1).padStart(2, "0")}</span>
        <h3 className="type-display text-[clamp(2rem,3vw,2.8rem)] leading-[0.9] text-charcoal">{step.title}</h3>
        <p className="max-w-[30ch] text-[15px] leading-relaxed text-slate-warm">{step.text}</p>
      </motion.li>
    </>
  );
}

export function Process({ section }: { section: SectionOf<"process"> }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const { d, checkpoints } = useMemo(() => buildCurve(section.steps.length), [section.steps.length]);
  const progress = reduce ? undefined : scrollYProgress;

  return (
    <section id={section.anchor || undefined} className="relative overflow-hidden bg-brand-soft px-5 py-20 sm:px-8 sm:py-28">
      <div className="contours absolute inset-0 bg-white opacity-70" />
      <div className="relative mx-auto max-w-content">
        <div className="mb-14 max-w-3xl">
          <h2 className="type-display text-[clamp(2.6rem,5.6vw,5.2rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          {section.intro ? (
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-slate-warm">{section.intro}</p>
            </Reveal>
          ) : null}
        </div>

        <div ref={ref} className="relative">
          <div className="relative hidden h-[200px] md:block">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <defs>
                <linearGradient id="process-spectrum" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#0084CB" />
                  <stop offset="38%" stopColor="#E91D35" />
                  <stop offset="68%" stopColor="#FFC700" />
                  <stop offset="100%" stopColor="#01AA75" />
                </linearGradient>
              </defs>
              <path d={d} fill="none" stroke="rgba(27,26,26,0.14)" strokeWidth="2" strokeDasharray="6 8" vectorEffect="non-scaling-stroke" />
              <motion.path
                d={d}
                fill="none"
                stroke="url(#process-spectrum)"
                strokeWidth="4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={progress ? { pathLength: draw } : undefined}
              />
            </svg>
          </div>
          <ol className="relative grid gap-10 md:-mt-[200px] md:grid-cols-[repeat(var(--steps),minmax(0,1fr))] md:gap-8 md:pt-[230px]" style={{ ["--steps" as string]: section.steps.length }}>
            {section.steps.map((step, i) =>
              progress ? (
                <Step key={step.title + i} index={i} total={section.steps.length} step={step} progress={progress} point={checkpoints[i]} />
              ) : (
                <li key={step.title + i} className="flex flex-col gap-3">
                  <span className="font-mono text-xs text-slate-warm">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="type-display text-4xl leading-[0.9] text-charcoal">{step.title}</h3>
                  <p className="text-[15px] leading-relaxed text-slate-warm">{step.text}</p>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
    </section>
  );
}
