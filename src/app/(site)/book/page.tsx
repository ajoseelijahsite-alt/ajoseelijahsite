import type { Metadata } from "next";
import { BookView } from "@/components/site/book/BookView";
import { getContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { book } = await getContent();
  return {
    title: { absolute: book.seo.title },
    description: book.seo.description,
    openGraph: { title: book.seo.title, description: book.seo.description, images: [{ url: book.hero.image.src }] },
  };
}

export default async function BookPageRoute() {
  const { book } = await getContent();
  return <BookView book={book} />;
}
