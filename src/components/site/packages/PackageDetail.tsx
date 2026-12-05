"use client";

import { ArrowLeft, CaretDown, CheckCircle, Info } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EASE, Reveal, SplitLines, Tilt, trackPointer } from "@/components/motion/primitives";
import { telLink } from "@/components/ui/SmartLink";
import { TestimonialsStrip } from "@/components/site/testimonials/TestimonialsStrip";
import type { Package, PackagesPage, Settings, Testimonial } from "@/lib/content/schema";
import { ACCENT_GRADIENT, ACCENT_SOLID, Chip, codeStyle, ContactLine, CtaButton, packageHref, PriceSticker } from "./shared";
import { AddOns, Masterclass } from "./Upsells";

export function PackageDetail({
  pkg,
  page,
  contact,
  testimonials,
}: {
  pkg: Package;
  page: PackagesPage;
  contact: Settings["contact"];
  testimonials: Testimonial[];
}) {
  const reduce = useReducedMotion();
  const href = packageHref(pkg, contact);
  const whatsapp = pkg.cta.kind === "whatsapp";
  const product = pkg.imageStyle === "product";

  return (
    <>
      <section className="px-5 pb-16 pt-[110px] sm:px-8 sm:pb-24 sm:pt-[130px]">
        <div className="mx-auto max-w-content">
          <Link href="/packages" className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-warm hover:text-charcoal">
            <ArrowLeft size={16} /> All packages
          </Link>
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col gap-6">
              {pkg.badge ? (
                <motion.p
                  initial={reduce ? false : { opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                  className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]"
                  style={{ color: ACCENT_SOLID[pkg.accent] }}
                >
                  <span className="h-px w-10" style={{ background: ACCENT_SOLID[pkg.accent] }} />
                  {pkg.badge}
                </motion.p>
              ) : null}
              <h1 className="type-display text-[clamp(3.2rem,7.6vw,7rem)] leading-[0.86] text-charcoal">
                <SplitLines lines={[pkg.title]} onMount delay={0.1} />
              </h1>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
                className="flex flex-col gap-6"
              >
                <p className="max-w-[46ch] text-xl leading-snug text-charcoal">{pkg.subtitle}</p>
                {pkg.chips.length ? (
                  <div className="flex flex-wrap gap-2">
                    {pkg.chips.map((c) => (
                      <Chip key={c}>{c}</Chip>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                  <CtaButton href={href} label={pkg.cta.label} whatsapp={whatsapp} trackName={pkg.title} />
                  <a href={telLink(contact.phone)} className="text-[15px] font-semibold text-charcoal underline-offset-4 hover:text-coral hover:underline">
                    Or call {contact.phone}
                  </a>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 40, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
              onPointerMove={trackPointer}
              className="relative isolate overflow-hidden rounded-[2rem] shadow-lift"
              style={{ backgroundImage: ACCENT_GRADIENT[pkg.accent] }}
            >
              <div className="contours absolute inset-0 -z-10 bg-white opacity-25" />
              <div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 40%), rgba(255,255,255,0.25), transparent 60%)" }}
              />
              <span aria-hidden style={codeStyle(pkg.code, "clamp(7rem,14vw,12rem)")} className="type-display text-outline absolute -bottom-[0.16em] left-6 leading-none text-white/80">
                {pkg.code}
              </span>
              <div className="relative aspect-[4/5] sm:aspect-[5/5]">
                {pkg.image.src ? (
                  product ? (
                    <Tilt max={12} className="absolute inset-10">
                      <Image src={pkg.image.src} alt={pkg.image.alt} fill preload sizes="420px" className="object-contain drop-shadow-[0_30px_40px_rgba(27,26,26,0.45)]" />
                    </Tilt>
                  ) : (
                    <div className="absolute bottom-0 right-6 top-10 w-[56%] overflow-hidden rounded-t-[1.8rem] border border-b-0 border-white/40">
                      <Image src={pkg.image.src} alt={pkg.image.alt} fill preload sizes="(min-width: 1024px) 26vw, 56vw" className="object-cover object-top" />
                    </div>
                  )
                ) : null}
                <PriceSticker pkg={pkg} className="absolute bottom-8 left-6" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:h-fit">
            <h2 className="type-display text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.9] text-charcoal">
              <SplitLines lines={["What you get"]} />
            </h2>
            {pkg.audience ? (
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-slate-warm">{pkg.audience}</p>
              </Reveal>
            ) : null}
          </div>
          <ul className="flex flex-col">
            {pkg.highlights.map((h, i) => (
              <motion.li
                key={h}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.7, delay: i * 0.05, ease: EASE }}
                className="flex items-start gap-4 border-t border-charcoal/10 py-6 last:border-b"
              >
                <span className="type-display text-2xl leading-none" style={{ color: ACCENT_SOLID[pkg.accent] }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[clamp(1.15rem,1.8vw,1.45rem)] font-semibold leading-snug text-charcoal">{h}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {pkg.tiers.length ? (
        <section className="relative overflow-hidden bg-brand-soft px-5 py-20 sm:px-8 sm:py-28">
          <div className="contours absolute inset-0 bg-white opacity-70" />
          <div className="relative mx-auto max-w-content">
            <h2 className="type-display mb-12 max-w-4xl text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
              <SplitLines lines={[pkg.tiersTitle || "Pricing"]} />
            </h2>
            <div className="grid items-stretch gap-4 lg:grid-cols-3">
              {pkg.tiers.map((tier, i) => (
                <motion.article
                  key={tier.label + i}
                  initial={reduce ? false : { opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.85, delay: i * 0.1, ease: EASE }}
                  className={`relative flex flex-col gap-5 overflow-hidden rounded-4xl p-7 sm:p-9 ${
                    tier.highlight ? "text-white shadow-spectrum" : "border border-charcoal/10 bg-white text-charcoal shadow-soft"
                  }`}
                  style={tier.highlight ? { backgroundImage: ACCENT_GRADIENT[pkg.accent] } : undefined}
                >
                  {tier.highlight ? <div className="contours absolute inset-0 bg-white opacity-20" /> : null}
                  <p className={`relative font-mono text-[11px] uppercase tracking-[0.16em] ${tier.highlight ? "text-white/90" : "text-slate-warm"}`}>{tier.label}</p>
                  <p className="type-display relative text-[clamp(3.8rem,5.4vw,5rem)] leading-none">{tier.price}</p>
                  {tier.note ? <p className={`relative text-[15px] font-semibold ${tier.highlight ? "text-white" : "text-charcoal"}`}>{tier.note}</p> : null}
                  <ul className="relative flex flex-col gap-3">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5 text-[15px] leading-snug">
                        <CheckCircle size={20} weight="fill" className={`mt-px shrink-0 ${tier.highlight ? "text-white" : "text-coral"}`} aria-hidden />
                        {perk}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              ))}
            </div>
            {pkg.tiersNote ? <p className="mt-8 max-w-[70ch] text-[15px] font-medium text-charcoal">{pkg.tiersNote}</p> : null}
            <div className="mt-8">
              <CtaButton href={href} label={pkg.cta.label} whatsapp={whatsapp} trackName={pkg.title} />
            </div>
          </div>
        </section>
      ) : null}

      {page.testimonials.enabled ? <TestimonialsStrip title={page.testimonials.title} intro={page.testimonials.intro} items={testimonials} /> : null}

      {pkg.faqs.length ? <Faqs faqs={pkg.faqs} /> : null}

      {pkg.disclaimer ? (
        <div className="px-5 sm:px-8">
          <p className="mx-auto flex max-w-content items-start gap-3 rounded-2xl border border-charcoal/10 bg-white p-5 text-[14px] leading-relaxed text-slate-warm">
            <Info size={20} className="mt-0.5 shrink-0" aria-hidden /> {pkg.disclaimer}
          </p>
        </div>
      ) : null}

      {pkg.showUpsells ? (
        <>
          <AddOns addOns={page.addOns} contact={contact} />
          <Masterclass masterclass={page.masterclass} contact={contact} />
        </>
      ) : null}

      <section className="px-3 py-10 sm:px-4 sm:py-16">
        <div
          onPointerMove={trackPointer}
          className="relative isolate mx-auto max-w-[1680px] overflow-hidden rounded-[1.75rem] text-white shadow-spectrum sm:rounded-[2.4rem]"
          style={{ backgroundImage: ACCENT_GRADIENT[pkg.accent] }}
        >
          <div className="contours absolute inset-0 -z-10 bg-white opacity-20" />
          <div className="mx-auto flex max-w-content flex-col gap-7 px-6 py-20 sm:px-10 sm:py-24">
            <h2 className="type-display max-w-4xl text-[clamp(2.8rem,6vw,5.6rem)] leading-[0.88] [text-shadow:0_2px_30px_rgba(27,26,26,0.18)]">
              <SplitLines lines={[pkg.title]} />
            </h2>
            {pkg.summary ? <p className="max-w-[52ch] text-lg leading-relaxed text-white/95">{pkg.summary}</p> : null}
            <div className="flex flex-wrap items-center gap-4">
              <CtaButton href={href} label={pkg.cta.label} whatsapp={whatsapp} trackName={pkg.title} variant="light" />
            </div>
            <ContactLine contact={contact} className="text-white/90 [&_a:hover]:text-white" />
          </div>
        </div>
      </section>
    </>
  );
}

function Faqs({ faqs }: { faqs: Package["faqs"] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-content gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="type-display text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.9] text-charcoal">
          <SplitLines lines={["Questions"]} />
        </h2>
        <div className="flex flex-col">
          {faqs.map((f, i) => (
            <div key={f.question + i} className="border-t border-charcoal/10 last:border-b">
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-semibold text-charcoal"
              >
                {f.question}
                <CaretDown size={20} className={`shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {open === i ? (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <p className="pb-6 text-[16px] leading-relaxed text-slate-warm">{f.answer}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
