"use client";

import { ArrowLeft, ArrowRight, HandSwipeLeft } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { EASE, SplitLines } from "@/components/motion/primitives";
import type { Testimonial } from "@/lib/content/schema";
import { TestimonialCard } from "./TestimonialCard";

/** A horizontal row of testimonial cards for the packages pages. */
export function TestimonialsStrip({ title, intro, items }: { title: string; intro: string; items: Testimonial[] }) {
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  if (!items.length) return null;

  const scrollBy = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 760), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section id="testimonials" className="scroll-mt-28 overflow-hidden py-20 sm:py-24">
      <div className="mx-auto mb-10 flex max-w-content flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <h2 className="type-display text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[title]} />
          </h2>
          {intro ? <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-slate-warm">{intro}</p> : null}
        </div>
        {items.length > 2 ? (
          <div className="hidden shrink-0 gap-2 md:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Previous testimonials"
              className="grid size-12 place-items-center rounded-full border border-charcoal/15 bg-white transition hover:border-coral hover:text-coral active:scale-95"
            >
              <ArrowLeft size={18} weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="More testimonials"
              className="grid size-12 place-items-center rounded-full border border-charcoal/15 bg-white transition hover:border-coral hover:text-coral active:scale-95"
            >
              <ArrowRight size={18} weight="bold" />
            </button>
          </div>
        ) : null}
      </div>
      <div ref={scroller} className="no-scrollbar mx-auto max-w-content snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 sm:scroll-px-8 sm:px-8" data-lenis-prevent-wheel>
        {/* The row triggers the reveal: the scroller clips off-screen cards, so they never count as in view. */}
        <motion.ul initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.2 }} className="flex gap-4 pb-6">
          {items.map((item, i) => (
            <motion.li
              key={item.name + i}
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { duration: 0.8, delay: Math.min(i, 5) * 0.07, ease: EASE } },
              }}
              className="w-[84vw] max-w-[380px] shrink-0 snap-start sm:w-[360px]"
            >
              <TestimonialCard item={item} index={i} clampLines={7} />
            </motion.li>
          ))}
        </motion.ul>
      </div>
      {items.length > 1 ? (
        <p className="mx-auto flex max-w-content items-center gap-2 px-5 text-[13px] font-medium text-slate-warm sm:px-8 md:hidden">
          <HandSwipeLeft size={18} aria-hidden /> Swipe to read more
        </p>
      ) : null}
    </section>
  );
}
