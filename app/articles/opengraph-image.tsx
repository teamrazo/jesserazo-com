import { ogCard, ogSize } from "@/lib/og";

export const alt = "Articles by Jesse Razo: read the playbook, get your time back";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Articles", line1: "Read the", line2: "playbook.", photo: "hero-portrait.jpg" });
}
