"use client";

import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { EASE, trackPointer } from "@/components/motion/primitives";
import { BrandIcon } from "@/components/ui/icons";
import type { Package, Settings } from "@/lib/content/schema";
import { ACCENT_GRADIENT, ACCENT_SOLID, Chip, codeStyle, ContactLine, CtaButton, detailHref, packageHref, PriceSticker, track } from "./shared";

/** The coloured "flyer" panel at the top of a tile. Tapping it opens the chat, like the flyers. */
function Visual({ pkg, href, featured }: { pkg: Package; href: string; featured: boolean }) {
  const isBook = pkg.imageStyle === "product";
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${pkg.cta.label}: ${pkg.title}`}
      onClick={() => track(pkg.cta.kind === "whatsapp" ? "Contact" : "Lead", { content_name: pkg.title })}
      onPointerMove={trackPointer}
      className={`group/visual relative isolate block overflow-hidden ${featured ? "min-h-[360px] lg:min-h-full" : "aspect-[16/11]"}`}
      style={{ backgroundImage: ACCENT_GRADIENT[pkg.accent] }}
    >
      <div className="contours absolute inset-0 -z-10 bg-white opacity-25 transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover/visual:scale-110" />
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/visual:opacity-100"
        style={{ background: "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.28), transparent 60%)" }}
      />
      <span
        aria-hidden
        style={codeStyle(pkg.code, "clamp(6rem,14vw,10rem)")}
        className="type-display text-outline absolute -bottom-[0.16em] left-5 leading-none text-white/80 transition-transform duration-700 ease-[var(--ease-expo)] group-hover/visual:-translate-y-2 sm:left-7"
      >
        {pkg.code}
      </span>

      {pkg.image.src ? (
        isBook ? (
          <div className="absolute bottom-6 right-6 top-6 w-[38%] max-w-[220px] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/visual:-rotate-2 group-hover/visual:scale-[1.03]">
            <Image src={pkg.image.src} alt={pkg.image.alt} fill sizes="240px" className="object-contain drop-shadow-[0_24px_30px_rgba(27,26,26,0.4)]" />
          </div>
        ) : (
          <div
            className={`absolute bottom-0 right-4 overflow-hidden rounded-t-[1.6rem] border border-b-0 border-white/40 bg-white/10 sm:right-6 ${
              featured ? "top-10 w-[46%]" : "top-8 w-[42%]"
            }`}
          >
            <Image
              src={pkg.image.src}
              alt={pkg.image.alt}
              fill
              sizes={featured ? "(min-width: 1024px) 26vw, 45vw" : "(min-width: 768px) 20vw, 42vw"}
              className="object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover/visual:scale-[1.05]"
            />
          </div>
        )
      ) : (
        <span className="absolute right-6 top-6 grid size-14 place-items-center rounded-2xl bg-white/90 text-charcoal shadow-soft">
          <BrandIcon name={pkg.icon} size={28} />
        </span>
      )}

      {pkg.badge ? (
        <span className="absolute left-5 top-5 rounded-full border border-white/45 bg-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur sm:left-7 sm:top-6">
          {pkg.badge}
        </span>
      ) : null}
      <PriceSticker pkg={pkg} className={`absolute ${featured ? "bottom-8 left-6 sm:left-8" : "bottom-5 left-5 sm:left-7"} ${featured ? "" : "scale-90 origin-bottom-left"}`} />
    </a>
  );
}

export function PackageTile({
  pkg,
  contact,
  featured = false,
  index = 0,
}: {
  pkg: Package;
  contact: Settings["contact"];
  featured?: boolean;
  index?: number;
}) {
  const reduce = useReducedMotion();
  const href = packageHref(pkg, contact);
  const more = detailHref(pkg);
  const highlights = featured ? pkg.highlights : pkg.highlights.slice(0, 3);

  return (
    <motion.div
      id={pkg.slug}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay: (index % 2) * 0.1, ease: EASE }}
      className={`flex scroll-mt-28 flex-col gap-5 ${featured ? "md:col-span-2" : ""}`}
    >
      <article
        className={`overflow-hidden rounded-4xl border border-charcoal/8 bg-white shadow-lift transition-shadow duration-500 hover:shadow-[0_34px_80px_-24px_rgba(27,26,26,0.32)] ${
          featured ? "grid lg:grid-cols-[1.05fr_0.95fr]" : "flex flex-1 flex-col"
        }`}
      >
        <Visual pkg={pkg} href={href} featured={featured} />
        <div className={`flex flex-1 flex-col gap-5 ${featured ? "p-7 sm:p-10 lg:p-12" : "p-6 sm:p-8"}`}>
          <div>
            <h3
              className={`type-display leading-[0.9] text-charcoal ${featured ? "text-[clamp(2.8rem,5vw,4.6rem)]" : "text-[clamp(2.2rem,3.4vw,3.2rem)]"}`}
            >
              {pkg.title}
            </h3>
            <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-slate-warm">{pkg.subtitle}</p>
          </div>
          <ul className="flex flex-col gap-2.5">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-[15px] leading-snug text-charcoal">
                <CheckCircle size={20} weight="fill" className="mt-px shrink-0" style={{ color: ACCENT_SOLID[pkg.accent] }} aria-hidden />
                {h}
              </li>
            ))}
          </ul>
          {pkg.chips.length ? (
            <div className="flex flex-wrap gap-2">
              {pkg.chips.map((c) => (
                <Chip key={c}>{c}</Chip>
              ))}
            </div>
          ) : null}
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
            <CtaButton href={href} label={pkg.cta.label} whatsapp={pkg.cta.kind === "whatsapp"} trackName={pkg.title} />
            {more ? (
              <Link href={more} className="group/more inline-flex items-center gap-1.5 text-[15px] font-semibold text-charcoal hover:text-coral">
                {pkg.detailPage ? "Full details" : pkg.moreLink.label || "Learn more"}
                <ArrowRight size={16} weight="bold" className="transition-transform duration-300 group-hover/more:translate-x-1" />
              </Link>
            ) : null}
          </div>
        </div>
      </article>
      <div className="flex flex-col gap-2 px-2">
        {pkg.summary ? <p className="max-w-[70ch] text-[15px] leading-relaxed text-slate-warm">{pkg.summary}</p> : null}
        <ContactLine contact={contact} />
      </div>
    </motion.div>
  );
}
