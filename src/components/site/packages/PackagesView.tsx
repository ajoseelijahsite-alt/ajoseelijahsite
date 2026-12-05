"use client";

import { EnvelopeSimple, Phone, WhatsappLogo } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { EASE, SplitLines, trackPointer } from "@/components/motion/primitives";
import { telLink, whatsappLink } from "@/components/ui/SmartLink";
import { TestimonialsStrip } from "@/components/site/testimonials/TestimonialsStrip";
import type { PackagesPage, Settings, Testimonial } from "@/lib/content/schema";
import { PackageTile } from "./PackageTile";
import { CtaButton } from "./shared";
import { AddOns, Masterclass } from "./Upsells";

export function PackagesView({ page, contact, testimonials }: { page: PackagesPage; contact: Settings["contact"]; testimonials: Testimonial[] }) {
  const reduce = useReducedMotion();
  const items = page.items.filter((p) => p.enabled);
  const generalChat = whatsappLink(contact.whatsapp, "Hello, I'd like to know which package is right for me. My name is ");

  return (
    <>
      <section className="relative overflow-hidden px-5 pb-12 pt-[120px] sm:px-8 sm:pb-16 sm:pt-[150px]">
        <div className="contours absolute inset-0 bg-brand-spectrum opacity-[0.16]" />
        <div className="relative mx-auto max-w-content">
          <motion.p
            initial={reduce ? false : { opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-coral"
          >
            <span className="h-px w-10 bg-coral" />
            {page.hero.eyebrow}
          </motion.p>
          <h1 className="type-display mt-6 max-w-5xl text-[clamp(3.2rem,8vw,7.6rem)] leading-[0.86] text-charcoal">
            <SplitLines lines={[page.hero.title]} onMount delay={0.1} />
          </h1>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
            className="mt-7 flex flex-col gap-6"
          >
            <p className="max-w-[56ch] text-lg leading-relaxed text-slate-warm">{page.hero.intro}</p>
            <div className="flex flex-wrap gap-2">
              <a href={generalChat} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black">
                <WhatsappLogo size={18} weight="fill" /> WhatsApp
              </a>
              <a href={telLink(contact.phone)} className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-coral hover:text-coral">
                <Phone size={18} /> {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-coral hover:text-coral">
                <EnvelopeSimple size={18} /> Email
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-5 pb-12 sm:px-8 sm:pb-20">
        <div className="mx-auto grid max-w-content gap-x-6 gap-y-14 md:grid-cols-2">
          {items.map((pkg, i) => (
            <PackageTile key={pkg.id} pkg={pkg} contact={contact} featured={i === 0} index={i} />
          ))}
        </div>
      </section>

      {page.testimonials.enabled ? <TestimonialsStrip title={page.testimonials.title} intro={page.testimonials.intro} items={testimonials} /> : null}

      <AddOns addOns={page.addOns} contact={contact} />
      <Masterclass masterclass={page.masterclass} contact={contact} />

      <section className="px-3 py-10 sm:px-4 sm:py-16">
        <div
          onPointerMove={trackPointer}
          className="relative isolate mx-auto max-w-[1680px] overflow-hidden rounded-[1.75rem] bg-brand-spectrum text-white shadow-spectrum sm:rounded-[2.4rem]"
        >
          <div className="contours absolute inset-0 -z-10 bg-white opacity-20" />
          <div className="mx-auto flex max-w-content flex-col gap-7 px-6 py-20 sm:px-10 sm:py-24">
            <h2 className="type-display max-w-4xl text-[clamp(2.8rem,6vw,5.6rem)] leading-[0.88] [text-shadow:0_2px_30px_rgba(27,26,26,0.16)]">
              <SplitLines lines={[page.closing.title]} />
            </h2>
            <p className="max-w-[50ch] text-lg leading-relaxed text-white/92">{page.closing.text}</p>
            <div className="flex flex-wrap items-center gap-4">
              <CtaButton href={generalChat} label="Chat on WhatsApp" whatsapp trackName="Packages: general enquiry" variant="light" />
              <a href={telLink(contact.phone)} className="text-[15px] font-semibold text-white underline-offset-4 hover:underline">
                Or call {contact.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
