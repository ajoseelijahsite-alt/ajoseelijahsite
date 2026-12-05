"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { EASE, SplitLines, trackPointer } from "@/components/motion/primitives";
import { BrandIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/components/ui/SmartLink";
import type { PackagesPage, Settings } from "@/lib/content/schema";
import { CtaButton, fillTemplate } from "./shared";

const ADDON_SURFACES = ["bg-brand-soft", "bg-rose-mist/70", "bg-white"];

export function AddOns({ addOns, contact }: { addOns: PackagesPage["addOns"]; contact: Settings["contact"] }) {
  const reduce = useReducedMotion();
  if (!addOns.enabled || !addOns.items.length) return null;
  return (
    <section id="add-ons" className="scroll-mt-28 px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-content">
        <div className="mb-12 max-w-3xl">
          <h2 className="type-display text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[addOns.title]} />
          </h2>
          {addOns.intro ? <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-slate-warm">{addOns.intro}</p> : null}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {addOns.items.map((item, i) => (
            <motion.article
              key={item.title + i}
              initial={reduce ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
              onPointerMove={trackPointer}
              className={`group relative isolate flex flex-col gap-4 overflow-hidden rounded-4xl border border-charcoal/8 p-7 sm:p-8 ${ADDON_SURFACES[i % ADDON_SURFACES.length]}`}
            >
              <div className="contours absolute inset-0 -z-10 bg-brand-spectrum opacity-[0.12]" />
              <span className="grid size-14 place-items-center rounded-2xl bg-white text-charcoal shadow-soft transition-transform duration-500 group-hover:-rotate-6">
                <BrandIcon name={item.icon} size={28} />
              </span>
              <h3 className="type-display text-4xl leading-[0.9] text-charcoal">{item.title}</h3>
              <p className="text-[15.5px] leading-relaxed text-charcoal">{item.description}</p>
              <p className="text-[14px] leading-relaxed text-slate-warm">{item.audience}</p>
              <div className="mt-auto pt-2">
                <CtaButton
                  href={whatsappLink(contact.whatsapp, fillTemplate(addOns.message, { title: item.title }))}
                  label={addOns.ctaLabel}
                  whatsapp
                  trackName={`Add-on: ${item.title}`}
                  variant="dark"
                />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Masterclass({ masterclass, contact }: { masterclass: PackagesPage["masterclass"]; contact: Settings["contact"] }) {
  const reduce = useReducedMotion();
  if (!masterclass.enabled || !masterclass.tiers.length) return null;
  return (
    <section id="masterclass" className="relative scroll-mt-28 overflow-hidden bg-brand-soft px-5 py-20 sm:px-8 sm:py-28">
      <div className="contours absolute inset-0 bg-white opacity-70" />
      <div className="relative mx-auto max-w-content">
        <div className="mb-12 max-w-3xl">
          <h2 className="type-display text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[masterclass.title]} />
          </h2>
          {masterclass.intro ? <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-slate-warm">{masterclass.intro}</p> : null}
        </div>
        <div className="grid items-stretch gap-4 lg:grid-cols-3">
          {masterclass.tiers.map((tier, i) => (
            <motion.article
              key={tier.name + i}
              initial={reduce ? false : { opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: i * 0.1, ease: EASE }}
              className={`relative flex flex-col gap-6 overflow-hidden rounded-4xl p-7 sm:p-9 ${
                tier.highlight ? "bg-brand-spectrum text-white shadow-spectrum lg:-my-4 lg:py-12" : "border border-charcoal/10 bg-white text-charcoal shadow-soft"
              }`}
            >
              {tier.highlight ? <div className="contours absolute inset-0 bg-white opacity-20" /> : null}
              <div className="relative">
                <p className={`font-mono text-[11px] uppercase tracking-[0.16em] ${tier.highlight ? "text-white/90" : "text-slate-warm"}`}>{tier.level}</p>
                <h3 className="type-display mt-2 text-[clamp(2rem,2.8vw,2.7rem)] leading-[0.92]">{tier.name}</h3>
                <p className={`mt-2 text-[15px] ${tier.highlight ? "text-white/90" : "text-slate-warm"}`}>{tier.duration}</p>
              </div>
              <p className="type-display relative text-[clamp(3.6rem,5vw,4.6rem)] leading-none [text-shadow:0_2px_24px_rgba(27,26,26,0.12)]">{tier.price}</p>
              <ul className="relative flex flex-col gap-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[15px] leading-snug">
                    <CheckCircle size={20} weight="fill" className={`mt-px shrink-0 ${tier.highlight ? "text-white" : "text-coral"}`} aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="relative mt-auto pt-2">
                <CtaButton
                  href={whatsappLink(contact.whatsapp, fillTemplate(masterclass.message, { name: tier.name, price: tier.price, level: tier.level }))}
                  label={masterclass.ctaLabel}
                  whatsapp
                  trackName={`Masterclass: ${tier.name}`}
                  variant={tier.highlight ? "light" : "primary"}
                  className="w-full"
                />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
