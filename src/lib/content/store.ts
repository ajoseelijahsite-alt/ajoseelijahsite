import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { kv } from "@/lib/storage/kv";
import { defaultContent } from "./defaults";
import { SiteContentSchema, type SiteContent } from "./schema";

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

export async function readContentUncached(): Promise<SiteContent> {
  try {
    const raw = await kv().get<unknown>(CONTENT_KEY);
    if (!raw) return defaultContent;
    const parsed = SiteContentSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    console.error("Stored content failed validation; serving defaults.", parsed.error.issues.slice(0, 5));
  } catch (error) {
    console.error("Could not read stored content; serving defaults.", error);
  }
  return defaultContent;
}

/** Cached read used by the public pages. Saving from the admin clears it. */
export const getContent = unstable_cache(readContentUncached, ["site-content-v1"], {
  tags: [CONTENT_TAG],
  revalidate: 3600,
});

export async function saveContent(next: unknown, by: string, note = "Saved from admin"): Promise<SiteContent> {
  const parsed = SiteContentSchema.parse(next);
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
