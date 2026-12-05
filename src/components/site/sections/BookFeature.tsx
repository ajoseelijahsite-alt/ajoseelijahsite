"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { EASE, Reveal, SplitLines, Tilt } from "@/components/motion/primitives";
import { Button } from "@/components/ui/Button";
import type { SectionOf } from "@/lib/content/schema";

export function BookFeature({ section }: { section: SectionOf<"book"> }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const ghostX = useTransform(scrollYProgress, [0, 1], ["8%", "-22%"]);
  const bookY = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const bookRotate = useTransform(scrollYProgress, [0, 1], [-7, 5]);

  return (
    <section ref={ref} id={section.anchor || undefined} className="px-3 py-10 sm:px-4 sm:py-16">
      <div className="relative isolate mx-auto max-w-[1680px] overflow-hidden rounded-[1.75rem] bg-brand-soft sm:rounded-[2.4rem]">
        <div className="contours absolute inset-0 -z-10 bg-brand-spectrum opacity-[0.18]" />
        <motion.p
          aria-hidden
          style={reduce ? undefined : { x: ghostX }}
          className="type-display text-outline pointer-events-none absolute -bottom-[0.18em] left-0 -z-10 whitespace-nowrap text-[clamp(9rem,24vw,22rem)] leading-none text-charcoal/10"
        >
          {section.title}
        </motion.p>

        <div className="mx-auto grid max-w-content items-center gap-12 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="flex flex-col gap-6">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-coral">{section.kicker}</p>
            </Reveal>
            <h2 className="type-display text-[clamp(3rem,7vw,6.6rem)] leading-[0.86] text-charcoal">
              <SplitLines lines={[section.title]} />
            </h2>
            <Reveal delay={0.1}>
              <p className="max-w-[48ch] text-lg leading-relaxed text-slate-warm">{section.description}</p>
            </Reveal>
            <Reveal delay={0.2}>
              <Button href={section.cta.href}>{section.cta.label}</Button>
            </Reveal>
          </div>

          <motion.div
            style={reduce ? undefined : { y: bookY, rotate: bookRotate }}
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.2, ease: EASE }}
            className="relative mx-auto w-full max-w-[420px]"
          >
            <div className="absolute inset-x-10 -bottom-8 h-16 rounded-[50%] bg-charcoal/25 blur-2xl" />
            <Tilt max={14}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-[0_40px_80px_-24px_rgba(43,23,126,0.55)]">
                <Image src={section.image.src} alt={section.image.alt} fill sizes="420px" className="object-cover" />
                <div className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>
            </Tilt>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
