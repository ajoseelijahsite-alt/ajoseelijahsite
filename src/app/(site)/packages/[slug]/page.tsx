import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageDetail } from "@/components/site/packages/PackageDetail";
import { getContent, testimonialItems } from "@/lib/content/store";

type Params = { params: Promise<{ slug: string }> };

async function findPackage(slug: string) {
  const content = await getContent();
  const pkg = content.packages.items.find((p) => p.slug === slug && p.enabled && p.detailPage);
  return { content, pkg };
}

export async function generateStaticParams() {
  const { packages } = await getContent();
  return packages.items.filter((p) => p.enabled && p.detailPage).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { pkg } = await findPackage(slug);
  if (!pkg) return {};
  const title = `${pkg.title} | Elijah Ajose`;
  return {
    title: { absolute: title },
    description: pkg.subtitle,
    openGraph: { title, description: pkg.subtitle, images: pkg.image.src ? [{ url: pkg.image.src }] : undefined },
  };
}

export default async function PackageRoute({ params }: Params) {
  const { slug } = await params;
  const { content, pkg } = await findPackage(slug);
  if (!pkg) notFound();
  return (
    <PackageDetail
      pkg={pkg}
      page={content.packages}
      contact={content.settings.contact}
      testimonials={testimonialItems(content.home.sections)}
    />
  );
}
