import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { Parallax, Reveal, SplitLines, Tilt } from "@/components/motion/primitives";
import type { SectionOf } from "@/lib/content/schema";
import { AboutHighlights } from "./AboutHighlights";

export function About({ section }: { section: SectionOf<"about"> }) {
  return (
    <section id={section.anchor || undefined} className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-content items-start gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
        <div className="relative">
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-4xl bg-rose-mist shadow-lift">
            <Parallax range={36} className="absolute -inset-y-[8%] inset-x-0">
              <Image
                src={section.image.src}
                alt={section.image.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover object-top"
              />
            </Parallax>
          </Reveal>
          {section.secondaryImage.src ? (
            <Reveal delay={0.25} className="absolute -bottom-8 -right-3 w-[34%] sm:-right-8">
              <Tilt max={12} className="overflow-hidden rounded-3xl border-4 border-white bg-white shadow-lift">
                <div className="relative aspect-[3/4]">
                  <Image src={section.secondaryImage.src} alt={section.secondaryImage.alt} fill sizes="200px" className="object-cover" />
                </div>
              </Tilt>
            </Reveal>
          ) : null}
          {section.caption ? (
            <Reveal delay={0.1}>
              <p className="mt-14 max-w-[22rem] border-l-2 border-coral pl-4 text-lg font-semibold leading-snug text-charcoal">
                {section.caption}
              </p>
            </Reveal>
          ) : null}
        </div>

        <div className="flex flex-col gap-8 lg:pt-6">
          <h2 className="type-display text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.9] text-charcoal">
            <SplitLines lines={[section.title]} />
          </h2>
          {section.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.05 * i}>
              <p className="max-w-[62ch] text-[16.5px] leading-relaxed text-slate-warm">{p}</p>
            </Reveal>
          ))}
          {section.principles.length ? (
            <Reveal className="rounded-4xl bg-brand-soft p-6 sm:p-8">
              <p className="mb-5 text-sm font-semibold text-charcoal">{section.principlesTitle}</p>
              <ul className="grid gap-4 sm:grid-cols-2">
                {section.principles.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] leading-snug text-charcoal">
                    <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-coral" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}
        </div>
      </div>
      <AboutHighlights title={section.highlightsTitle} items={section.highlights} />
    </section>
  );
}
