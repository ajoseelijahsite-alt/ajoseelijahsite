import { z } from "zod";

/*
 * The whole website's editable content lives in one JSON document that
 * follows this schema. The admin edits it; the public pages render it.
 */

export const LinkSchema = z.object({
  label: z.string().max(80),
  href: z.string().max(500),
});

export const ImageSchema = z.object({
  src: z.string().max(1000),
  alt: z.string().max(300),
});

const base = {
  key: z.string().min(1).max(60),
  enabled: z.boolean(),
  anchor: z.string().max(60),
};

export const HeroSection = z.object({
  ...base,
  type: z.literal("hero"),
  eyebrow: z.string().max(120),
  headline: z.array(z.string().max(60)).min(1).max(4),
  subtext: z.string().max(400),
  primaryCta: LinkSchema,
  secondaryCta: LinkSchema,
  image: ImageSchema,
});

export const StatsSection = z.object({
  ...base,
  type: z.literal("stats"),
  items: z.array(z.object({ value: z.string().max(30), label: z.string().max(120) })).max(6),
});

export const StatementSection = z.object({
  ...base,
  type: z.literal("statement"),
  label: z.string().max(80),
  text: z.string().max(600),
  highlight: z.string().max(200),
});

export const AboutSection = z.object({
  ...base,
  type: z.literal("about"),
  title: z.string().max(160),
  paragraphs: z.array(z.string().max(1200)).max(6),
  principlesTitle: z.string().max(120),
  principles: z.array(z.string().max(160)).max(8),
  image: ImageSchema,
  secondaryImage: ImageSchema,
  caption: z.string().max(160),
});

export const ContrastSection = z.object({
  ...base,
  type: z.literal("contrast"),
  title: z.string().max(200),
  before: z.object({ label: z.string().max(60), title: z.string().max(80), text: z.string().max(300) }),
  after: z.object({
    label: z.string().max(60),
    title: z.string().max(80),
    text: z.string().max(300),
    stamp: z.string().max(20),
  }),
});

export const ServicesSection = z.object({
  ...base,
  type: z.literal("services"),
  title: z.string().max(160),
  intro: z.string().max(400),
  items: z
    .array(
      z.object({
        code: z.string().max(6),
        icon: z.string().max(40),
        title: z.string().max(80),
        lead: z.string().max(120),
        description: z.string().max(500),
        tags: z.array(z.string().max(40)).max(5),
        cta: LinkSchema,
      }),
    )
    .max(8),
});

export const MarqueeSection = z.object({
  ...base,
  type: z.literal("marquee"),
  words: z.array(z.string().max(40)).min(1).max(10),
});

export const BookSection = z.object({
  ...base,
  type: z.literal("book"),
  kicker: z.string().max(80),
  title: z.string().max(120),
  description: z.string().max(500),
  image: ImageSchema,
  cta: LinkSchema,
});

export const ReasonsSection = z.object({
  ...base,
  type: z.literal("reasons"),
  title: z.string().max(200),
  items: z.array(z.object({ icon: z.string().max(40), title: z.string().max(160) })).max(9),
});

export const ProcessSection = z.object({
  ...base,
  type: z.literal("process"),
  title: z.string().max(160),
  intro: z.string().max(400),
  steps: z.array(z.object({ title: z.string().max(60), text: z.string().max(300) })).min(1).max(6),
});

export const TestimonialsSection = z.object({
  ...base,
  type: z.literal("testimonials"),
  title: z.string().max(200),
  items: z
    .array(z.object({ quote: z.string().max(600), name: z.string().max(80), role: z.string().max(120) }))
    .max(12),
  image: ImageSchema,
  caption: z.string().max(160),
});

export const GallerySection = z.object({
  ...base,
  type: z.literal("gallery"),
  title: z.string().max(160),
  intro: z.string().max(300),
  items: z.array(ImageSchema).max(40),
});

export const CtaSection = z.object({
  ...base,
  type: z.literal("cta"),
  title: z.string().max(200),
  text: z.string().max(400),
  primaryCta: LinkSchema,
  secondaryCta: LinkSchema,
  wordmark: z.string().max(24),
});

export const ContactSection = z.object({
  ...base,
  type: z.literal("contact"),
  title: z.string().max(200),
  intro: z.string().max(400),
  formTitle: z.string().max(80),
  submitLabel: z.string().max(40),
  successMessage: z.string().max(300),
});

export const HomeSectionSchema = z.discriminatedUnion("type", [
  HeroSection,
  StatsSection,
  StatementSection,
  AboutSection,
  ContrastSection,
  ServicesSection,
  MarqueeSection,
  BookSection,
  ReasonsSection,
  ProcessSection,
  TestimonialsSection,
  GallerySection,
  CtaSection,
  ContactSection,
]);

export const SettingsSchema = z.object({
  siteName: z.string().max(80),
  tagline: z.string().max(160),
  logo: z.string().max(1000),
  logoMark: z.string().max(1000),
  contact: z.object({
    phone: z.string().max(40),
    whatsapp: z.string().max(40),
    email: z.string().max(120),
    location: z.string().max(120),
  }),
  socials: z.array(LinkSchema).max(10),
  nav: z.array(LinkSchema).max(8),
  navCta: LinkSchema,
  seo: z.object({
    title: z.string().max(120),
    description: z.string().max(300),
    ogImage: z.string().max(1000),
  }),
  footer: z.object({
    blurb: z.string().max(400),
    closingLine: z.string().max(160),
    wordmark: z.string().max(24),
  }),
  analytics: z.object({ metaPixelId: z.string().max(30) }),
});

export const BookPageSchema = z.object({
  seo: z.object({ title: z.string().max(120), description: z.string().max(300) }),
  hero: z.object({
    kicker: z.string().max(80),
    title: z.string().max(120),
    subtitle: z.string().max(300),
    body: z.string().max(800),
    image: ImageSchema,
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
    chips: z.array(z.string().max(60)).max(8),
  }),
  outcomesTitle: z.string().max(160),
  outcomes: z.array(z.string().max(160)).max(12),
  problem: z.object({
    title: z.string().max(200),
    text: z.string().max(600),
    painPoints: z.array(z.string().max(200)).max(8),
  }),
  parts: z.object({
    title: z.string().max(160),
    intro: z.string().max(400),
    items: z.array(z.object({ title: z.string().max(120), text: z.string().max(400) })).max(10),
  }),
  showcase: z.object({
    title: z.string().max(200),
    text: z.string().max(600),
    image: ImageSchema,
    facts: z.array(z.object({ value: z.string().max(30), label: z.string().max(120) })).max(4),
  }),
  cta: z.object({
    title: z.string().max(200),
    text: z.string().max(400),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
  }),
});

export const SiteContentSchema = z.object({
  schemaVersion: z.literal(1),
  updatedAt: z.string(),
  updatedBy: z.string(),
  settings: SettingsSchema,
  home: z.object({ sections: z.array(HomeSectionSchema).max(30) }),
  book: BookPageSchema,
});

export type Link = z.infer<typeof LinkSchema>;
export type ImageRef = z.infer<typeof ImageSchema>;
export type HomeSection = z.infer<typeof HomeSectionSchema>;
export type HomeSectionType = HomeSection["type"];
export type SectionOf<T extends HomeSectionType> = Extract<HomeSection, { type: T }>;
export type Settings = z.infer<typeof SettingsSchema>;
export type BookPage = z.infer<typeof BookPageSchema>;
export type SiteContent = z.infer<typeof SiteContentSchema>;
