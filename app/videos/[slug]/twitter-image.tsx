import { ogTitleCard, ogSize } from "@/lib/og";
import { allVideos, getVideo } from "@/lib/videos";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Jesse Razo";

export function generateStaticParams() {
  return allVideos().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getVideo(slug);
  return ogTitleCard({ eyebrow: p ? `Video training · ${p.category}` : "Video training", title: p?.title || "Jesse Razo" });
}
