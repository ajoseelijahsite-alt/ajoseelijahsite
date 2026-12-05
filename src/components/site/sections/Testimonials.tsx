"use client";

import { ArrowLeft, ArrowRight, Quotes } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { EASE, Parallax, SplitLines } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";

const INTERVAL = 7000;

export function Testimonials({ section }: { section: SectionOf<"testimonials"> }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = section.items.length;

  useEffect(() => {
    if (count < 2 || paused || reduce) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, paused, count, reduce]);

  if (!count) return null;
  const item = section.items[index % count];
  const go = (d: number) => setIndex((i) => (i + d + count) % count);

  return (
    <section id={section.anchor || undefined} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          <h2 className="type-display mb-12 text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[0.92] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          <Quotes size={44} weight="fill" className="mb-6 text-coral" aria-hidden />
          <div className="relative min-h-[220px] sm:min-h-[200px]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.figure
                key={index}
                initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? undefined : { opacity: 0, y: -16, filter: "blur(6px)" }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <blockquote className="text-[clamp(1.3rem,2.2vw,1.75rem)] font-medium leading-snug text-charcoal">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 text-[15px]">
                  <span className="font-semibold text-charcoal">{item.name}</span>
                  {item.role ? <span className="text-slate-warm">, {item.role}</span> : null}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          {count > 1 ? (
            <div className="mt-10 flex items-center gap-5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous testimonial"
                  className="grid size-12 place-items-center rounded-full border border-charcoal/15 transition hover:border-coral hover:text-coral active:scale-95"
                >
                  <ArrowLeft size={18} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next testimonial"
                  className="grid size-12 place-items-center rounded-full border border-charcoal/15 transition hover:border-coral hover:text-coral active:scale-95"
                >
                  <ArrowRight size={18} weight="bold" />
                </button>
              </div>
              <div className="flex flex-1 gap-2">
                {section.items.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show testimonial ${i + 1}`}
                    className="relative h-1 flex-1 overflow-hidden rounded-full bg-charcoal/10"
                  >
                    {i === index ? (
                      <motion.span
                        key={`${index}-${paused}`}
                        className="absolute inset-y-0 left-0 bg-coral"
                        initial={{ width: reduce || paused ? "100%" : "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: reduce || paused ? 0 : INTERVAL / 1000, ease: "linear" }}
                      />
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <figure>
          <div className="relative aspect-[4/5] overflow-hidden rounded-4xl bg-rose-mist shadow-lift">
            <Parallax range={40} className="absolute -inset-y-[10%] inset-x-0">
              <Image src={section.image.src} alt={section.image.alt} fill sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover object-top" />
            </Parallax>
          </div>
          {section.caption ? <figcaption className="mt-4 text-sm text-slate-warm">{section.caption}</figcaption> : null}
        </figure>
      </div>
    </section>
  );
}
