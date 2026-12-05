"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { EASE, SplitLines } from "@/components/motion/primitives";
import { ACCENT_GRADIENT, codeStyle } from "@/components/site/packages/shared";
import { Button } from "@/components/ui/Button";
import type { Package, SectionOf } from "@/lib/content/schema";

/** Homepage strip of package cards linking to the packages page. */
export function PackagesTeaser({ section, packages }: { section: SectionOf<"packages">; packages: Package[] }) {
  const reduce = useReducedMotion();
  const items = packages.filter((p) => p.enabled);
  if (!items.length) return null;
  return (
    <section id={section.anchor || undefined} className="overflow-hidden py-20 sm:py-28">
      <div className="mx-auto mb-12 flex max-w-content flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <h2 className="type-display text-[clamp(2.8rem,6vw,5.6rem)] leading-[0.88] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          {section.intro ? <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-slate-warm">{section.intro}</p> : null}
        </div>
        {section.cta.label ? (
          <div className="shrink-0">
            <Button href={section.cta.href} variant="dark">
              {section.cta.label}
            </Button>
          </div>
        ) : null}
      </div>
      <div className="no-scrollbar mx-auto max-w-content snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 sm:scroll-px-8 sm:px-8" data-lenis-prevent-wheel>
        <ul className="flex gap-4 pb-4 lg:grid lg:grid-cols-5">
          {items.map((pkg, i) => (
            <motion.li
              key={pkg.id}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: i * 0.07, ease: EASE }}
              className="w-[74vw] shrink-0 snap-start sm:w-[300px] lg:w-auto"
            >
              <Link href={`/packages#${pkg.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-charcoal/8 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
                <div className="relative isolate aspect-[4/5] overflow-hidden" style={{ backgroundImage: ACCENT_GRADIENT[pkg.accent] }}>
                  <div className="contours absolute inset-0 -z-10 bg-white opacity-25" />
                  {pkg.image.src ? (
                    pkg.imageStyle === "product" ? (
                      <div className="absolute inset-8 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105">
                        <Image src={pkg.image.src} alt="" fill sizes="240px" className="object-contain drop-shadow-[0_20px_24px_rgba(27,26,26,0.4)]" />
                      </div>
                    ) : (
                      <div className="absolute inset-x-5 bottom-0 top-14 overflow-hidden rounded-t-3xl border border-b-0 border-white/40">
                        <Image src={pkg.image.src} alt="" fill sizes="260px" className="object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-105" />
                      </div>
                    )
                  ) : null}
                  <span aria-hidden style={codeStyle(pkg.code, "6.5rem", 3)} className="type-display text-outline absolute -bottom-[0.14em] left-4 leading-none text-white/85">
                    {pkg.code}
                  </span>
                  {pkg.price ? (
                    <span className={`absolute left-4 top-4 -rotate-3 rounded-xl border-2 border-charcoal px-2.5 py-1 text-charcoal shadow-[3px_3px_0_#1B1A1A] ${pkg.accent === "yellow" ? "bg-white" : "bg-brand-yellow"}`}>
                      <span className="type-display text-2xl leading-none">{pkg.price}</span>
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 p-5">
                  <div>
                    <h3 className="type-display text-[1.7rem] leading-[0.92] text-charcoal">{pkg.title}</h3>
                    {pkg.badge ? <p className="mt-2 text-[13px] text-slate-warm">{pkg.badge}</p> : null}
                  </div>
                  <ArrowUpRight size={20} className="mt-1 shrink-0 text-slate-warm transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral" />
                </div>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
