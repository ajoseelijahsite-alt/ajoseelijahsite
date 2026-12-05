import { SectionRenderer } from "@/components/site/SectionRenderer";
import { getContent } from "@/lib/content/store";

export default async function HomePage() {
  const content = await getContent();
  const { settings } = content;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: settings.siteName,
    description: settings.seo.description,
    email: settings.contact.email,
    telephone: settings.contact.phone,
    address: { "@type": "PostalAddress", addressLocality: settings.contact.location },
    founder: { "@type": "Person", name: "Elijah Ajose" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SectionRenderer sections={content.home.sections} settings={settings} packages={content.packages.items} />
    </>
  );
}
