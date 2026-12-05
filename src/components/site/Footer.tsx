"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { EASE } from "@/components/motion/primitives";
import { SmartLink, telLink, whatsappLink } from "@/components/ui/SmartLink";
import type { Settings } from "@/lib/content/schema";

const SPECTRUM = "linear-gradient(100deg, #0084cb 0%, #e91d35 38%, #ffc700 68%, #01aa75 100%)";

function Wordmark({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const letters = Array.from(text);
  const n = Math.max(letters.length - 1, 1);
  return (
    <motion.p
      aria-hidden
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045 } } }}
      className="type-display flex select-none justify-between overflow-hidden text-[15.4vw] leading-[0.82] xl:text-[14.4rem]"
    >
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{ hidden: { y: "100%" }, show: { y: "0%", transition: { duration: 1.1, ease: EASE } } }}
          style={{
            backgroundImage: SPECTRUM,
            backgroundSize: `${letters.length * 100}% 100%`,
            backgroundPosition: `${(i / n) * 100}% 0`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </motion.p>
  );
}

export function Footer({ settings }: { settings: Settings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-charcoal/8 bg-white pt-20">
      <div className="mx-auto grid max-w-content gap-12 px-5 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="max-w-sm space-y-5">
          <Image src={settings.logo} alt={settings.siteName} width={146} height={45} className="h-11 w-auto" />
          <p className="text-[15px] leading-relaxed text-slate-warm">{settings.footer.blurb}</p>
        </div>
        <FooterColumn title="Explore">
          {settings.nav.map((item) => (
            <SmartLink key={item.href + item.label} href={item.href} className="transition-colors hover:text-coral">
              {item.label}
            </SmartLink>
          ))}
        </FooterColumn>
        <FooterColumn title="Get in touch">
          <a href={telLink(settings.contact.phone)} className="transition-colors hover:text-coral">
            {settings.contact.phone}
          </a>
          <a href={`mailto:${settings.contact.email}`} className="break-all transition-colors hover:text-coral">
            {settings.contact.email}
          </a>
          {settings.contact.whatsapp ? (
            <a
              href={whatsappLink(settings.contact.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-coral"
            >
              WhatsApp
            </a>
          ) : null}
          <span>{settings.contact.location}</span>
        </FooterColumn>
        {settings.socials.length ? (
          <FooterColumn title="Follow">
            {settings.socials.map((s) => (
              <SmartLink key={s.href} href={s.href} className="transition-colors hover:text-coral">
                {s.label}
              </SmartLink>
            ))}
          </FooterColumn>
        ) : (
          <div className="hidden md:block" />
        )}
      </div>

      <div className="mx-auto mt-20 max-w-content px-5 sm:px-8">
        <Wordmark text={settings.footer.wordmark} />
      </div>

      <div className="mx-auto flex max-w-content flex-col gap-2 border-t border-charcoal/8 px-5 py-6 text-[13px] text-slate-warm sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {year} {settings.siteName}. All rights reserved.
        </p>
        <p>{settings.footer.closingLine}</p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-warm/80">{title}</p>
      <div className="flex flex-col gap-2.5 text-[15px] text-charcoal">{children}</div>
    </div>
  );
}
