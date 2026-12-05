import { ScrollWords } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";

export function Statement({ section }: { section: SectionOf<"statement"> }) {
  return (
    <section id={section.anchor || undefined} className="relative overflow-hidden px-5 py-24 sm:px-8 sm:py-36">
      <div className="contours absolute inset-0 bg-brand-spectrum opacity-[0.09]" />
      <div className="relative mx-auto grid max-w-content gap-10 lg:grid-cols-[220px_1fr]">
        <p className="flex h-fit items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-warm lg:sticky lg:top-32">
          <span className="h-px w-8 bg-coral" />
          {section.label}
        </p>
        <ScrollWords
          text={section.text}
          highlight={section.highlight}
          className="type-display text-[clamp(2.5rem,6vw,5.6rem)] leading-[0.94] text-charcoal"
        />
      </div>
    </section>
  );
}
