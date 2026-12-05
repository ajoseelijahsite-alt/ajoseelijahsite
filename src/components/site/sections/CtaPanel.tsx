"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SplitLines, trackPointer } from "@/components/motion/primitives";
import { Button } from "@/components/ui/Button";
import type { SectionOf } from "@/lib/content/schema";

export function CtaPanel({ section }: { section: SectionOf<"cta"> }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.8], [0.9, 1]);
  const wordX = useTransform(scrollYProgress, [0, 1], ["18%", "-6%"]);

  return (
    <section ref={ref} id={section.anchor || undefined} className="px-3 py-10 sm:px-4 sm:py-16">
      <motion.div
        style={reduce ? undefined : { scale }}
        onPointerMove={trackPointer}
        className="relative isolate mx-auto max-w-[1680px] overflow-hidden rounded-[1.75rem] bg-brand-spectrum text-white shadow-spectrum sm:rounded-[2.4rem]"
      >
        <div className="contours absolute inset-0 -z-10 bg-white opacity-20" />
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ background: "radial-gradient(560px circle at var(--mx, 30%) var(--my, 40%), rgba(255,255,255,0.2), transparent 60%)" }}
        />
        {section.wordmark ? (
          <motion.p
            aria-hidden
            style={reduce ? undefined : { x: wordX }}
            className="type-display text-outline pointer-events-none absolute -bottom-[0.2em] right-0 -z-10 whitespace-nowrap text-[clamp(10rem,30vw,28rem)] leading-none text-white/45"
          >
            {section.wordmark}
          </motion.p>
        ) : null}
        <div className="mx-auto flex max-w-content flex-col gap-8 px-6 py-20 sm:px-10 sm:py-28 lg:py-36">
          <h2 className="type-display max-w-5xl text-[clamp(2.8rem,6.6vw,6.4rem)] leading-[0.88] [text-shadow:0_2px_30px_rgba(27,26,26,0.16)]">
            <SplitLines lines={[section.title]} />
          </h2>
          <p className="max-w-[46ch] text-lg leading-relaxed text-white/92">{section.text}</p>
          <div className="flex flex-wrap gap-3">
            <Button href={section.primaryCta.href} variant="light">
              {section.primaryCta.label}
            </Button>
            {section.secondaryCta.label ? (
              <Button href={section.secondaryCta.href} variant="ghost-light" arrow={false}>
                {section.secondaryCta.label}
              </Button>
            ) : null}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
