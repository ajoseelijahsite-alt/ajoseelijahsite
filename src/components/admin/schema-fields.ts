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
    description: "Rotating client quotes beside a photo.",
    fields: [
      { kind: "text", key: "title", label: "Heading" },
      {
        kind: "list",
        key: "items",
        label: "Quotes",
        itemLabel: "Quote",
        titleKey: "name",
        fields: [
          { kind: "textarea", key: "quote", label: "Quote", rows: 3 },
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "role", label: "Role or company" },
        ],
        newItem: () => ({ quote: "", name: "Name", role: "" }),
      },
      image("image", "Photo"),
      { kind: "text", key: "caption", label: "Photo caption" },
      anchor,
    ],
    create: () => ({
      type: "testimonials",
      enabled: true,
      anchor: "",
      title: "Heading",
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
