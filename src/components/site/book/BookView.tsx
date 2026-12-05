"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { EASE, Reveal, SplitLines, Tilt, trackPointer } from "@/components/motion/primitives";
import { Button } from "@/components/ui/Button";
import type { BookPage } from "@/lib/content/schema";

export function BookView({ book }: { book: BookPage }) {
  return (
    <>
      <BookHero book={book} />
      <Problem book={book} />
      <Outcomes book={book} />
      <Parts book={book} />
      <Showcase book={book} />
      <BookCta book={book} />
    </>
  );
}

/** Puts the last word on its own line so it can carry the accent colour. */
function splitTitle(title: string) {
  const words = title.trim().split(/\s+/);
  return words.length < 3 ? [title] : [words.slice(0, -1).join(" "), words[words.length - 1]];
}

function BookHero({ book }: { book: BookPage }) {
  const reduce = useReducedMotion();
  const { hero } = book;
  return (
    <section className="px-5 pb-16 pt-[120px] sm:px-8 sm:pb-24 sm:pt-[140px]">
      <div className="mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-7">
          <motion.p
            initial={reduce ? false : { opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-coral"
          >
            <span className="h-px w-10 bg-coral" />
            {hero.kicker}
          </motion.p>
          <h1 className="type-display text-[clamp(3.4rem,8.4vw,8rem)] leading-[0.85] text-charcoal">
            <SplitLines lines={splitTitle(hero.title)} onMount delay={0.1} accentLast accentClassName="text-spectrum" />
          </h1>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            className="flex flex-col gap-5"
          >
            <p className="max-w-[44ch] text-xl font-semibold leading-snug text-charcoal">{hero.subtitle}</p>
            <p className="max-w-[56ch] text-[16px] leading-relaxed text-slate-warm">{hero.body}</p>
            <ul className="flex flex-wrap gap-2">
              {hero.chips.map((chip) => (
                <li key={chip} className="rounded-full border border-charcoal/12 bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-charcoal">
                  {chip}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap gap-3">
              <Button href={hero.primaryCta.href}>{hero.primaryCta.label}</Button>
              {hero.secondaryCta.label ? (
                <Button href={hero.secondaryCta.href} variant="ghost" arrow={false}>
                  {hero.secondaryCta.label}
                </Button>
              ) : null}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1.3, delay: 0.2, ease: EASE }}
          onPointerMove={trackPointer}
          className="relative isolate overflow-hidden rounded-[2rem] bg-brand-spectrum p-10 shadow-spectrum sm:p-14"
        >
          <div className="contours absolute inset-0 -z-10 bg-white opacity-25" />
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 40%), rgba(255,255,255,0.28), transparent 60%)" }}
          />
          <Tilt max={14} className="mx-auto max-w-[340px]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl shadow-[0_40px_80px_-20px_rgba(27,26,26,0.55)]">
              <Image src={hero.image.src} alt={hero.image.alt} fill preload sizes="340px" className="object-cover" />
              <div className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            </div>
          </Tilt>
        </motion.div>
      </div>
    </section>
  );
}

function Problem({ book }: { book: BookPage }) {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-brand-soft px-5 py-20 sm:px-8 sm:py-28">
      <div className="contours absolute inset-0 bg-white opacity-70" />
      <div className="relative mx-auto max-w-content">
        <h2 className="type-display max-w-4xl text-[clamp(2.6rem,5.6vw,5.2rem)] leading-[0.9] text-charcoal">
          <SplitLines lines={[book.problem.title]} />
        </h2>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-slate-warm">{book.problem.text}</p>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {book.problem.painPoints.map((point, i) => (
            <motion.li
              key={point}
              initial={reduce ? false : { opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 0.8 : -0.8 }}
              whileHover={reduce ? undefined : { rotate: 0, y: -4 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, delay: (i % 2) * 0.08, ease: EASE }}
              className="rounded-3xl bg-white p-7 text-xl font-semibold leading-snug text-charcoal shadow-soft"
            >
              &ldquo;{point}&rdquo;
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Outcomes({ book }: { book: BookPage }) {
  const reduce = useReducedMotion();
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="type-display text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.9] text-charcoal lg:sticky lg:top-32 lg:h-fit">
          <SplitLines lines={[book.outcomesTitle]} />
        </h2>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {book.outcomes.map((item, i) => (
            <motion.li
              key={item}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: (i % 2) * 0.06, ease: EASE }}
              className="flex items-start gap-3 border-t border-charcoal/10 py-5 text-[16px] font-medium leading-snug text-charcoal"
            >
              <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-coral" aria-hidden />
              {item}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PART_SURFACES = ["bg-white", "bg-rose-mist", "bg-brand-soft bg-white"];
const PART_OUTLINE = ["text-brand-blue", "text-brand-red", "text-brand-green", "text-coral"];

function Parts({ book }: { book: BookPage }) {
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-content">
        <div className="mb-12 max-w-3xl">
          <h2 className="type-display text-[clamp(2.6rem,5.6vw,5.2rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[book.parts.title]} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-slate-warm">{book.parts.intro}</p>
          </Reveal>
        </div>
        <div className="flex flex-col gap-5">
          {book.parts.items.map((part, i) => (
            <article
              key={part.title}
              style={{ top: `${110 + i * 26}px` }}
              className={`sticky flex min-h-[300px] flex-col justify-between gap-8 overflow-hidden rounded-4xl border border-charcoal/10 p-7 shadow-lift sm:flex-row sm:items-end sm:p-12 ${PART_SURFACES[i % PART_SURFACES.length]}`}
            >
              <span aria-hidden className={`type-display text-outline text-[clamp(6rem,14vw,11rem)] leading-[0.8] ${PART_OUTLINE[i % PART_OUTLINE.length]}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="max-w-xl">
                <h3 className="type-display text-[clamp(2.2rem,4vw,3.6rem)] leading-[0.9] text-charcoal">{part.title}</h3>
                <p className="mt-4 text-[16px] leading-relaxed text-slate-warm">{part.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Showcase({ book }: { book: BookPage }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-8, 6]);
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const { showcase } = book;
  return (
    <section ref={ref} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-content items-center gap-14 lg:grid-cols-2">
        <div>
          <h2 className="type-display text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[showcase.title]} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-slate-warm">{showcase.text}</p>
          </Reveal>
          <dl className="mt-10 grid gap-8 sm:grid-cols-2">
            {showcase.facts.map((f) => (
              <Reveal key={f.label}>
                <dt className="type-display text-5xl leading-none text-charcoal">{f.value}</dt>
                <dd className="mt-2 text-[15px] text-slate-warm">{f.label}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <motion.div style={reduce ? undefined : { rotate, y }} className="relative mx-auto w-full max-w-[400px]">
          <div className="absolute -inset-10 -z-10 rounded-full bg-brand-soft blur-2xl" />
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-[0_40px_80px_-24px_rgba(43,23,126,0.5)]">
            <Image src={showcase.image.src} alt={showcase.image.alt} fill sizes="400px" className="object-cover" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function BookCta({ book }: { book: BookPage }) {
  return (
    <section className="px-3 pb-16 sm:px-4">
      <div
        onPointerMove={trackPointer}
        className="relative isolate mx-auto max-w-[1680px] overflow-hidden rounded-[1.75rem] bg-brand-spectrum text-white shadow-spectrum sm:rounded-[2.4rem]"
      >
        <div className="contours absolute inset-0 -z-10 bg-white opacity-20" />
        <div className="mx-auto flex max-w-content flex-col gap-7 px-6 py-20 sm:px-10 sm:py-28">
          <h2 className="type-display max-w-4xl text-[clamp(2.8rem,6.4vw,6rem)] leading-[0.88] [text-shadow:0_2px_30px_rgba(27,26,26,0.16)]">
            <SplitLines lines={[book.cta.title]} />
          </h2>
          <p className="max-w-[52ch] text-lg leading-relaxed text-white/92">{book.cta.text}</p>
          <div className="flex flex-wrap gap-3">
            <Button href={book.cta.primaryCta.href} variant="light">
              {book.cta.primaryCta.label}
            </Button>
            {book.cta.secondaryCta.label ? (
              <Button href={book.cta.secondaryCta.href} variant="ghost-light" arrow={false}>
                {book.cta.secondaryCta.label}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
