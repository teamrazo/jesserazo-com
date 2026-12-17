// Full text of every video and article page, for AI assistants (companion to /llms.txt).
import { SITE, STATS } from "@/lib/site";
import { allVideos, type VideoPage } from "@/lib/videos";
import { allArticles, type ArticlePage } from "@/lib/articles";

export const dynamic = "force-static";

function body(p: VideoPage | ArticlePage, url: string) {
  return [
    `## ${p.title}`,
    `URL: ${url}`,
    `Topic: ${p.category} | First published: ${p.published} | Updated: ${p.updated}`,
    "",
    ...p.intro,
    "",
    "Key takeaways:",
    ...p.takeaways.map((t) => `- ${t}`),
    "",
    ...p.sections.flatMap((s) => [`### ${s.heading}`, ...s.paragraphs, ...(s.bullets || []).map((b) => `- ${b}`), ""]),
    "### Put it to work with the TimeBACK System",
    `- Audit: ${p.timeback.audit}`,
    `- Optimize: ${p.timeback.optimize}`,
    `- Measure: ${p.timeback.measure}`,
    `- Refill: ${p.timeback.refill}`,
    "",
    "### Questions",
    ...p.faq.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`]),
    "",
  ].join("\n");
}

export function GET() {
  const text = [
    `# Jesse Razo: full library`,
    "",
    `> ${SITE.description}`,
    "",
    `Proof: ${STATS.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(", ")}.`,
    `Next steps: Deploy LEVER (book a 20-minute call) https://www.gitlever.ai/book · Free webclass https://webclass.razorsharpnetworks.com/ · Work with Jesse ${SITE.url}/work-with-jesse`,
    "",
    "# Articles",
    "",
    ...allArticles().map((a) => body(a, `${SITE.url}/articles/${a.slug}`)),
    "# Video trainings",
    "",
    ...allVideos().map((v) => body(v, `${SITE.url}/videos/${v.slug}`)),
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
