import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { updatedAt } = await getContent();
  const base = process.env.NEXT_PUBLIC_SITE_URL
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  const lastModified = new Date(updatedAt);
  return [
    { url: `${base}/`, lastModified, priority: 1 },
    { url: `${base}/book`, lastModified, priority: 0.8 },
  ];
}
