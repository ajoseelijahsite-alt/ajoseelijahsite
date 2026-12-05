"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";

/** Career highlights under the biography: numbered columns whose top rule fills with the brand spectrum. */
export function AboutHighlights({ title, items }: { title: string; items: SectionOf<"about">["highlights"] }) {
  const reduce = useReducedMotion();
  if (!items.length) return null;
  return (
    <div className="mx-auto mt-24 max-w-content sm:mt-28">
      <motion.p
        initial={reduce ? false : { opacity: 0, x: -14 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-coral"
      >
        <span className="h-px w-10 bg-coral" />
        {title}
      </motion.p>
      <ol className={`mt-9 grid gap-x-8 gap-y-11 sm:grid-cols-2 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {items.map((item, i) => (
          <motion.li
            key={item.title + i}
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
            className="group relative pt-7"
          >
            <span className="absolute inset-x-0 top-0 h-[2px] rounded-full bg-charcoal/10" aria-hidden />
            <motion.span
              aria-hidden
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.2, delay: 0.15 + i * 0.12, ease: EASE }}
              className="absolute inset-x-0 top-0 h-[2px] origin-left rounded-full bg-brand-spectrum"
            />
            <span className="font-mono text-[11px] tracking-[0.12em] text-slate-warm">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="type-display mt-3 text-[clamp(1.9rem,2.6vw,2.4rem)] leading-[0.95] text-charcoal transition-colors duration-300 group-hover:text-coral">
              {item.title}
            </h3>
            <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-slate-warm">{item.text}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
