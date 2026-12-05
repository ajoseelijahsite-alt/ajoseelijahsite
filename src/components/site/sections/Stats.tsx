import { CountUp, Reveal } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";

const BAR = ["bg-brand-blue", "bg-brand-red", "bg-brand-yellow", "bg-brand-green"];

export function Stats({ section }: { section: SectionOf<"stats"> }) {
  if (!section.items.length) return null;
  return (
    <section id={section.anchor || undefined} className="px-5 py-16 sm:px-8 sm:py-24">
      <dl className="mx-auto grid max-w-content divide-y divide-charcoal/10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {section.items.map((item, i) => (
          <Reveal key={item.label} delay={i * 0.08} className="flex flex-col gap-4 py-8 md:px-10 md:py-2 md:first:pl-0">
            <span className={`h-1 w-12 rounded-full ${BAR[i % BAR.length]}`} />
            <dt className="order-2 max-w-[18rem] text-[15px] leading-snug text-slate-warm">{item.label}</dt>
            <dd className="type-display order-1 text-[clamp(4rem,8vw,7rem)] leading-[0.85] text-charcoal">
              <CountUp value={item.value} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
