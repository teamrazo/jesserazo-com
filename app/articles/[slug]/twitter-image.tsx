import { ogTitleCard, ogSize } from "@/lib/og";
import { allArticles, getArticle } from "@/lib/articles";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Jesse Razo";

export function generateStaticParams() {
  return allArticles().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getArticle(slug);
  return ogTitleCard({ eyebrow: p ? `Article · ${p.category}` : "Article", title: p?.title || "Jesse Razo" });
}
