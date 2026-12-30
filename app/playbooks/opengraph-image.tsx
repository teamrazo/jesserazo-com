import { ogCard, ogSize } from "@/lib/og";

export const alt = "Free AI Playbooks from Jesse Razo";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Free AI Playbooks", line1: "One simple fix.", line2: "This week.", photo: "about-architect.jpg" });
}
