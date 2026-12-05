"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { EASE, SplitLines, trackPointer } from "@/components/motion/primitives";
import { Button } from "@/components/ui/Button";
import type { SectionOf } from "@/lib/content/schema";

export function Hero({ section }: { section: SectionOf<"hero"> }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The photo layer is 12% taller than its frame (6% spare above and below),
  // so drifting it down by 5% of its height never exposes an edge.
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "5%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0.2]);

  return (
    <section ref={ref} id={section.anchor || undefined} className="relative px-2.5 pb-2.5 pt-[80px] sm:px-4 sm:pb-4">
      <div
        onPointerMove={trackPointer}
        className="relative isolate mx-auto flex min-h-[calc(100dvh-96px)] max-w-[1680px] flex-col overflow-hidden rounded-[1.75rem] bg-brand-spectrum shadow-spectrum sm:rounded-[2.4rem]"
      >
        <div className="contours animate-contour-drift absolute -inset-[6%] -z-10 bg-white opacity-25" />
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(520px circle at var(--mx, 72%) var(--my, 30%), rgba(255,255,255,0.22), transparent 62%)",
          }}
        />

        <div className="grid flex-1 grid-cols-1 lg:grid-cols-[1.18fr_0.82fr]">
          <motion.div
            style={reduce ? undefined : { y: textY, opacity: fade }}
            className="relative z-10 flex flex-col justify-end gap-7 px-6 pb-8 pt-16 sm:px-10 sm:pb-12 lg:px-14 lg:pb-16"
          >
            <motion.p
              initial={reduce ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
              className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-white/90 sm:text-xs"
            >
              <span className="h-px w-10 bg-white/70" />
              {section.eyebrow}
            </motion.p>

            <h1 className="type-display text-[clamp(2.9rem,5.7vw,6.8rem)] leading-[0.86] text-white [text-shadow:0_2px_30px_rgba(27,26,26,0.16)]">
              <SplitLines lines={section.headline} onMount delay={0.2} accentLast accentClassName="text-outline" />
            </h1>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.65, ease: EASE }}
              className="flex flex-col gap-7"
            >
              <p className="max-w-[34rem] text-base leading-relaxed text-white/92 sm:text-lg">{section.subtext}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button href={section.primaryCta.href} variant="light">
                  {section.primaryCta.label}
                </Button>
                {section.secondaryCta.label ? (
                  <Button href={section.secondaryCta.href} variant="ghost-light" arrow={false}>
                    {section.secondaryCta.label}
                  </Button>
                ) : null}
              </div>
            </motion.div>
          </motion.div>

          <div className="relative min-h-[460px] px-3 pb-3 sm:px-4 sm:pb-4 lg:min-h-0 lg:pt-4">
            <motion.div
              initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 1.6rem)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0% round 1.6rem)" }}
              transition={{ duration: 1.4, delay: 0.25, ease: EASE }}
              className="absolute inset-3 overflow-hidden rounded-[1.6rem] border border-white/25 bg-white/10 sm:inset-4 lg:left-0 lg:top-4"
            >
              <motion.div style={reduce ? undefined : { y: imageY, scale: imageScale }} className="absolute inset-x-0 -top-[6%] h-[112%]">
                <Image
                  src={section.image.src}
                  alt={section.image.alt}
                  fill
                  preload
                  quality={85}
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover object-top"
                />
              </motion.div>
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
