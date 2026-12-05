"use client";

import { ArrowUpRight, CheckCircle, EnvelopeSimple, MapPin, Phone, WhatsappLogo } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type FormEvent } from "react";
import { EASE, Reveal, SplitLines } from "@/components/motion/primitives";
import { telLink, whatsappLink } from "@/components/ui/SmartLink";
import type { SectionOf, Settings } from "@/lib/content/schema";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

const input =
  "w-full rounded-2xl border border-charcoal/15 bg-white px-4 py-3.5 text-[15px] text-charcoal outline-none transition placeholder:text-slate-warm/70 focus:border-coral focus:ring-4 focus:ring-coral/15";

export function Contact({ section, contact }: { section: SectionOf<"contact">; contact: Settings["contact"] }) {
  const reduce = useReducedMotion();
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? "Something went wrong. Please try again.");
      form.reset();
      setStatus({ kind: "sent" });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    }
  }

  const methods = [
    { icon: Phone, label: "Call", value: contact.phone, href: telLink(contact.phone) },
    contact.whatsapp
      ? { icon: WhatsappLogo, label: "WhatsApp", value: "Chat with the team", href: whatsappLink(contact.whatsapp, "Hello, I would like to book a session with Elijah.") }
      : null,
    { icon: EnvelopeSimple, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: MapPin, label: "Location", value: contact.location, href: "" },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string }[];

  return (
    <section id={section.anchor || undefined} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-content gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <h2 className="type-display text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-slate-warm">{section.intro}</p>
          </Reveal>
          <ul className="mt-10 border-b border-charcoal/10">
            {methods.map((m, i) => {
              const Icon = m.icon;
              const content = (
                <>
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-charcoal transition-colors group-hover:bg-coral group-hover:text-white">
                    <Icon size={22} weight="duotone" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-warm">{m.label}</span>
                    <span className="block break-all text-[16px] font-semibold text-charcoal">{m.value}</span>
                  </span>
                  {m.href ? (
                    <ArrowUpRight size={20} className="text-slate-warm transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-coral" />
                  ) : null}
                </>
              );
              return (
                <motion.li
                  key={m.label}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.7, delay: i * 0.06, ease: EASE }}
                  className="border-t border-charcoal/10"
                >
                    {m.href ? (
                      <a
                        href={m.href}
                        target={m.href.startsWith("http") ? "_blank" : undefined}
                        rel={m.href.startsWith("http") ? "noopener noreferrer" : undefined}
                        className="group flex items-center gap-4 py-4"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="group flex items-center gap-4 py-4">{content}</div>
                    )}
                </motion.li>
              );
            })}
          </ul>
        </div>

        <Reveal delay={0.1}>
          <div className="relative overflow-hidden rounded-4xl border border-charcoal/10 bg-white p-6 shadow-lift sm:p-10">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-spectrum" />
            <AnimatePresence mode="wait">
              {status.kind === "sent" ? (
                <motion.div
                  key="sent"
                  initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="flex min-h-[420px] flex-col items-start justify-center gap-5"
                  role="status"
                >
                  <CheckCircle size={56} weight="fill" className="text-brand-green" />
                  <h3 className="type-display text-5xl leading-[0.9] text-charcoal">Request received</h3>
                  <p className="max-w-[40ch] text-[15px] leading-relaxed text-slate-warm">{section.successMessage}</p>
                  <button type="button" onClick={() => setStatus({ kind: "idle" })} className="text-[15px] font-semibold text-coral">
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} initial={false} exit={{ opacity: 0 }} className="flex flex-col gap-5">
                  <h3 className="type-display text-4xl leading-[0.9] text-charcoal sm:text-5xl">{section.formTitle}</h3>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="flex flex-col gap-2 text-sm font-medium text-charcoal">
                      Full name
                      <input name="name" autoComplete="name" required maxLength={120} className={input} />
                    </label>
                    <label className="flex flex-col gap-2 text-sm font-medium text-charcoal">
                      Email address
                      <input name="email" type="email" autoComplete="email" required maxLength={160} className={input} />
                    </label>
                  </div>
                  <label className="flex flex-col gap-2 text-sm font-medium text-charcoal">
                    Phone or WhatsApp <span className="-mt-1 text-xs font-normal text-slate-warm">Optional</span>
                    <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={input} />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-medium text-charcoal">
                    Message
                    <textarea name="message" rows={5} required maxLength={4000} className={`${input} resize-y`} />
                  </label>
                  <label aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    Company
                    <input name="company" tabIndex={-1} autoComplete="off" />
                  </label>
                  {status.kind === "error" ? (
                    <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-deep">
                      {status.message}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={status.kind === "sending"}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-coral px-6 py-4 text-[15px] font-semibold text-white shadow-glow transition hover:bg-coral-deep active:scale-[0.98] disabled:opacity-70"
                  >
                    {status.kind === "sending" ? "Sending..." : section.submitLabel}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
