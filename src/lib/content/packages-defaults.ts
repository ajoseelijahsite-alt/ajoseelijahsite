import type { Package, PackagesPage } from "./schema";

/*
 * Built-in packages, written from the client's flyers and offer copy.
 * Everything here is editable in Admin > Packages.
 */

const BOOK_URL = "https://selar.com/157bz9b7w4";

const base = {
  enabled: true,
  detailPage: true,
  moreLink: { label: "", href: "" },
  audience: "",
  tiersTitle: "",
  tiers: [],
  tiersNote: "",
  faqs: [],
  disclaimer: "",
  showUpsells: false,
  imageStyle: "photo" as const,
} satisfies Partial<Package>;

export const defaultPackages: Package[] = [
  {
    ...base,
    id: "make-more-money",
    slug: "make-more-money",
    code: "MMMoney",
    icon: "coins",
    accent: "red",
    badge: "Sponsored fee, limited slots",
    title: "Make More Money",
    subtitle: "Make, manage and multiply your income. Learn how to make more money in 45 minutes.",
    summary:
      "A 45-minute 1-on-1 clarity and strategy session with Elijah. Leave with a clear plan to make, manage and multiply your income.",
    price: "$30",
    oldPrice: "$150",
    priceNote: "45-minute 1-on-1 session",
    highlights: [
      "What to do exactly to make more with what you have",
      "How to create more offers or a second income without quitting your job",
      "Your 30-day Make More Money action plan",
    ],
    chips: ["45 mins", "1-on-1", "Online"],
    image: { src: "/images/Main hero image.jpeg", alt: "Elijah Ajose" },
    cta: {
      label: "Book Your Session",
      kind: "whatsapp",
      href: "",
      message: "Hello, I'm here for the Make More Money session. My name is ",
    },
    audience: "For business owners, professionals and career persons.",
    tiersTitle: "Act now, pay less and get more",
    tiers: [
      {
        label: "Pay within 24 hours",
        price: "$20",
        note: "Session plus every bonus",
        highlight: true,
        perks: [
          "45-minute 1-on-1 clarity and strategy session",
          "Free digital marketing course: how to make money online",
          "Free AI course: how to use AI to make money",
          "Free calculation breakdown: how to make your next $10,000 to $100,000",
          "Free copy of The Intelligence of Wealth",
        ],
      },
      {
        label: "Pay within 48 hours",
        price: "$25",
        note: "Session plus two courses",
        highlight: false,
        perks: [
          "45-minute 1-on-1 session",
          "Free digital marketing course",
          "Free AI course",
        ],
      },
      {
        label: "After 48 hours",
        price: "$30",
        note: "Session only",
        highlight: false,
        perks: ["45-minute 1-on-1 session", "Bonuses can be bought separately"],
      },
    ],
    tiersNote: "This is a sponsored fee, not the real price. The real value is $150. Slots are limited.",
    showUpsells: true,
  },
  {
    ...base,
    id: "business-singles-connect",
    slug: "business-singles-connect",
    code: "BSC",
    icon: "users",
    accent: "blue",
    badge: "Coming to a campus near you",
    title: "Business Singles Connect",
    subtitle: "Where singles meet, connect, grow and make more money.",
    summary:
      "A community for ambitious singles, coming to universities and states near you. Network, learn skills that pay and grow your income together.",
    price: "$9.97",
    oldPrice: "",
    priceNote: "to join",
    highlights: [
      "Meet real people, not just online friends",
      "Build a second income without quitting your job or school",
      "Learn AI and digital skills that pay in dollars",
      "Meet your people: a partner, a client or a future spouse",
      "Direct access to a business consultant",
    ],
    chips: ["Network", "Build", "Elevate"],
    image: { src: "/images/OP3.jpeg", alt: "Elijah Ajose" },
    cta: {
      label: "Join Now",
      kind: "whatsapp",
      href: "",
      message: "Hello, I'm here for Business Singles Connect (BSC). My name is ",
    },
    audience: "State to state, school to school. The location of each meetup is shared in the DM.",
  },
  {
    ...base,
    id: "trade-live-with-me",
    slug: "trade-live-with-me",
    code: "FX",
    icon: "chart",
    accent: "green",
    badge: "Free to join",
    title: "Trade Live With Me",
    subtitle: "Live trading and market breakdowns in the London and New York sessions.",
    summary:
      "Join Elijah's live trading sessions. See the entries as they happen, learn the reasoning behind them and trade alongside an active community.",
    price: "Free",
    oldPrice: "",
    priceNote: "Morning and afternoon sessions",
    highlights: [
      "Trade live with me and see my exact entries",
      "Daily market breakdown: know what to trade and why",
      "Learn the London and New York session strategy",
      "Join a community of active traders",
    ],
    chips: ["EURUSD", "GBPUSD", "Gold"],
    image: { src: "/images/OP2.jpeg", alt: "Elijah Ajose speaking during a live session" },
    cta: {
      label: "Join Free",
      kind: "whatsapp",
      href: "",
      message: "Hello, I'm here for Trade Live With Me. My name is ",
    },
    disclaimer:
      "Trading involves risk and you can lose money. Sessions are for education and are not financial advice.",
  },
  {
    ...base,
    id: "set-up-your-business",
    slug: "set-up-your-business",
    code: "SYB",
    icon: "briefcase",
    accent: "yellow",
    badge: "Free consultation",
    title: "Set Up Your Business in Nigeria",
    subtitle: "Your one-stop partner for business solutions across all sectors.",
    summary:
      "From feasibility studies and compliance to property and office space, one partner to help you set up and run your business in Nigeria.",
    price: "Free",
    oldPrice: "",
    priceNote: "consultation",
    highlights: [
      "Feasibility studies and market entry strategy",
      "Legal and compliance services",
      "Real estate support",
      "General trading and office space",
      "Tourism and vacation assistance",
    ],
    chips: ["All sectors", "Nigeria"],
    image: { src: "/images/elijah-standing.png", alt: "Elijah Ajose" },
    cta: {
      label: "Let's Talk",
      kind: "whatsapp",
      href: "",
      message: "Hello, I'm here for Set Up Your Business in Nigeria. My name is ",
    },
  },
  {
    ...base,
    id: "the-intelligence-of-wealth",
    slug: "the-intelligence-of-wealth",
    code: "TIOW",
    icon: "book",
    accent: "spectrum",
    badge: "The book",
    title: "The Intelligence of Wealth",
    subtitle: "The blueprint for entrepreneurs who refuse to stay broke, stuck, or invisible.",
    summary:
      "Elijah's practical framework for personal growth, business and financial mastery in the age of digital marketing and AI.",
    price: "",
    oldPrice: "",
    priceNote: "",
    highlights: [
      "Master practical financial literacy",
      "Build systems that scale sustainably",
      "Structure multiple income streams",
    ],
    chips: ["Book", "Instant purchase"],
    image: { src: "/images/IOW.png", alt: "The Intelligence of Wealth book cover" },
    imageStyle: "product",
    cta: { label: "Get the Book", kind: "link", href: BOOK_URL, message: "" },
    detailPage: false,
    moreLink: { label: "Read more", href: "/book" },
  },
];

export const defaultPackagesPage: PackagesPage = {
  seo: {
    title: "Packages | Elijah Ajose",
    description:
      "Sessions, communities, live trading, business setup and the book: everything Elijah Ajose offers, in one place.",
  },
  hero: {
    eyebrow: "Packages",
    title: "Pick the package that moves you forward.",
    intro: "Tap any package to start a WhatsApp chat with the team. Prefer to talk first? Call or email anytime.",
  },
  items: defaultPackages,
  addOns: {
    enabled: true,
    title: "Done-for-you add-ons",
    intro:
      "After clarity, you need three things to start making money: a brand, a place to sell, and people to see it. Elijah's partner teams handle all three, so you don't have to stress.",
    ctaLabel: "Ask about this",
    message: "Hello, I'm interested in the {title} add-on. My name is ",
    items: [
      {
        icon: "sparkle",
        title: "Branding",
        description: "Logo and flyer design, or a full brand identity with colours, fonts and a brand kit.",
        audience: "For people who want to look professional and charge more.",
      },
      {
        icon: "globe",
        title: "Website Design",
        description: "A landing page or a full website, built to sell.",
        audience: "For people who want to sell online and be taken seriously.",
      },
      {
        icon: "megaphone",
        title: "Marketing",
        description: "Social media setup, content and ads.",
        audience: "For people who want customers, not just followers.",
      },
    ],
  },
  masterclass: {
    enabled: true,
    title: "Masterclass packages",
    intro:
      "You don't have to do everything at once. Start with the session, then pick the one step that will move you fastest.",
    ctaLabel: "Apply now",
    message: "Hello, I'm interested in the {name} ({price}). My name is ",
    tiers: [
      {
        name: "Make More Money Masterclass",
        level: "Level 1",
        price: "$200",
        duration: "2-day group class",
        highlight: false,
        features: [
          "How to create an offer and sell it",
          "Brand orientation",
          "Social media selling orientation",
          "Basic brand design and logo",
        ],
      },
      {
        name: "Implementation Program",
        level: "Level 2",
        price: "$1,000",
        duration: "4 weeks with Elijah",
        highlight: true,
        features: [
          "We help you build your brand, offer and launch",
          "Full brand identity design and brand kit (logo, flyers)",
          "A simple website",
          "Brand orientation",
          "Social media selling orientation",
        ],
      },
      {
        name: "VIP Private Mentorship",
        level: "Level 3",
        price: "$2,000",
        duration: "1-on-1 for 90 days",
        highlight: false,
        features: [
          "Everything in Levels 1 and 2",
          "Brand, website and free marketing done with partner teams",
          "How and where to get funding",
          "Access to the Billionaire Inner Circle secrets",
        ],
      },
    ],
  },
  testimonials: {
    enabled: true,
    title: "In their own words",
    intro: "Messages from people who have trained with Elijah.",
  },
  closing: {
    title: "Not sure which package fits?",
    text: "Send a message and the team will point you to the right place to start.",
  },
};
