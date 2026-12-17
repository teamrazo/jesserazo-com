// RSS feed of every video and article, newest first. Linked from every page's <head>.
import { SITE } from "@/lib/site";
import { allVideos } from "@/lib/videos";
import { allArticles } from "@/lib/articles";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = [
    ...allVideos().map((v) => ({ title: v.title, url: `${SITE.url}/videos/${v.slug}`, date: v.published, desc: v.description, cat: v.category })),
    ...allArticles().map((a) => ({ title: a.title, url: `${SITE.url}/articles/${a.slug}`, date: a.published, desc: a.description, cat: a.category })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Jesse Razo: videos and articles</title>
<link>${SITE.url}</link>
<description>${esc(SITE.description)}</description>
<language>en-us</language>
<atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${i.url}</link>
<guid isPermaLink="true">${i.url}</guid>
<pubDate>${new Date(`${i.date}T12:00:00Z`).toUTCString()}</pubDate>
<category>${esc(i.cat)}</category>
<description>${esc(i.desc)}</description>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
