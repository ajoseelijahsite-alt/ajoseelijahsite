import type { Metadata } from "next";
import { PackagesView } from "@/components/site/packages/PackagesView";
import { getContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { packages } = await getContent();
  return {
    title: { absolute: packages.seo.title },
    description: packages.seo.description,
    openGraph: { title: packages.seo.title, description: packages.seo.description },
  };
}

export default async function PackagesPageRoute() {
  const { packages, settings } = await getContent();
  return <PackagesView page={packages} contact={settings.contact} />;
}
