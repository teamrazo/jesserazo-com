import { ogCard, ogSize } from "@/lib/og";

export const alt = "Video Training by Jesse Razo: learn the system, get your time back";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Video training", line1: "Learn the", line2: "system.", photo: "hero-portrait.jpg" });
}
