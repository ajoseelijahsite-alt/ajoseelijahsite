"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SplitLines, useMediaQuery } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";

export function Contrast({ section }: { section: SectionOf<"contrast"> }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] });
  const columns = useTransform(scrollYProgress, (p) => {
    const t = Math.min(Math.max(p, 0), 1);
    return `${1 - 0.48 * t}fr ${1 + 0.62 * t}fr`;
  });
  const dim = useTransform(scrollYProgress, [0, 1], [1, 0.45]);
  const stampScale = useTransform(scrollYProgress, [0.55, 0.85], [1.8, 1]);
  const stampOpacity = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);

  return (
    <section id={section.anchor || undefined} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-content">
        <h2 className="type-display mb-12 max-w-5xl text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.92] text-charcoal sm:mb-16">
          <SplitLines lines={[section.title]} />
        </h2>

        <motion.div
          ref={ref}
          style={reduce || !wide ? undefined : { gridTemplateColumns: columns }}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <motion.article
            style={reduce ? undefined : { opacity: dim }}
            className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-4xl border border-charcoal/10 bg-charcoal/[0.03] p-7 sm:min-h-[460px] sm:p-10"
          >
            <div className="contours absolute inset-0 bg-charcoal opacity-[0.07]" />
            <div className="relative">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-warm">{section.before.label}</p>
              <h3 className="type-display mt-3 text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.9] text-slate-warm">
                {section.before.title}
              </h3>
            </div>
            <p className="relative max-w-sm text-[15px] leading-relaxed text-slate-warm">{section.before.text}</p>
          </motion.article>

          <article className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-4xl bg-brand-spectrum p-7 text-white shadow-spectrum sm:min-h-[460px] sm:p-10">
            <div className="contours absolute inset-0 bg-white opacity-25" />
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/90">{section.after.label}</p>
                {section.after.stamp ? (
                  <motion.span
                    style={reduce ? undefined : { scale: stampScale, opacity: stampOpacity }}
                    className="type-display -rotate-6 rounded-md border-2 border-white px-3 py-1 text-lg leading-none text-white"
                  >
                    {section.after.stamp}
                  </motion.span>
                ) : null}
              </div>
              <h3 className="type-display mt-3 text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.9] [text-shadow:0_2px_24px_rgba(27,26,26,0.18)]">
                {section.after.title}
              </h3>
            </div>
            <p className="relative max-w-md text-[15px] leading-relaxed text-white/95">{section.after.text}</p>
          </article>
        </motion.div>
      </div>
    </section>
  );
}
