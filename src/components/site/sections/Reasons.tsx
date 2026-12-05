"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE, SplitLines } from "@/components/motion/primitives";
import { BrandIcon } from "@/components/ui/icons";
import type { SectionOf } from "@/lib/content/schema";

export function Reasons({ section }: { section: SectionOf<"reasons"> }) {
  const reduce = useReducedMotion();
  return (
    <section id={section.anchor || undefined} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-content">
        <h2 className="type-display mb-12 max-w-5xl text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.92] text-charcoal sm:mb-16">
          <SplitLines lines={[section.title]} />
        </h2>
        <ul className="grid gap-x-10 md:grid-cols-2">
          {section.items.map((item, i) => (
            <motion.li
              key={item.title + i}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, delay: (i % 2) * 0.08, ease: EASE }}
              className="group relative overflow-hidden border-t border-charcoal/10"
            >
              <span className="absolute inset-0 origin-left scale-x-0 bg-brand-spectrum transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-x-100" />
              <div className="relative flex items-center gap-5 px-1 py-6 transition-[padding] duration-500 group-hover:px-5 sm:py-8">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-charcoal transition-colors duration-500 group-hover:bg-white/25 group-hover:text-white">
                  <BrandIcon name={item.icon} size={24} />
                </span>
                <p className="text-lg font-semibold leading-snug text-charcoal transition-colors duration-500 group-hover:text-white sm:text-xl">
                  {item.title}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
