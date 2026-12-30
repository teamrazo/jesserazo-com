import { ogTitleCard, ogSize } from "@/lib/og";
import { PLAYBOOKS, playbookBySlug } from "@/content/playbooks";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Free AI Playbook from Jesse Razo";

export function generateStaticParams() {
  return PLAYBOOKS.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = playbookBySlug(slug);
  return ogTitleCard({ eyebrow: "Free AI Playbook", title: p ? `${p.title} AI Playbook` : "Free AI Playbooks" });
}
