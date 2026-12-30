import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { allVideos, thumbnail } from "@/lib/videos";
import { allArticles } from "@/lib/articles";
import { PLAYBOOKS } from "@/content/playbooks";

const PAGES: { path: string; priority: number; image: string }[] = [
  { path: "", priority: 1, image: "hero-portrait.jpg" },
  { path: "/work-with-jesse", priority: 0.9, image: "work-hero-portrait.jpg" },
  { path: "/about", priority: 0.8, image: "about-hero-portrait.jpg" },
  { path: "/legacy", priority: 0.7, image: "legacy-hero-portrait.jpg" },
  { path: "/videos", priority: 0.8, image: "hero-portrait.jpg" },
  { path: "/articles", priority: 0.7, image: "hero-portrait.jpg" },
  { path: "/playbooks", priority: 0.8, image: "hero-portrait.jpg" },
  { path: "/reviews", priority: 0.7, image: "hero-portrait.jpg" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: MetadataRoute.Sitemap = PAGES.map((p) => ({
    url: `${SITE.url}${p.path}`,
    lastModified,
    changeFrequency: "monthly",
    priority: p.priority,
    images: [`${SITE.url}/photos/${p.image}`],
  }));
  const videos: MetadataRoute.Sitemap = allVideos().map((v) => {
    const t = thumbnail(v.video);
    return {
      url: `${SITE.url}/videos/${v.slug}`,
      lastModified: new Date(`${v.updated}T12:00:00Z`),
      changeFrequency: "yearly",
      priority: 0.6,
      ...(t ? { images: [t] } : {}),
    };
  });
  const articles: MetadataRoute.Sitemap = allArticles().map((a) => ({
    url: `${SITE.url}/articles/${a.slug}`,
    lastModified: new Date(`${a.updated}T12:00:00Z`),
    changeFrequency: "yearly",
    priority: 0.5,
  }));
  const playbooks: MetadataRoute.Sitemap = PLAYBOOKS.map((p) => ({
    url: `${SITE.url}/playbooks/${p.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));
  return [...pages, ...videos, ...articles, ...playbooks];
}
