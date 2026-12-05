import type { HomeSection, Package, Settings } from "@/lib/content/schema";
import { About } from "./sections/About";
import { BookFeature } from "./sections/BookFeature";
import { Contact } from "./sections/Contact";
import { Contrast } from "./sections/Contrast";
import { CtaPanel } from "./sections/CtaPanel";
import { Gallery } from "./sections/Gallery";
import { Hero } from "./sections/Hero";
import { Marquee } from "./sections/Marquee";
import { PackagesTeaser } from "./sections/PackagesTeaser";
import { Process } from "./sections/Process";
import { Reasons } from "./sections/Reasons";
import { Services } from "./sections/Services";
import { Statement } from "./sections/Statement";
import { Stats } from "./sections/Stats";
import { Testimonials } from "./sections/Testimonials";

export function SectionRenderer({ sections, settings, packages }: { sections: HomeSection[]; settings: Settings; packages: Package[] }) {
  return (
    <>
      {sections
        .filter((s) => s.enabled)
        .map((s) => {
          switch (s.type) {
            case "hero":
              return <Hero key={s.key} section={s} />;
            case "stats":
              return <Stats key={s.key} section={s} />;
            case "statement":
              return <Statement key={s.key} section={s} />;
            case "about":
              return <About key={s.key} section={s} />;
            case "contrast":
              return <Contrast key={s.key} section={s} />;
            case "services":
              return <Services key={s.key} section={s} />;
            case "packages":
              return <PackagesTeaser key={s.key} section={s} packages={packages} />;
            case "marquee":
              return <Marquee key={s.key} section={s} />;
            case "book":
              return <BookFeature key={s.key} section={s} />;
            case "reasons":
              return <Reasons key={s.key} section={s} />;
            case "process":
              return <Process key={s.key} section={s} />;
            case "testimonials":
              return <Testimonials key={s.key} section={s} />;
            case "gallery":
              return <Gallery key={s.key} section={s} />;
            case "cta":
              return <CtaPanel key={s.key} section={s} />;
            case "contact":
              return <Contact key={s.key} section={s} contact={settings.contact} />;
            default:
              return null;
          }
        })}
    </>
  );
}
