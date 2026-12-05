import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { kv } from "@/lib/storage/kv";
import { ABOUT_HIGHLIGHTS, defaultContent, defaultPackagesSection, TESTIMONIALS } from "./defaults";
import { SiteContentSchema, type HomeSection, type SectionOf, type SiteContent, type Testimonial } from "./schema";

const CONTENT_KEY = "site:content";
const VERSIONS_KEY = "site:versions";
const MAX_VERSIONS = 20;
export const CONTENT_TAG = "site-content";

export type ContentVersion = {
  id: string;
  savedAt: string;
  savedBy: string;
  note: string;
  content: SiteContent;
};

type Loose = Record<string, unknown>;

const DEFAULT_ABOUT = defaultContent.home.sections.find((s): s is SectionOf<"about"> => s.type === "about");
const DEFAULT_TESTIMONIALS = defaultContent.home.sections.find((s): s is SectionOf<"testimonials"> => s.type === "testimonials");

/** Upgrades content saved by older versions of the site to the current schema. */
export function migrate(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const c = structuredClone(raw) as Loose;
  if (c.schemaVersion === 1) {
    // v2 added packages: the packages page, a homepage section and a menu link.
    c.packages = structuredClone(defaultContent.packages);
    const sections = (c.home as Loose | undefined)?.sections;
    if (Array.isArray(sections) && !sections.some((s: Loose) => s?.type === "packages")) {
      const at = sections.findIndex((s: Loose) => s?.type === "services");
      sections.splice(at >= 0 ? at + 1 : sections.length, 0, structuredClone(defaultPackagesSection));
    }
    const nav = (c.settings as Loose | undefined)?.nav;
    if (Array.isArray(nav) && !nav.some((l: Loose) => l?.href === "/packages")) {
      const at = nav.findIndex((l: Loose) => l?.href === "/book");
      nav.splice(at >= 0 ? at : nav.length, 0, { label: "Packages", href: "/packages" });
    }
    c.schemaVersion = 2;
  }
  if (c.schemaVersion === 2) {
    // v3: 15+ years, longer package codes (MMMoney, TIOW), real testimonials and
    // career highlights. Only values still matching the old defaults are changed.
    const sections = (c.home as Loose | undefined)?.sections;
    for (const s of Array.isArray(sections) ? (sections as Loose[]) : []) {
      if (s?.type === "stats" && Array.isArray(s.items)) {
        for (const item of s.items as Loose[]) {
          if (item?.value === "10+" && typeof item.label === "string" && /year/i.test(item.label)) item.value = "15+";
        }
      }
      if (s?.type === "about" && !Array.isArray(s.highlights)) {
        s.highlightsTitle = "Career highlights and global impact";
        s.highlights = structuredClone(ABOUT_HIGHLIGHTS);
        const paragraphs = s.paragraphs as unknown[] | undefined;
        if (Array.isArray(paragraphs) && String(paragraphs[0]).startsWith("Founder of The Ajose Elijah Company (TAEC) and CEO of Mibitriz Global Multibiz (MGM), Elijah is known")) {
          s.paragraphs = structuredClone(DEFAULT_ABOUT?.paragraphs ?? paragraphs);
        }
      }
      if (s?.type === "testimonials" && Array.isArray(s.items)) {
        const placeholders = ["Founder", "CEO"];
        const items = s.items as Loose[];
        if (items.length && items.every((i) => placeholders.includes(String(i?.name)))) {
          s.items = structuredClone(TESTIMONIALS);
          if (s.title === "Results, recognition, and measurable transformation.") s.title = "Real people. Real transformation.";
          if (s.intro === undefined) s.intro = DEFAULT_TESTIMONIALS?.intro ?? "";
        }
      }
    }
    const items = (c.packages as Loose | undefined)?.items;
    for (const p of Array.isArray(items) ? (items as Loose[]) : []) {
      if (p?.code === "MMM") p.code = "MMMoney";
      if (p?.code === "IOW") p.code = "TIOW";
    }
    c.schemaVersion = 3;
  }
  return c;
}

/** The homepage testimonials, which the packages pages reuse. */
export function testimonialItems(sections: HomeSection[]): Testimonial[] {
  return sections.find((s): s is SectionOf<"testimonials"> => s.type === "testimonials")?.items ?? [];
}

export async function readContentUncached(): Promise<SiteContent> {
  try {
    const raw = await kv().get<unknown>(CONTENT_KEY);
    if (!raw) return defaultContent;
    const parsed = SiteContentSchema.safeParse(migrate(raw));
    if (parsed.success) return parsed.data;
    console.error("Stored content failed validation; serving defaults.", parsed.error.issues.slice(0, 5));
  } catch (error) {
    console.error("Could not read stored content; serving defaults.", error);
  }
  return defaultContent;
}

/**
 * Cached read used by the public pages. Saving from the admin clears it.
 * The key carries the schema version so a deploy that changes the content
 * shape never serves an entry cached by the previous version.
 */
export const getContent = unstable_cache(readContentUncached, [`site-content-v${defaultContent.schemaVersion}`], {
  tags: [CONTENT_TAG],
  revalidate: 3600,
});

export async function saveContent(next: unknown, by: string, note = "Saved from admin"): Promise<SiteContent> {
  const parsed = SiteContentSchema.parse(migrate(next));
  const content: SiteContent = { ...parsed, updatedAt: new Date().toISOString(), updatedBy: by };
  await kv().set(CONTENT_KEY, content);
  const version: ContentVersion = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    savedAt: content.updatedAt,
    savedBy: by,
    note,
    content,
  };
  await kv().pushCapped(VERSIONS_KEY, version, MAX_VERSIONS);
  revalidateTag(CONTENT_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return content;
}

export async function listVersions(): Promise<ContentVersion[]> {
  return kv().range<ContentVersion>(VERSIONS_KEY, MAX_VERSIONS);
}

export async function restoreVersion(id: string, by: string): Promise<SiteContent | null> {
  const version = (await listVersions()).find((v) => v.id === id);
  if (!version) return null;
  const when = new Date(version.savedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  return saveContent(version.content, by, `Restored the version from ${when}`);
}
