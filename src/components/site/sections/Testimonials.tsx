"use client";

import { HandSwipeLeft, Quotes } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { EASE, Parallax, SplitLines, trackPointer } from "@/components/motion/primitives";
import { Avatar, Byline, Stars, TestimonialCard } from "@/components/site/testimonials/TestimonialCard";
import type { SectionOf } from "@/lib/content/schema";

/** The first quote is featured beside a photo; the rest form a wall of message cards. */
export function Testimonials({ section }: { section: SectionOf<"testimonials"> }) {
  const reduce = useReducedMotion();
  const [featured, ...rest] = section.items;
  if (!featured) return null;
  const count = section.items.length;

  return (
    <section id={section.anchor || undefined} className="relative isolate overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
      <div className="contours absolute inset-x-0 top-0 -z-10 h-[70%] bg-brand-spectrum opacity-[0.08]" />
      <div className="mx-auto max-w-content">
        <div className="mb-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h2 className="type-display text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
              <SplitLines lines={[section.title]} />
            </h2>
            {section.intro ? <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-slate-warm">{section.intro}</p> : null}
          </div>
          {count > 1 ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
              className="flex shrink-0 items-center gap-4"
            >
              <span className="flex -space-x-3">
                {section.items.slice(0, 5).map((item, i) => (
                  <Avatar key={item.name + i} item={item} index={i} size={40} />
                ))}
              </span>
              <span className="leading-tight">
                <Stars />
                <span className="mt-1 block text-[13px] font-medium text-slate-warm">{count} real messages</span>
              </span>
            </motion.div>
          ) : null}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <motion.figure
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: EASE }}
            onPointerMove={trackPointer}
            className="group relative rounded-[2rem] bg-brand-spectrum p-[2px] shadow-spectrum"
          >
            <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[calc(2rem-2px)] bg-white p-7 sm:p-10">
              <div className="contours absolute inset-0 -z-10 bg-brand-spectrum opacity-[0.07]" />
              <div
                className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 40%), rgba(255,199,0,0.12), transparent 60%)" }}
              />
              <div className="flex items-center justify-between gap-4">
                <Quotes size={52} weight="fill" className="text-coral" aria-hidden />
                <Stars />
              </div>
              <blockquote className="mt-6 text-[clamp(1.1rem,1.55vw,1.4rem)] font-medium leading-snug text-charcoal">
                &ldquo;{featured.quote}&rdquo;
              </blockquote>
              <div className="mt-auto pt-8">
                <Byline item={featured} index={0} />
              </div>
            </div>
          </motion.figure>

          {section.image.src ? (
            <motion.figure
              initial={reduce ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
              className="relative hidden min-h-[420px] overflow-hidden rounded-[2rem] bg-rose-mist shadow-lift lg:block"
            >
              <Parallax range={36} className="absolute -inset-y-[10%] inset-x-0">
                <Image src={section.image.src} alt={section.image.alt} fill sizes="30vw" className="object-cover object-top" />
              </Parallax>
              {section.caption ? (
                <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/85 px-4 py-3 text-[14px] font-semibold leading-snug text-charcoal backdrop-blur">
                  {section.caption}
                </figcaption>
              ) : null}
            </motion.figure>
          ) : null}
        </div>

        {rest.length ? (
          // The row triggers the reveal, not each card: on phones the swipe row clips
          // cards that are off to the side, so they would never count as in view.
          <motion.ul
            initial={reduce ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="no-scrollbar -mx-5 mt-4 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
            data-lenis-prevent-wheel
          >
            {rest.map((item, i) => (
              <motion.li
                key={item.name + i}
                variants={{
                  hidden: { opacity: 0, y: 34 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.08, ease: EASE } },
                }}
                className="w-[84vw] max-w-[380px] shrink-0 snap-start sm:w-auto sm:max-w-none"
              >
                <TestimonialCard item={item} index={i + 1} />
              </motion.li>
            ))}
          </motion.ul>
        ) : null}
        {rest.length > 1 ? (
          <p className="mt-4 flex items-center gap-2 text-[13px] font-medium text-slate-warm sm:hidden">
            <HandSwipeLeft size={18} aria-hidden /> Swipe to read more
          </p>
        ) : null}
      </div>
    </section>
  );
}
