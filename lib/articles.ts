// Articles: one JSON file per page in content/articles/<slug>.json. Long-form posts
// moved from razorsharpnetworks.com and rewritten for the TimeBACK System and the
// Company OS. Same shape as a video page, without the video.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { VideoPage } from "./videos";

export type ArticlePage = Omit<VideoPage, "video" | "durationMinutes" | "fromTranscript"> & {
  /** Every old post that now redirects here (some articles merge two posts). */
  sourceUrls: string[];
  /** Slug of a video page this article goes with, shown as a "Watch the training" card. */
  video?: string;
};

const DIR = join(process.cwd(), "content", "articles");
let cache: ArticlePage[] | null = null;

export function allArticles(): ArticlePage[] {
  if (cache) return cache;
  cache = readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(DIR, f), "utf8")) as ArticlePage)
    .sort((a, b) => b.published.localeCompare(a.published));
  return cache;
}

export function getArticle(slug: string): ArticlePage | undefined {
  return allArticles().find((a) => a.slug === slug);
}

export function articleCategories(): string[] {
  return [...new Set(allArticles().map((a) => a.category))].sort();
}

export function relatedArticles(page: ArticlePage, n = 3): ArticlePage[] {
  const others = allArticles().filter((a) => a.slug !== page.slug);
  return [...others.filter((a) => a.category === page.category), ...others.filter((a) => a.category !== page.category)].slice(0, n);
}
