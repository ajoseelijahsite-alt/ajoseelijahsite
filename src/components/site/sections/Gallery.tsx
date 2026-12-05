"use client";

import { ArrowLeft, ArrowRight, X } from "@phosphor-icons/react";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE, Reveal, SplitLines } from "@/components/motion/primitives";
import { getLenis } from "@/components/motion/SmoothScroll";
import type { SectionOf } from "@/lib/content/schema";

const SHAPES = ["aspect-[3/4] w-[68vw] sm:w-[340px]", "aspect-[4/5] w-[74vw] sm:w-[400px]", "aspect-[3/4] w-[62vw] sm:w-[300px]"];

export function Gallery({ section }: { section: SectionOf<"gallery"> }) {
  const reduce = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [bounds, setBounds] = useState({ left: 0, right: 0 });
  const [active, setActive] = useState<number | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const measure = () => {
      if (!viewport.current || !track.current) return;
      const overflow = track.current.scrollWidth - viewport.current.clientWidth;
      setBounds({ left: -Math.max(overflow, 0), right: 0 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewport.current) ro.observe(viewport.current);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, [section.items.length]);

  const nudge = (dir: number) => {
    const step = (viewport.current?.clientWidth ?? 800) * 0.7;
    const target = Math.min(bounds.right, Math.max(bounds.left, x.get() - dir * step));
    animate(x, target, { duration: 0.9, ease: EASE });
  };

  const close = useCallback(() => setActive(null), []);
  const move = useCallback(
    (d: number) => setActive((i) => (i === null ? i : (i + d + section.items.length) % section.items.length)),
    [section.items.length],
  );

  useEffect(() => {
    if (active === null) return;
    getLenis()?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
    };
  }, [active, close, move]);

  if (!section.items.length) return null;

  return (
    <section id={section.anchor || undefined} className="overflow-hidden py-20 sm:py-28">
      <div className="mx-auto mb-10 flex max-w-content flex-col gap-6 px-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <h2 className="type-display text-[clamp(2.6rem,5.6vw,5.2rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          {section.intro ? <p className="mt-4 text-[15px] text-slate-warm">{section.intro}</p> : null}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => nudge(-1)} aria-label="Scroll gallery left" className="grid size-12 place-items-center rounded-full border border-charcoal/15 transition hover:border-coral hover:text-coral active:scale-95">
            <ArrowLeft size={18} weight="bold" />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label="Scroll gallery right" className="grid size-12 place-items-center rounded-full border border-charcoal/15 transition hover:border-coral hover:text-coral active:scale-95">
            <ArrowRight size={18} weight="bold" />
          </button>
        </div>
      </div>

      <Reveal>
        <div ref={viewport} className="mx-auto max-w-content px-5 sm:px-8">
          <motion.div
            ref={track}
            drag="x"
            dragConstraints={bounds}
            dragElastic={0.08}
            style={{ x }}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={() => setTimeout(() => (dragged.current = false), 0)}
            className="flex w-max cursor-grab items-end gap-4 active:cursor-grabbing sm:gap-5"
          >
            {section.items.map((item, i) => (
              <motion.button
                key={item.src + i}
                type="button"
                layoutId={reduce ? undefined : `gallery-${i}`}
                onClick={() => !dragged.current && setActive(i)}
                className={`group relative shrink-0 overflow-hidden rounded-3xl bg-rose-mist ${SHAPES[i % SHAPES.length]}`}
                aria-label={`Open image: ${item.alt}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  draggable={false}
                  sizes="(min-width: 640px) 400px, 75vw"
                  className="pointer-events-none object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.06]"
                />
              </motion.button>
            ))}
          </motion.div>
        </div>
      </Reveal>

      <AnimatePresence>
        {active !== null ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={section.items[active].alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/85 p-4 backdrop-blur-md sm:p-10"
            onClick={close}
          >
            <motion.div
              layoutId={reduce ? undefined : `gallery-${active}`}
              className="relative h-[82vh] w-full max-w-4xl overflow-hidden rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={section.items[active].src} alt={section.items[active].alt} fill sizes="90vw" className="object-contain" />
            </motion.div>
            <button type="button" onClick={close} aria-label="Close image" className="absolute right-5 top-5 grid size-12 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25">
              <X size={20} weight="bold" />
            </button>
            {section.items.length > 1 ? (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Previous image" className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25">
                  <ArrowLeft size={20} weight="bold" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Next image" className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25">
                  <ArrowRight size={20} weight="bold" />
                </button>
              </>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
