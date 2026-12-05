"use client";

import Lenis from "lenis";
import { useReducedMotion } from "motion/react";
import { useEffect } from "react";

type LenisWindow = Window & { __lenis?: Lenis };

/** The page's Lenis instance, if smooth scrolling is active. */
export function getLenis(): Lenis | undefined {
  return typeof window === "undefined" ? undefined : (window as LenisWindow).__lenis;
}

export function SmoothScroll() {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: { offset: -88 } });
    let frame = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    (window as LenisWindow).__lenis = lenis;
    return () => {
      cancelAnimationFrame(frame);
      delete (window as LenisWindow).__lenis;
      lenis.destroy();
    };
  }, [reduce]);

  return null;
}
