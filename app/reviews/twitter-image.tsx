import { ogCard, ogSize } from "@/lib/og";

export const alt = "Client reviews: what owners say about working with Jesse Razo";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Client reviews", line1: "What owners", line2: "say.", photo: "hero-portrait.jpg" });
}
