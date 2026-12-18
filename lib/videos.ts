// Video library: one JSON file per page in content/videos/<slug>.json.
// Pages are long-form write-ups of Jesse's training videos (moved from
// razorsharpnetworks.com), adapted to the TimeBACK System and the Company OS.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SITE } from "./site";

export type VideoSource =
  | { type: "youtube"; id: string }
  | { type: "loom"; id: string; /** Poster image in /public, e.g. /videos/x.jpg */ thumb?: string };

export type VideoSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  /** A copyable AI prompt for this section (the "AI playbook"). */
  prompt?: { label: string; text: string };
};

export type OfferId =
  | "free-audit"
  | "webclass"
  | "coach"
  | "timeback-audit" // kept for older pages; shows the Deploy LEVER offer
  | "deploy-lever"
  | "company-os"
  | "webassetfx"
  | "partner";

export type VideoPage = {
  slug: string;
  title: string;
  /** Meta description, about 150 characters. */
  description: string;
  category: string;
  /** Date the video was first published. */
  published: string;
  /** Date this page was written. */
  updated: string;
  video: VideoSource;
  durationMinutes?: number;
  intro: string[];
  takeaways: string[];
  sections: VideoSection[];
  /** How the lesson maps to Audit, Optimize, Measure, Refill. */
  timeback: { audit: string; optimize: string; measure: string; refill: string };
  /** The offer shown mid-article, matched to the topic. */
  inlineOffer: OfferId;
  faq: { q: string; a: string }[];
  /** Where this page used to live, for redirects. */
  sourceUrl: string;
  /** Whether the write-up was made from the video transcript. */
  fromTranscript: boolean;
};

const DIR = join(process.cwd(), "content", "videos");

let cache: VideoPage[] | null = null;

export function allVideos(): VideoPage[] {
  if (cache) return cache;
  const files = readdirSync(DIR).filter((f) => f.endsWith(".json"));
  cache = files
    .map((f) => JSON.parse(readFileSync(join(DIR, f), "utf8")) as VideoPage)
    .sort((a, b) => b.published.localeCompare(a.published));
  return cache;
}

export function getVideo(slug: string): VideoPage | undefined {
  return allVideos().find((v) => v.slug === slug);
}

export function categories(): string[] {
  return [...new Set(allVideos().map((v) => v.category))].sort();
}

/** Up to n other pages, same category first, newest first. */
export function related(page: VideoPage, n = 3): VideoPage[] {
  const others = allVideos().filter((v) => v.slug !== page.slug);
  const same = others.filter((v) => v.category === page.category);
  const rest = others.filter((v) => v.category !== page.category);
  return [...same, ...rest].slice(0, n);
}

export function thumbnail(v: VideoSource): string | null {
  if (v.type === "youtube") return `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
  return v.thumb ? `${SITE.url}${v.thumb}` : null;
}

export function readingMinutes(p: Pick<VideoPage, "intro" | "takeaways" | "sections" | "timeback" | "faq">): number {
  const words = [
    ...p.intro,
    ...p.takeaways,
    ...p.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets || []), s.prompt?.text || ""]),
    ...Object.values(p.timeback),
    ...p.faq.flatMap((f) => [f.q, f.a]),
  ]
    .join(" ")
    .split(/\s+/).length;
  return Math.max(3, Math.round(words / 230));
}
