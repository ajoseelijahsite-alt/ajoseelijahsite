import { defaultPackagesPage } from "./packages-defaults";
import type { HomeSection, SiteContent } from "./schema";

/*
 * Built-in content. The site falls back to this until something is saved
 * from the admin, and "Reset to default" in the admin restores it.
 * Copy carried over from the previous site.
 */

const BOOK_URL = "https://selar.com/157bz9b7w4";
const PHONE_LINK = "tel:+2348085339900";

export const defaultContent: SiteContent = {
  schemaVersion: 2,
  updatedAt: "2026-12-05T00:00:00.000Z",
  updatedBy: "default",
  settings: {
    siteName: "The Ajose Elijah Company",
    tagline: "Wealth intelligence. Strategic execution. Scalable influence.",
    logo: "/images/icon2.png",
    logoMark: "/images/icon1.png",
    contact: {
      phone: "+234 808 533 9900",
      whatsapp: "2348085339900",
      email: "theajoseelijah@gmail.com",
      location: "Lagos, Nigeria",
    },
    socials: [],
    nav: [
      { label: "About", href: "/#about" },
      { label: "Services", href: "/#services" },
      { label: "Packages", href: "/packages" },
      { label: "Book", href: "/book" },
      { label: "Process", href: "/#process" },
      { label: "Contact", href: "/#contact" },
    ],
    navCta: { label: "Book a Session", href: "/#contact" },
    seo: {
      title: "The Ajose Elijah Company | Business Consulting, Coaching and Wealth Strategy",
      description:
        "The Ajose Elijah Company delivers premium business consulting, executive coaching, and strategic growth solutions.",
      ogImage: "/images/elijah-portrait-red.jpg",
    },
    footer: {
      blurb:
        "Business consulting, executive coaching and wealth strategy for entrepreneurs and organizations across Africa and beyond.",
      closingLine: "Build what you carry. Structure what you know. Scale what you create.",
      wordmark: "AJOSE ELIJAH",
    },
    analytics: { metaPixelId: "" },
  },
  home: {
    sections: [
      {
        key: "hero",
        type: "hero",
        enabled: true,
        anchor: "top",
        eyebrow: "Strategic advisory and wealth intelligence",
        headline: ["Build authority.", "Scale your business.", "Structure lasting wealth."],
        subtext:
          "Elijah Ajose helps entrepreneurs and organizations move from effort-driven growth to system-driven scale.",
        primaryCta: { label: "Book a Session", href: "#contact" },
        secondaryCta: { label: "Get the Book", href: "/book" },
        image: { src: "/images/elijah-portrait-red.jpg", alt: "Elijah Ajose" },
      },
      {
        key: "stats",
        type: "stats",
        enabled: true,
        anchor: "",
        items: [
          { value: "10+", label: "Years of consulting and strategy experience" },
          { value: "15,000+", label: "Individuals mentored and trained" },
          { value: "4", label: "Regions served: Africa, Europe, the UK and the Middle East" },
        ],
      },
      {
        key: "statement",
        type: "statement",
        enabled: true,
        anchor: "",
        label: "The mission",
        text: "Elijah Ajose helps people and organizations move from confusion to clarity, effort to structure, and survival to scalable success.",
        highlight: "survival to scalable success.",
      },
      {
        key: "about",
        type: "about",
        enabled: true,
        anchor: "about",
        title: "Architect of strategic wealth and scalable influence.",
        paragraphs: [
          "Founder of The Ajose Elijah Company (TAEC) and CEO of Mibitriz Global Multibiz (MGM), Elijah is known for translating complex ideas into structured and profitable systems. His turning point came when he realized ambition without financial intelligence limits growth. Since then, his work has been built on mastering the language of money, the psychology of scaling, and strategic value positioning.",
          "He has advised startups, coached leaders, and supported organizations across Africa, the UK, Europe, and the Middle East with market-entry strategy, operational structure, brand authority, and disciplined execution.",
        ],
        principlesTitle: "The philosophy",
        principles: [
          "Build the person before the business",
          "Understand money before chasing it",
          "Create systems before scaling",
          "Develop discipline before expecting results",
        ],
        image: { src: "/images/elijah-award-full.png", alt: "Elijah Ajose at an awards event" },
        secondaryImage: { src: "/images/elijah-award-trophy.png", alt: "Inspirational Thought Leader Award" },
        caption: "Wealth is engineered with structure.",
      },
      {
        key: "contrast",
        type: "contrast",
        enabled: true,
        anchor: "",
        title: "Most businesses run on effort. The ones that last run on systems.",
        before: {
          label: "Where most people start",
          title: "Effort-driven growth",
          text: "Working harder every month and hoping momentum holds. Revenue comes and goes, and nothing compounds.",
        },
        after: {
          label: "Where Elijah takes you",
          title: "System-driven scale",
          text: "Clear structure, financial intelligence and disciplined execution that keep working when motivation fades.",
          stamp: "TAEC",
        },
      },
      {
        key: "services",
        type: "services",
        enabled: true,
        anchor: "services",
        title: "Three core advisory pillars built for impact.",
        intro: "Choose the support that fits where your business is today.",
        items: [
          {
            code: "BC",
            icon: "briefcase",
            title: "Business Consulting",
            lead: "From vision to structured execution.",
            description:
              "Translate your vision into structured execution using practical frameworks for setup, systems, positioning, and scalable growth.",
            tags: ["Setup", "Systems", "Positioning"],
            cta: { label: "Learn more", href: "#contact" },
          },
          {
            code: "MC",
            icon: "megaphone",
            title: "Marketing Consulting",
            lead: "Visibility that converts into revenue.",
            description:
              "Build brand authority, attract the right audience, and convert visibility into revenue through clear, data-driven marketing strategy.",
            tags: ["Brand authority", "Audience", "Conversion"],
            cta: { label: "Learn more", href: "#contact" },
          },
          {
            code: "EC",
            icon: "users",
            title: "Executive Coaching",
            lead: "Grow at the speed of your capacity.",
            description:
              "Develop identity clarity, leadership discipline, and decision-making power so your business grows at the speed of your capacity.",
            tags: ["Identity", "Leadership", "Decisions"],
            cta: { label: "Learn more", href: "#contact" },
          },
        ],
      },
      {
        key: "packages",
        type: "packages",
        enabled: true,
        anchor: "packages",
        title: "Packages built to move you forward.",
        intro: "Sessions, communities, live trading, business setup and the book. Tap any package to start a chat.",
        cta: { label: "See All Packages", href: "/packages" },
      },
      {
        key: "marquee",
        type: "marquee",
        enabled: true,
        anchor: "",
        words: ["Establish", "Execute", "Excel", "Exceed"],
      },
      {
        key: "book",
        type: "book",
        enabled: true,
        anchor: "book-intro",
        kicker: "The book",
        title: "The Intelligence of Wealth",
        description:
          "The framework for personal growth, business, and financial mastery in the age of digital marketing and AI.",
        image: { src: "/images/IOW.png", alt: "The Intelligence of Wealth book cover" },
        cta: { label: "Get the Book", href: "/book" },
      },
      {
        key: "reasons",
        type: "reasons",
        enabled: true,
        anchor: "why-us",
        title: "Clarity, structure, and execution that produce measurable outcomes.",
        items: [
          { icon: "strategy", title: "Systems-first wealth strategy, not random hustle" },
          { icon: "crown", title: "Clear positioning for authority and influence" },
          { icon: "chart", title: "Scalable business operations and performance models" },
          { icon: "globe", title: "Cross-market experience across Africa and global regions" },
          { icon: "target", title: "Disciplined execution backed by tested frameworks" },
          { icon: "handshake", title: "High-value partnerships for sustainable expansion" },
        ],
      },
      {
        key: "process",
        type: "process",
        enabled: true,
        anchor: "process",
        title: "A disciplined four-step growth process.",
        intro: "Every engagement follows the same path, from an honest audit to sustainable scale.",
        steps: [
          {
            title: "Discovery",
            text: "Audit your current position, bottlenecks, and growth opportunities with sharp clarity.",
          },
          {
            title: "Strategy",
            text: "Design a tailored roadmap around your goals, market realities, and value leverage.",
          },
          {
            title: "Execution",
            text: "Deploy practical systems, messaging, and management actions with measurable milestones.",
          },
          {
            title: "Scale",
            text: "Optimize what works, remove friction, and expand influence, revenue, and sustainability.",
          },
        ],
      },
      {
        key: "testimonials",
        type: "testimonials",
        enabled: true,
        anchor: "testimonials",
        title: "Results, recognition, and measurable transformation.",
        items: [
          {
            quote:
              "Elijah turned our scattered operations into a structured growth engine. In one quarter, our team alignment, pricing confidence, and revenue quality improved significantly.",
            name: "Founder",
            role: "Consumer brand",
          },
          {
            quote:
              "His process is practical and measurable. We went from random marketing to a clear position and a system that converts consistently.",
            name: "CEO",
            role: "Service company",
          },
        ],
        image: { src: "/images/elijah-seated.png", alt: "Elijah Ajose seated portrait" },
        caption: "Award-winning consultant and executive coaching advisor",
      },
      {
        key: "gallery",
        type: "gallery",
        enabled: true,
        anchor: "gallery",
        title: "Moments, milestones, and recognition.",
        intro: "Drag to explore. Tap any image to view it full size.",
        items: [
          { src: "/images/elijah-award-full.png", alt: "Elijah Ajose at a leadership awards event" },
          { src: "/images/elijah-award-close.png", alt: "Elijah Ajose holding an award" },
          { src: "/images/Award image.jpeg", alt: "Elijah Ajose award event portrait" },
          { src: "/images/elijah-award-handshake.png", alt: "Elijah Ajose with a fellow award recipient" },
          { src: "/images/OP1.jpeg", alt: "Elijah Ajose event photo" },
          { src: "/images/OP2.jpeg", alt: "Elijah Ajose event photo" },
          { src: "/images/OP3.jpeg", alt: "Elijah Ajose event photo" },
          { src: "/images/OP4.jpeg", alt: "Elijah Ajose event photo" },
        ],
      },
      {
        key: "cta",
        type: "cta",
        enabled: true,
        anchor: "",
        title: "Build what you carry. Structure what you know. Scale what you create.",
        text: "Choose structure over chaos, intelligence over impulse, and systems over struggle.",
        primaryCta: { label: "Book a Session", href: "#contact" },
        secondaryCta: { label: "Get the Book", href: "/book" },
        wordmark: "AJOSE",
      },
      {
        key: "contact",
        type: "contact",
        enabled: true,
        anchor: "contact",
        title: "Ready to think differently and act intentionally?",
        intro:
          "Reach out for consulting, executive coaching, partnerships, speaking opportunities, or book orders.",
        formTitle: "Book a session",
        submitLabel: "Send Request",
        successMessage: "Thank you. Your request has reached Elijah's team and we will get back to you shortly.",
      },
    ],
  },
  book: {
    seo: {
      title: "The Intelligence of Wealth | Elijah Ajose",
      description:
        "The Intelligence of Wealth by Elijah Ajose: a practical framework for personal growth, business, and financial mastery.",
    },
    hero: {
      kicker: "New release by Elijah Ajose",
      title: "The Intelligence of Wealth",
      subtitle: "The blueprint for entrepreneurs who refuse to stay broke, stuck, or invisible.",
      body: "If something still feels off despite your hard work, this book reveals the missing intelligence behind wealth: clarity, structure, discipline, and execution.",
      image: { src: "/images/IOW.png", alt: "The Intelligence of Wealth book cover" },
      primaryCta: { label: "Get the Book", href: BOOK_URL },
      secondaryCta: { label: "Call to Purchase", href: PHONE_LINK },
      chips: [
        "Clarity over confusion",
        "Structure over chaos",
        "Intelligence over impulse",
        "Systems over struggle",
        "Scale over survival",
      ],
    },
    outcomesTitle: "What you will be able to do",
    outcomes: [
      "Align identity with execution",
      "Master practical financial literacy",
      "Build systems that scale sustainably",
      "Train discipline when motivation fails",
      "Speak the language of investors confidently",
      "Leverage technology and AI for growth",
      "Structure multiple income streams",
      "Avoid hidden traps destroying entrepreneurs",
    ],
    problem: {
      title: "What if the problem is not effort, but understanding?",
      text: "You plan. You push. You show up. Yet profits disappear, execution breaks, and momentum fades. This book closes that gap with practical intelligence you can apply immediately.",
      painPoints: [
        "I am working hard but not seeing real growth.",
        "I have ideas, but consistency keeps breaking down.",
        "I make revenue, but I do not build wealth.",
        "I need structure, not another motivation speech.",
      ],
    },
    parts: {
      title: "Inside the blueprint",
      intro:
        "Not theory. Lived intelligence from real failures, investor conversations, and practical consulting systems.",
      items: [
        {
          title: "The Entrepreneur Awakens",
          text: "Build the person before the business, develop discipline systems, and upgrade your thinking.",
        },
        {
          title: "The Language of Money",
          text: "Understand core financial terms, avoid cash-flow mistakes, and protect profit deliberately.",
        },
        {
          title: "Systems, Strategy and Scale",
          text: "Move from survival to scale using clear systems, global leverage, and digital execution.",
        },
      ],
    },
    showcase: {
      title: "Built to feel like a practical handbook for serious builders.",
      text: "The cover identity of The Intelligence of Wealth was designed to communicate clarity, intelligence, and scale at first glance.",
      image: { src: "/images/IOW.png", alt: "The Intelligence of Wealth full book cover" },
      facts: [
        { value: "7 Parts", label: "End-to-end growth framework" },
        { value: "Actionable", label: "Built for immediate execution" },
      ],
    },
    cta: {
      title: "Ready to build wealth intelligently?",
      text: "Choose structure over chaos. Intelligence over impulse. Systems over struggle. Your next level starts with the way you think and execute.",
      primaryCta: { label: "Get the Book", href: BOOK_URL },
      secondaryCta: { label: "Speak to Elijah's Team", href: PHONE_LINK },
    },
  },
  packages: defaultPackagesPage,
};

/** The homepage "packages" section, used when upgrading older saved content. */
export const defaultPackagesSection = defaultContent.home.sections.find((s) => s.type === "packages") as Extract<
  HomeSection,
  { type: "packages" }
>;
