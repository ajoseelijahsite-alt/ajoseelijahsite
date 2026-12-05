"use client";

import { ArrowUpRight, EnvelopeSimple, Phone, WhatsappLogo } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { Magnetic } from "@/components/motion/primitives";
import { telLink, whatsappLink } from "@/components/ui/SmartLink";
import type { Accent, Package, Settings } from "@/lib/content/schema";

// Each accent is a slice of the brand spectrum, so every tile stays on-brand.
export const ACCENT_GRADIENT: Record<Accent, string> = {
  spectrum: "linear-gradient(120deg, #0084CB 0%, #E91D35 38%, #FFC700 68%, #01AA75 100%)",
  blue: "linear-gradient(135deg, #0084CB 0%, #0aa0b8 55%, #01AA75 100%)",
  red: "linear-gradient(135deg, #E91D35 0%, #FF2418 45%, #FFC700 100%)",
  yellow: "linear-gradient(135deg, #FFC700 0%, #FF8a1f 55%, #FF2418 100%)",
  green: "linear-gradient(135deg, #01AA75 0%, #0084CB 100%)",
};

export const ACCENT_SOLID: Record<Accent, string> = {
  spectrum: "#0084CB",
  blue: "#0084CB",
  red: "#E91D35",
  yellow: "#c98f00",
  green: "#01AA75",
};

/**
 * Sizes the big outlined package code so longer codes (e.g. MMMoney) take
 * about the same width as a few capitals, and keeps the casing as typed.
 * `budget` is the width allowed, measured in capital letters.
 */
export function codeStyle(code: string, size: string, budget = 4): CSSProperties {
  let units = 0;
  for (const ch of code) units += /[A-Z0-9]/.test(ch) ? (/[I1]/.test(ch) ? 0.5 : 1) : /[ijl]/.test(ch) ? 0.4 : 0.8;
  const scale = Math.min(1, budget / Math.max(units, 1));
  return { fontSize: scale === 1 ? size : `calc(${size} * ${scale.toFixed(3)})`, textTransform: "none" };
}

/** Fires a Meta Pixel event when the pixel is installed (Admin > Settings). */
export function track(event: string, params?: Record<string, unknown>) {
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  fbq?.("track", event, params);
}

export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
}

export function packageHref(pkg: Package, contact: Settings["contact"]) {
  if (pkg.cta.kind === "link") return pkg.cta.href;
  return whatsappLink(contact.whatsapp, pkg.cta.message);
}

export function detailHref(pkg: Package): string | null {
  if (pkg.detailPage) return `/packages/${pkg.slug}`;
  return pkg.moreLink.href || null;
}

/** The main call to action for a package: WhatsApp chat or an external link, with ad tracking. */
export function CtaButton({
  href,
  label,
  whatsapp,
  trackName,
  variant = "primary",
  className = "",
}: {
  href: string;
  label: string;
  whatsapp: boolean;
  trackName: string;
  variant?: "primary" | "light" | "dark";
  className?: string;
}) {
  const styles = {
    primary: "bg-coral text-white shadow-glow hover:bg-coral-deep",
    light: "bg-white text-charcoal shadow-soft hover:bg-rose-mist",
    dark: "bg-charcoal text-white hover:bg-black",
  }[variant];
  return (
    <Magnetic>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(whatsapp ? "Contact" : "Lead", { content_name: trackName })}
        className={`group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-[0.97] ${styles} ${className}`}
      >
        {whatsapp ? <WhatsappLogo size={18} weight="fill" /> : null}
        {label}
        {!whatsapp ? (
          <ArrowUpRight size={16} weight="bold" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        ) : null}
      </a>
    </Magnetic>
  );
}

/** Price sticker styled after the yellow price bubble on the flyers. */
export function PriceSticker({ pkg, className = "" }: { pkg: Package; className?: string }) {
  if (!pkg.price) return null;
  const onYellow = pkg.accent === "yellow";
  return (
    <div
      className={`inline-flex -rotate-3 flex-col rounded-2xl border-2 border-charcoal px-4 py-2.5 text-charcoal shadow-[4px_4px_0_#1B1A1A] ${
        onYellow ? "bg-white" : "bg-brand-yellow"
      } ${className}`}
    >
      <span className="flex items-baseline gap-2">
        <span className="type-display text-4xl leading-none">{pkg.price}</span>
        {pkg.oldPrice ? <span className="text-lg font-bold leading-none line-through decoration-2 opacity-70">{pkg.oldPrice}</span> : null}
      </span>
      {pkg.priceNote ? <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em]">{pkg.priceNote}</span> : null}
    </div>
  );
}

/** Phone and email line shown under each package, as the client asked. */
export function ContactLine({ contact, className = "" }: { contact: Settings["contact"]; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[14px] text-slate-warm ${className}`}>
      <a href={telLink(contact.phone)} className="inline-flex items-center gap-1.5 transition hover:text-coral">
        <Phone size={16} weight="duotone" /> {contact.phone}
      </a>
      <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 break-all transition hover:text-coral">
        <EnvelopeSimple size={16} weight="duotone" /> {contact.email}
      </a>
    </p>
  );
}

export function Chip({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "glass" }) {
  return (
    <span
      className={`rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] ${
        tone === "glass" ? "border border-white/40 bg-white/15 text-white backdrop-blur" : "border border-charcoal/12 bg-white text-charcoal"
      }`}
    >
      {children}
    </span>
  );
}
