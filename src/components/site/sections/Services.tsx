"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { EASE, SplitLines, trackPointer } from "@/components/motion/primitives";
import { BrandIcon } from "@/components/ui/icons";
import { SmartLink } from "@/components/ui/SmartLink";
import type { SectionOf } from "@/lib/content/schema";

const THEMES = [
  { surface: "bg-white", outline: "text-brand-blue", contour: "bg-brand-blue", glow: "rgba(0,132,203,0.16)" },
  { surface: "bg-brand-soft", outline: "text-brand-red", contour: "bg-brand-red", glow: "rgba(233,29,53,0.14)" },
  { surface: "bg-rose-mist/70", outline: "text-brand-green", contour: "bg-brand-green", glow: "rgba(1,170,117,0.16)" },
  { surface: "bg-white", outline: "text-coral", contour: "bg-brand-yellow", glow: "rgba(255,199,0,0.2)" },
];

export function Services({ section }: { section: SectionOf<"services"> }) {
  const reduce = useReducedMotion();
  const odd = section.items.length % 2 === 1;

  return (
    <section id={section.anchor || undefined} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-content">
        <div className="mb-12 max-w-4xl sm:mb-16">
          <h2 className="type-display text-[clamp(2.8rem,6.4vw,6rem)] leading-[0.88] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          {section.intro ? <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-slate-warm">{section.intro}</p> : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {section.items.map((item, i) => {
            const theme = THEMES[i % THEMES.length];
            const featured = odd && i === 0;
            return (
              <motion.article
                key={item.title + i}
                initial={reduce ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: (i % 2) * 0.1, ease: EASE }}
                onPointerMove={trackPointer}
                className={`group relative isolate flex flex-col overflow-hidden rounded-4xl border border-charcoal/8 ${theme.surface} ${
                  featured ? "md:row-span-2" : ""
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: `radial-gradient(420px circle at var(--mx) var(--my), ${theme.glow}, transparent 65%)` }}
                />
                <div className={`relative overflow-hidden border-b border-charcoal/8 ${featured ? "min-h-56 flex-1 sm:min-h-72" : "h-44 sm:h-52"}`}>
                  <div
                    className={`contours absolute inset-0 ${theme.contour} opacity-20 transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-110`}
                  />
                  <span
                    aria-hidden
                    className={`type-display text-outline absolute -bottom-[0.14em] left-6 leading-none transition-transform duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-2 sm:left-9 ${theme.outline} ${
                      featured ? "text-[clamp(9rem,20vw,17rem)]" : "text-[clamp(7rem,13vw,10.5rem)]"
                    }`}
                  >
                    {item.code}
                  </span>
                  <span className="absolute right-6 top-6 grid size-12 place-items-center rounded-2xl bg-white/85 text-charcoal shadow-soft backdrop-blur transition-transform duration-500 group-hover:rotate-[-8deg] sm:right-8 sm:top-8">
                    <BrandIcon name={item.icon} size={24} />
                  </span>
                </div>
                <div className={`flex flex-col gap-4 p-6 sm:p-9 ${featured ? "" : "flex-1"}`}>
                  <h3 className="type-display text-[clamp(2rem,3.4vw,3rem)] leading-[0.92] text-charcoal">{item.title}</h3>
                  <p className="max-w-[52ch] text-[15.5px] leading-relaxed text-slate-warm">
                    <strong className="font-semibold text-charcoal">{item.lead}</strong> {item.description}
                  </p>
                  {item.tags.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-charcoal/12 bg-white/70 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-charcoal"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {item.cta.label ? (
                    <SmartLink
                      href={item.cta.href}
                      className="mt-auto inline-flex w-fit items-center gap-2 pt-2 text-[15px] font-semibold text-coral"
                    >
                      {item.cta.label}
                      <ArrowRight size={16} weight="bold" className="transition-transform duration-300 group-hover:translate-x-1.5" />
                    </SmartLink>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
