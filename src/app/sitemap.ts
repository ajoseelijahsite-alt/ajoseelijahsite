import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { updatedAt, packages } = await getContent();
  const base = process.env.NEXT_PUBLIC_SITE_URL
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  const lastModified = new Date(updatedAt);
  return [
    { url: `${base}/`, lastModified, priority: 1 },
    { url: `${base}/book`, lastModified, priority: 0.8 },
    { url: `${base}/packages`, lastModified, priority: 0.9 },
    ...packages.items
      .filter((p) => p.enabled && p.detailPage)
      .map((p) => ({ url: `${base}/packages/${p.slug}`, lastModified, priority: 0.8 })),
  ];
}
