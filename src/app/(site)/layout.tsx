import type { Metadata } from "next";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MetaPixel } from "@/components/site/MetaPixel";
import { getContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    title: { default: settings.seo.title, template: `%s | ${settings.siteName}` },
    description: settings.seo.description,
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title: settings.seo.title,
      description: settings.seo.description,
      images: settings.seo.ogImage ? [{ url: settings.seo.ogImage }] : undefined,
    },
    twitter: { card: "summary_large_image", title: settings.seo.title, description: settings.seo.description },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getContent();
  return (
    <>
      <SmoothScroll />
      <a
        href="#main"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white transition focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header settings={settings} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <MetaPixel id={settings.analytics.metaPixelId} />
    </>
  );
}
