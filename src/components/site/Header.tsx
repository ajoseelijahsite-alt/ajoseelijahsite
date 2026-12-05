"use client";

import { List, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Image from "next/image";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EASE } from "@/components/motion/primitives";
import { getLenis } from "@/components/motion/SmoothScroll";
import { Button } from "@/components/ui/Button";
import { SmartLink, telLink } from "@/components/ui/SmartLink";
import type { Settings } from "@/lib/content/schema";

export function Header({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(!open && y > 320 && y > previous + 4);
    if (y < previous - 4) setHidden(false);
  });

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden && !reduce ? "-110%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open ? "border-b border-charcoal/8 bg-white/80 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-content items-center justify-between gap-6 px-5 sm:px-8">
          <NextLink href="/" className="relative z-10 flex items-center" aria-label={`${settings.siteName} home`}>
            <Image src={settings.logoMark} alt="" width={40} height={37} className="h-9 w-auto md:hidden" preload />
            <Image
              src={settings.logo}
              alt={settings.siteName}
              width={146}
              height={45}
              className="hidden h-10 w-auto md:block"
              preload
            />
          </NextLink>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {settings.nav.map((item) => (
              <SmartLink
                key={item.href + item.label}
                href={item.href}
                className="group relative rounded-full px-4 py-2 text-[14px] font-medium text-slate-warm transition-colors hover:text-charcoal"
              >
                {item.label}
                <span className="absolute inset-x-4 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full bg-coral transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100" />
              </SmartLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <Button href={settings.navCta.href} className="px-5 py-2.5 text-[13px]">
                {settings.navCta.label}
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative z-10 grid size-11 place-items-center rounded-full border border-charcoal/12 bg-white/80 text-charcoal transition hover:border-coral/40 hover:text-coral lg:hidden"
            >
              {open ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-30 overflow-y-auto bg-white pt-[72px] lg:hidden"
          >
            <div className="contours absolute inset-0 bg-brand-spectrum opacity-25" />
            <nav aria-label="Mobile" className="relative flex min-h-full flex-col justify-between gap-10 px-5 pb-10 pt-8 sm:px-8">
              <ul className="space-y-1">
                {settings.nav.map((item, i) => (
                  <li key={item.href + item.label} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.06, ease: EASE }}
                    >
                      <SmartLink
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="type-display block text-[15vw] leading-[0.95] text-charcoal transition-colors hover:text-coral sm:text-7xl"
                      >
                        {item.label}
                      </SmartLink>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
                className="space-y-5"
              >
                <Button href={settings.navCta.href} className="w-full">
                  {settings.navCta.label}
                </Button>
                <div className="grid gap-1 font-mono text-[13px] text-slate-warm">
                  <a href={telLink(settings.contact.phone)}>{settings.contact.phone}</a>
                  <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
