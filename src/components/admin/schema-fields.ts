import type { HomeSection, HomeSectionType } from "@/lib/content/schema";

/*
 * Describes the editing form for every part of the site. The admin renders
 * these definitions generically, so adding a field here is all it takes to
 * make it editable.
 */

export type Field =
  | { kind: "text"; key: string; label: string; help?: string; placeholder?: string; mono?: boolean }
  | { kind: "textarea"; key: string; label: string; help?: string; rows?: number }
  | { kind: "image"; key: string; label: string; help?: string }
  | { kind: "imageUrl"; key: string; label: string; help?: string }
  | { kind: "link"; key: string; label: string; help?: string }
  | { kind: "toggle"; key: string; label: string; help?: string }
  | { kind: "select"; key: string; label: string; help?: string; options: { value: string; label: string }[] }
  | { kind: "icon"; key: string; label: string }
  | { kind: "stringList"; key: string; label: string; help?: string; itemLabel: string; multiline?: boolean }
  | {
      kind: "list";
      key: string;
      label: string;
      help?: string;
      itemLabel: string;
      titleKey?: string;
      fields: Field[];
      newItem: () => Record<string, unknown>;
    }
  | { kind: "group"; key: string; label: string; help?: string; fields: Field[] };

const LINK_HELP =
  "Where the button goes: #contact (a section on this page), /book (another page), https://... (another site), tel:+234... (phone call).";

const anchor: Field = {
  kind: "text",
  key: "anchor",
  label: "Link anchor",
  help: "Optional. Lets menu links jump here, e.g. about makes /#about scroll to this section.",
  mono: true,
};

const image = (key: string, label: string, help?: string): Field => ({ kind: "image", key, label, help });
const link = (key: string, label: string, help = LINK_HELP): Field => ({ kind: "link", key, label, help });

type SectionConfig = {
  label: string;
  description: string;
  fields: Field[];
  create: () => Omit<HomeSection, "key">;
};

export const SECTION_CONFIG: Record<HomeSectionType, SectionConfig> = {
  hero: {
    label: "Hero",
    description: "The first screen: headline, intro, buttons and portrait on the brand gradient.",
    fields: [
      { kind: "text", key: "eyebrow", label: "Small label above the headline" },
      {
        kind: "stringList",
        key: "headline",
        label: "Headline lines",
        itemLabel: "Line",
        help: "Each line animates in separately. The last line is drawn as an outline.",
      },
      { kind: "textarea", key: "subtext", label: "Intro text", rows: 3, help: "Keep it to about 20 words." },
      link("primaryCta", "Main button"),
      link("secondaryCta", "Second button", "Leave the label empty to hide it. " + LINK_HELP),
      image("image", "Portrait"),
      anchor,
    ],
    create: () => ({
      type: "hero",
      enabled: true,
      anchor: "",
      eyebrow: "New section",
      headline: ["Your headline."],
      subtext: "",
      primaryCta: { label: "Book a Session", href: "#contact" },
      secondaryCta: { label: "", href: "" },
      image: { src: "/images/elijah-portrait-red.jpg", alt: "Elijah Ajose" },
    }),
  },
  stats: {
    label: "Numbers",
    description: "Large counting numbers with short labels.",
    fields: [
      {
        kind: "list",
        key: "items",
        label: "Numbers",
        itemLabel: "Number",
        titleKey: "value",
        help: "Write the number as it should read, e.g. 15,000+ or 10+. It counts up when scrolled into view.",
        fields: [
          { kind: "text", key: "value", label: "Number" },
          { kind: "text", key: "label", label: "Label" },
        ],
        newItem: () => ({ value: "100+", label: "New figure" }),
      },
      anchor,
    ],
    create: () => ({ type: "stats", enabled: true, anchor: "", items: [{ value: "100+", label: "New figure" }] }),
  },
  statement: {
    label: "Mission statement",
    description: "A big statement whose words light up as visitors scroll.",
    fields: [
      { kind: "text", key: "label", label: "Small label" },
      { kind: "textarea", key: "text", label: "Statement", rows: 4 },
      { kind: "text", key: "highlight", label: "Words to colour", help: "Copy the exact words from the statement that should be coloured." },
      anchor,
    ],
    create: () => ({ type: "statement", enabled: true, anchor: "", label: "Label", text: "Your statement.", highlight: "" }),
  },
  about: {
    label: "About",
    description: "Biography with photos and guiding principles.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "stringList", key: "paragraphs", label: "Paragraphs", itemLabel: "Paragraph", multiline: true },
      { kind: "text", key: "principlesTitle", label: "Principles heading" },
      { kind: "stringList", key: "principles", label: "Principles", itemLabel: "Principle" },
      { kind: "text", key: "highlightsTitle", label: "Highlights heading" },
      {
        kind: "list",
        key: "highlights",
        label: "Career highlights",
        help: "Shown in a row under the biography. Four fit best.",
        itemLabel: "Highlight",
        titleKey: "title",
        fields: [
          { kind: "text", key: "title", label: "Headline", help: "A few words, e.g. 1,000+ traders trained." },
          { kind: "textarea", key: "text", label: "Detail", rows: 3 },
        ],
        newItem: () => ({ title: "New highlight", text: "" }),
      },
      image("image", "Main photo"),
      image("secondaryImage", "Small overlapping photo", "Leave empty to hide."),
      { kind: "text", key: "caption", label: "Quote under the photo" },
      anchor,
    ],
    create: () => ({
      type: "about",
      enabled: true,
      anchor: "",
      title: "Heading",
      paragraphs: ["Paragraph"],
      principlesTitle: "",
      principles: [],
      highlightsTitle: "Career highlights",
      highlights: [],
      image: { src: "/images/elijah-standing.png", alt: "Elijah Ajose" },
      secondaryImage: { src: "", alt: "" },
      caption: "",
    }),
  },
  contrast: {
    label: "Before and after",
    description: "Two cards that shift as visitors scroll, from the old way to the better way.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      {
        kind: "group",
        key: "before",
        label: "Before card",
        fields: [
          { kind: "text", key: "label", label: "Small label" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "text", label: "Text", rows: 3 },
        ],
      },
      {
        kind: "group",
        key: "after",
        label: "After card",
        fields: [
          { kind: "text", key: "label", label: "Small label" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "text", label: "Text", rows: 3 },
          { kind: "text", key: "stamp", label: "Stamp text", help: "Short word shown as a stamp, e.g. TAEC." },
        ],
      },
      anchor,
    ],
    create: () => ({
      type: "contrast",
      enabled: true,
      anchor: "",
      title: "Heading",
      before: { label: "Before", title: "Old way", text: "" },
      after: { label: "After", title: "New way", text: "", stamp: "" },
    }),
  },
  services: {
    label: "Services",
    description: "Service cards with large outlined letters.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
      {
        kind: "list",
        key: "items",
        label: "Services",
        itemLabel: "Service",
        titleKey: "title",
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "code", label: "Big letters", help: "Two or three letters shown large, e.g. BC." },
          { kind: "icon", key: "icon", label: "Icon" },
          { kind: "text", key: "lead", label: "Bold opening line" },
          { kind: "textarea", key: "description", label: "Description", rows: 3 },
          { kind: "stringList", key: "tags", label: "Tags", itemLabel: "Tag" },
          link("cta", "Link"),
        ],
        newItem: () => ({
          code: "NS",
          icon: "sparkle",
          title: "New service",
          lead: "",
          description: "",
          tags: [],
          cta: { label: "Learn more", href: "#contact" },
        }),
      },
      anchor,
    ],
    create: () => ({ type: "services", enabled: true, anchor: "", title: "Services", intro: "", items: [] }),
  },
  packages: {
    label: "Packages",
    description: "A row of package cards linking to the packages page. Edit the packages themselves in Admin > Packages.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
      link("cta", "Button"),
      anchor,
    ],
    create: () => ({
      type: "packages",
      enabled: true,
      anchor: "packages",
      title: "Packages",
      intro: "",
      cta: { label: "See All Packages", href: "/packages" },
    }),
  },
  marquee: {
    label: "Moving words",
    description: "A band of large words that scrolls sideways and speeds up with scrolling.",
    fields: [{ kind: "stringList", key: "words", label: "Words", itemLabel: "Word" }, anchor],
    create: () => ({ type: "marquee", enabled: true, anchor: "", words: ["Word"] }),
  },
  book: {
    label: "Book feature",
    description: "Promotes the book with its cover.",
    fields: [
      { kind: "text", key: "kicker", label: "Small label" },
      { kind: "text", key: "title", label: "Title" },
      { kind: "textarea", key: "description", label: "Description", rows: 3 },
      image("image", "Cover"),
      link("cta", "Button"),
      anchor,
    ],
    create: () => ({
      type: "book",
      enabled: true,
      anchor: "",
      kicker: "The book",
      title: "Book title",
      description: "",
      image: { src: "/images/IOW.png", alt: "Book cover" },
      cta: { label: "Get the Book", href: "/book" },
    }),
  },
  reasons: {
    label: "Reasons list",
    description: "A list of reasons that fills with the brand gradient on hover.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      {
        kind: "list",
        key: "items",
        label: "Reasons",
        itemLabel: "Reason",
        titleKey: "title",
        fields: [
          { kind: "text", key: "title", label: "Reason" },
          { kind: "icon", key: "icon", label: "Icon" },
        ],
        newItem: () => ({ title: "New reason", icon: "sparkle" }),
      },
      anchor,
    ],
    create: () => ({ type: "reasons", enabled: true, anchor: "", title: "Heading", items: [] }),
  },
  process: {
    label: "Process",
    description: "Steps along a growth curve that draws itself on scroll.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
      {
        kind: "list",
        key: "steps",
        label: "Steps",
        itemLabel: "Step",
        titleKey: "title",
        help: "Between one and six steps.",
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "text", label: "Text", rows: 2 },
        ],
        newItem: () => ({ title: "New step", text: "" }),
      },
      anchor,
    ],
    create: () => ({ type: "process", enabled: true, anchor: "", title: "Heading", intro: "", steps: [{ title: "Step", text: "" }] }),
  },
  testimonials: {
    label: "Testimonials",
    description: "A featured quote beside a photo, then a wall of message cards. Also shown on the packages pages.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
      {
        kind: "list",
        key: "items",
        label: "Testimonials",
        help: "The first one is featured large. Around seven works well.",
        itemLabel: "Testimonial",
        titleKey: "name",
        fields: [
          { kind: "textarea", key: "quote", label: "What they said", rows: 5 },
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "role", label: "Who they are", help: "e.g. Forex student, Training participant, CEO of a company." },
          { kind: "imageUrl", key: "photo", label: "Photo (optional)", help: "Leave empty to show their first letter instead." },
        ],
        newItem: () => ({ quote: "", name: "Name", role: "", photo: "" }),
      },
      image("image", "Photo beside the featured quote"),
      { kind: "text", key: "caption", label: "Photo caption" },
      anchor,
    ],
    create: () => ({
      type: "testimonials",
      enabled: true,
      anchor: "",
      title: "Heading",
      intro: "",
      items: [],
      image: { src: "/images/elijah-seated.png", alt: "Elijah Ajose" },
      caption: "",
    }),
  },
  gallery: {
    label: "Gallery",
    description: "A draggable strip of photos that open full size.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "text", key: "intro", label: "Intro" },
      {
        kind: "list",
        key: "items",
        label: "Photos",
        itemLabel: "Photo",
        titleKey: "alt",
        fields: [{ kind: "image", key: "__self", label: "Photo" }],
        newItem: () => ({ src: "", alt: "" }),
      },
      anchor,
    ],
    create: () => ({ type: "gallery", enabled: true, anchor: "", title: "Gallery", intro: "", items: [] }),
  },
  cta: {
    label: "Call to action",
    description: "A full-width gradient panel with a big statement and buttons.",
    fields: [
      { kind: "text", key: "title", label: "Statement" },
      { kind: "textarea", key: "text", label: "Supporting text", rows: 2 },
      link("primaryCta", "Main button"),
      link("secondaryCta", "Second button", "Leave the label empty to hide it. " + LINK_HELP),
      { kind: "text", key: "wordmark", label: "Background word", help: "Large outlined word behind the panel. Leave empty to hide." },
      anchor,
    ],
    create: () => ({
      type: "cta",
      enabled: true,
      anchor: "",
      title: "Statement",
      text: "",
      primaryCta: { label: "Book a Session", href: "#contact" },
      secondaryCta: { label: "", href: "" },
      wordmark: "",
    }),
  },
  contact: {
    label: "Contact",
    description: "Contact details and the enquiry form. Messages arrive in Admin > Enquiries.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
      { kind: "text", key: "formTitle", label: "Form heading" },
      { kind: "text", key: "submitLabel", label: "Send button label" },
      { kind: "textarea", key: "successMessage", label: "Message after sending", rows: 2 },
      anchor,
    ],
    create: () => ({
      type: "contact",
      enabled: true,
      anchor: "contact",
      title: "Get in touch",
      intro: "",
      formTitle: "Send a message",
      submitLabel: "Send",
      successMessage: "Thank you. We will be in touch shortly.",
    }),
  },
};

export const SETTINGS_FIELDS: { title: string; description: string; fields: Field[] }[] = [
  {
    title: "Brand",
    description: "Name, tagline and logos.",
    fields: [
      { kind: "text", key: "siteName", label: "Site name" },
      { kind: "text", key: "tagline", label: "Tagline" },
      { kind: "imageUrl", key: "logo", label: "Logo (desktop)" },
      { kind: "imageUrl", key: "logoMark", label: "Logo mark (mobile)" },
    ],
  },
  {
    title: "Contact details",
    description: "Used in the contact section, footer and menu.",
    fields: [
      {
        kind: "group",
        key: "contact",
        label: "Contact",
        fields: [
          { kind: "text", key: "phone", label: "Phone number" },
          { kind: "text", key: "whatsapp", label: "WhatsApp number", help: "Digits with country code, e.g. 2348085339900." },
          { kind: "text", key: "email", label: "Email" },
          { kind: "text", key: "location", label: "Location" },
        ],
      },
    ],
  },
  {
    title: "Navigation",
    description: "Menu links and the menu button.",
    fields: [
      {
        kind: "list",
        key: "nav",
        label: "Menu links",
        itemLabel: "Link",
        titleKey: "label",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "text", key: "href", label: "Goes to", help: "/#about for a homepage section, /book for a page.", mono: true },
        ],
        newItem: () => ({ label: "New link", href: "/#contact" }),
      },
      link("navCta", "Menu button"),
    ],
  },
  {
    title: "Social links",
    description: "Shown in the footer when added.",
    fields: [
      {
        kind: "list",
        key: "socials",
        label: "Social profiles",
        itemLabel: "Profile",
        titleKey: "label",
        fields: [
          { kind: "text", key: "label", label: "Name", placeholder: "Instagram" },
          { kind: "text", key: "href", label: "Profile address", placeholder: "https://instagram.com/...", mono: true },
        ],
        newItem: () => ({ label: "Instagram", href: "https://" }),
      },
    ],
  },
  {
    title: "Search and sharing",
    description: "How the site appears on Google and when shared on social media.",
    fields: [
      {
        kind: "group",
        key: "seo",
        label: "SEO",
        fields: [
          { kind: "text", key: "title", label: "Page title" },
          { kind: "textarea", key: "description", label: "Description", rows: 3 },
          { kind: "imageUrl", key: "ogImage", label: "Sharing image" },
        ],
      },
    ],
  },
  {
    title: "Footer",
    description: "Footer text and the large wordmark.",
    fields: [
      {
        kind: "group",
        key: "footer",
        label: "Footer",
        fields: [
          { kind: "textarea", key: "blurb", label: "About text", rows: 3 },
          { kind: "text", key: "closingLine", label: "Closing line" },
          { kind: "text", key: "wordmark", label: "Large wordmark" },
        ],
      },
    ],
  },
  {
    title: "Ads and tracking",
    description: "Connect the site to Meta (Facebook and Instagram) ads.",
    fields: [
      {
        kind: "group",
        key: "analytics",
        label: "Tracking",
        fields: [
          {
            kind: "text",
            key: "metaPixelId",
            label: "Meta Pixel ID",
            help: "From Meta Events Manager > Data sources. Digits only. Leave empty to turn tracking off.",
            mono: true,
          },
        ],
      },
    ],
  },
];

export const BOOK_FIELDS: { title: string; description: string; fields: Field[] }[] = [
  {
    title: "Top of page",
    description: "Headline, cover and buttons.",
    fields: [
      {
        kind: "group",
        key: "hero",
        label: "Hero",
        fields: [
          { kind: "text", key: "kicker", label: "Small label" },
          { kind: "text", key: "title", label: "Title", help: "The last word is coloured with the brand gradient." },
          { kind: "text", key: "subtitle", label: "Subtitle" },
          { kind: "textarea", key: "body", label: "Text", rows: 3 },
          image("image", "Cover"),
          link("primaryCta", "Main button"),
          link("secondaryCta", "Second button"),
          { kind: "stringList", key: "chips", label: "Tags", itemLabel: "Tag" },
        ],
      },
    ],
  },
  {
    title: "The problem",
    description: "Pain points the book answers.",
    fields: [
      {
        kind: "group",
        key: "problem",
        label: "Problem",
        fields: [
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "text", label: "Text", rows: 3 },
          { kind: "stringList", key: "painPoints", label: "Pain points", itemLabel: "Pain point" },
        ],
      },
    ],
  },
  {
    title: "Outcomes",
    description: "What readers will be able to do.",
    fields: [
      { kind: "text", key: "outcomesTitle", label: "Heading" },
      { kind: "stringList", key: "outcomes", label: "Outcomes", itemLabel: "Outcome" },
    ],
  },
  {
    title: "Inside the book",
    description: "Stacked cards for the parts of the book.",
    fields: [
      {
        kind: "group",
        key: "parts",
        label: "Parts",
        fields: [
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
          {
            kind: "list",
            key: "items",
            label: "Parts",
            itemLabel: "Part",
            titleKey: "title",
            fields: [
              { kind: "text", key: "title", label: "Title" },
              { kind: "textarea", key: "text", label: "Text", rows: 2 },
            ],
            newItem: () => ({ title: "New part", text: "" }),
          },
        ],
      },
    ],
  },
  {
    title: "Showcase",
    description: "Cover showcase with key facts.",
    fields: [
      {
        kind: "group",
        key: "showcase",
        label: "Showcase",
        fields: [
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "text", label: "Text", rows: 3 },
          image("image", "Image"),
          {
            kind: "list",
            key: "facts",
            label: "Facts",
            itemLabel: "Fact",
            titleKey: "value",
            fields: [
              { kind: "text", key: "value", label: "Value" },
              { kind: "text", key: "label", label: "Label" },
            ],
            newItem: () => ({ value: "", label: "" }),
          },
        ],
      },
    ],
  },
  {
    title: "Closing call to action",
    description: "The gradient panel at the bottom.",
    fields: [
      {
        kind: "group",
        key: "cta",
        label: "Call to action",
        fields: [
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "text", label: "Text", rows: 2 },
          link("primaryCta", "Main button"),
          link("secondaryCta", "Second button"),
        ],
      },
    ],
  },
  {
    title: "Search and sharing",
    description: "Title and description for Google and social sharing.",
    fields: [
      {
        kind: "group",
        key: "seo",
        label: "SEO",
        fields: [
          { kind: "text", key: "title", label: "Page title" },
          { kind: "textarea", key: "description", label: "Description", rows: 3 },
        ],
      },
    ],
  },
];

const ACCENT_OPTIONS = [
  { value: "spectrum", label: "Full brand spectrum" },
  { value: "red", label: "Red to yellow" },
  { value: "blue", label: "Blue to green" },
  { value: "green", label: "Green to blue" },
  { value: "yellow", label: "Yellow to red" },
];

export const PACKAGE_FIELDS: { title: string; description: string; fields: Field[] }[] = [
  {
    title: "Tile",
    description: "What visitors see on the packages page.",
    fields: [
      { kind: "text", key: "title", label: "Name" },
      { kind: "textarea", key: "subtitle", label: "One-line description", rows: 2 },
      { kind: "text", key: "badge", label: "Badge", help: "Short label on the tile, e.g. Free to join." },
      { kind: "text", key: "code", label: "Big letters", help: "A short code drawn large, e.g. MMMoney or TIOW. Up to 10 characters; longer codes are drawn smaller to fit." },
      { kind: "icon", key: "icon", label: "Icon" },
      { kind: "select", key: "accent", label: "Colour", options: ACCENT_OPTIONS },
      image("image", "Photo or product image", "Leave empty to show the icon instead."),
      {
        kind: "select",
        key: "imageStyle",
        label: "Image style",
        options: [
          { value: "photo", label: "Photo in a frame (portraits)" },
          { value: "product", label: "Floating product (book covers, cut-outs)" },
        ],
      },
      { kind: "text", key: "price", label: "Price", help: "e.g. $30, $9.97 or Free. Leave empty to hide the price sticker." },
      { kind: "text", key: "oldPrice", label: "Old price (crossed out)", help: "Optional, e.g. $150." },
      { kind: "text", key: "priceNote", label: "Price note", help: "e.g. 45-minute 1-on-1 session or to join." },
      { kind: "stringList", key: "highlights", label: "Highlights", itemLabel: "Highlight", help: "The tile shows the first three; the full list is on the package page." },
      { kind: "stringList", key: "chips", label: "Tags", itemLabel: "Tag" },
      { kind: "textarea", key: "summary", label: "Write-up under the tile", rows: 3, help: "Shown under the tile with the phone number and email." },
    ],
  },
  {
    title: "Button",
    description: "Where tapping the package takes people.",
    fields: [
      {
        kind: "group",
        key: "cta",
        label: "Main button",
        fields: [
          { kind: "text", key: "label", label: "Button text" },
          {
            kind: "select",
            key: "kind",
            label: "Opens",
            options: [
              { value: "whatsapp", label: "A WhatsApp chat with the business line" },
              { value: "link", label: "A link (e.g. the Selar checkout)" },
            ],
          },
          {
            kind: "textarea",
            key: "message",
            label: "Pre-filled WhatsApp message",
            rows: 2,
            help: "Ending with \"My name is \" lets people type their name straight after it.",
          },
          { kind: "text", key: "href", label: "Link address", help: "Only used when the button opens a link.", mono: true },
        ],
      },
    ],
  },
  {
    title: "Package page",
    description: "A full landing page for this package, useful for ads.",
    fields: [
      { kind: "toggle", key: "detailPage", label: "Give this package its own page" },
      { kind: "text", key: "slug", label: "Page address", help: "Lowercase words joined by hyphens. The page lives at /packages/<this>.", mono: true },
      { kind: "textarea", key: "audience", label: "Who it is for", rows: 2 },
      { kind: "text", key: "tiersTitle", label: "Pricing heading" },
      {
        kind: "list",
        key: "tiers",
        label: "Pricing options",
        itemLabel: "Option",
        titleKey: "label",
        help: "Optional. For example, pay within 24 hours for a lower price.",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "text", key: "price", label: "Price" },
          { kind: "text", key: "note", label: "Short note" },
          { kind: "toggle", key: "highlight", label: "Highlight this option" },
          { kind: "stringList", key: "perks", label: "What is included", itemLabel: "Item" },
        ],
        newItem: () => ({ label: "New option", price: "", note: "", highlight: false, perks: [] }),
      },
      { kind: "textarea", key: "tiersNote", label: "Note under the pricing", rows: 2 },
      {
        kind: "list",
        key: "faqs",
        label: "Questions and answers",
        itemLabel: "Question",
        titleKey: "question",
        fields: [
          { kind: "text", key: "question", label: "Question" },
          { kind: "textarea", key: "answer", label: "Answer", rows: 3 },
        ],
        newItem: () => ({ question: "New question", answer: "" }),
      },
      { kind: "textarea", key: "disclaimer", label: "Disclaimer", rows: 2, help: "Optional small print, e.g. a risk warning." },
      { kind: "toggle", key: "showUpsells", label: "Show the add-ons and masterclass packages on this page" },
      link("moreLink", "Read-more link (when there is no package page)", "Optional. For example the book tile links to /book."),
    ],
  },
];

export const PACKAGES_PAGE_FIELDS: { title: string; description: string; fields: Field[] }[] = [
  {
    title: "Page intro",
    description: "The top of /packages.",
    fields: [
      {
        kind: "group",
        key: "hero",
        label: "Intro",
        fields: [
          { kind: "text", key: "eyebrow", label: "Small label" },
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
        ],
      },
    ],
  },
  {
    title: "Add-ons",
    description: "Done-for-you extras shown on the packages page and on packages that have upsells switched on.",
    fields: [
      {
        kind: "group",
        key: "addOns",
        label: "Add-ons",
        fields: [
          { kind: "toggle", key: "enabled", label: "Show add-ons" },
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Intro", rows: 3 },
          { kind: "text", key: "ctaLabel", label: "Button text" },
          { kind: "textarea", key: "message", label: "WhatsApp message", rows: 2, help: "{title} is replaced with the add-on name." },
          {
            kind: "list",
            key: "items",
            label: "Add-ons",
            itemLabel: "Add-on",
            titleKey: "title",
            fields: [
              { kind: "text", key: "title", label: "Name" },
              { kind: "icon", key: "icon", label: "Icon" },
              { kind: "textarea", key: "description", label: "What it includes", rows: 2 },
              { kind: "text", key: "audience", label: "Who it is for" },
            ],
            newItem: () => ({ title: "New add-on", icon: "sparkle", description: "", audience: "" }),
          },
        ],
      },
    ],
  },
  {
    title: "Masterclass",
    description: "Higher-ticket packages shown as pricing cards.",
    fields: [
      {
        kind: "group",
        key: "masterclass",
        label: "Masterclass",
        fields: [
          { kind: "toggle", key: "enabled", label: "Show masterclass packages" },
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
          { kind: "text", key: "ctaLabel", label: "Button text" },
          { kind: "textarea", key: "message", label: "WhatsApp message", rows: 2, help: "{name}, {price} and {level} are filled in for each package." },
          {
            kind: "list",
            key: "tiers",
            label: "Packages",
            itemLabel: "Package",
            titleKey: "name",
            fields: [
              { kind: "text", key: "level", label: "Level label", help: "e.g. Level 1" },
              { kind: "text", key: "name", label: "Name" },
              { kind: "text", key: "price", label: "Price" },
              { kind: "text", key: "duration", label: "Format", help: "e.g. 2-day group class" },
              { kind: "toggle", key: "highlight", label: "Highlight this package" },
              { kind: "stringList", key: "features", label: "What is included", itemLabel: "Item" },
            ],
            newItem: () => ({ level: "", name: "New package", price: "", duration: "", highlight: false, features: [] }),
          },
        ],
      },
    ],
  },
  {
    title: "Testimonials",
    description: "A row of testimonials on /packages and on each package page. The quotes come from Home > Testimonials.",
    fields: [
      {
        kind: "group",
        key: "testimonials",
        label: "Testimonials",
        fields: [
          { kind: "toggle", key: "enabled", label: "Show testimonials on the packages pages" },
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
        ],
      },
    ],
  },
  {
    title: "Closing panel",
    description: "The gradient panel at the bottom of /packages.",
    fields: [
      {
        kind: "group",
        key: "closing",
        label: "Closing",
        fields: [
          { kind: "text", key: "title", label: "Heading" },
          { kind: "textarea", key: "text", label: "Text", rows: 2 },
        ],
      },
    ],
  },
  {
    title: "Search and sharing",
    description: "Title and description for Google and social sharing.",
    fields: [
      {
        kind: "group",
        key: "seo",
        label: "SEO",
        fields: [
          { kind: "text", key: "title", label: "Page title" },
          { kind: "textarea", key: "description", label: "Description", rows: 3 },
        ],
      },
    ],
  },
];
