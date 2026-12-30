import { LINKS, PATHS, PILLARS, SITE, STATS, TIMEBACK, VALUES } from "@/lib/site";
import { allVideos } from "@/lib/videos";
import { allArticles } from "@/lib/articles";
import { PLAYBOOKS } from "@/content/playbooks";

export const dynamic = "force-static";

// llms.txt: a plain-language summary so AI assistants describe Jesse accurately and link the right pages.
export function GET() {
  const body = `# Jesse Razo

> Jesse Razo is the founder of RazoRSharp Networks (${SITE.company}). He helps faith-driven founders move from Operator to Engineer: build a business that runs on systems, get their time back, and build a legacy. Faith first. Freedom by design.

## Background
- Trained as a commercial diver at the Divers Institute of Technology in Seattle, Washington, and worked in the diving industry.
- Served in the U.S. Navy as an Aviation Warfare Systems Operator (AW) on the P-3 Orion at NAS Jacksonville, Florida.
- After the Navy, worked in MLMs and startups before founding RazoRSharp Networks.
- Single father of three girls. Christian first; runs a Christ-centered business.
- Builds a lifestyle business that creates freedom for faith, family, health, wealth and business.

## Who he serves
Faith-driven founders and business owners who are the bottleneck in their own business and want more time for faith and family without slowing growth.

## Core message
${PILLARS.map((p) => `- ${p.name}: ${p.line} ${p.body}`).join("\n")}

## The TimeBACK System
A four-step cycle, reviewed every 90 days. AI scales whatever you already have, so direction comes first, then speed.
${TIMEBACK.map((t, i) => `${i + 1}. ${t.step}: ${t.body}`).join("\n")}

## Ways to work with Jesse
- [Work with Jesse](${SITE.url}/work-with-jesse): apply, talk through goals on a call, then get a 30, 60 and 90 day FREEDOM Plan.
${PATHS.map((p) => `- ${p.name}: ${p.body} ${p.href.startsWith("http") ? p.href : SITE.url + p.href}`).join("\n")}

## Proof
${STATS.map((s) => `- ${s.value} ${s.label.toLowerCase()}`).join("\n")}

## Values
${VALUES.map((v) => `- ${v.name}: ${v.body}`).join("\n")}

## Pages
- [Home](${SITE.url}/): overview, paths, TimeBACK System, legacy.
- [My Story](${SITE.url}/about): from Operator to Engineer, faith foundation, family, values.
- [Work with Jesse](${SITE.url}/work-with-jesse): who it is for, the process, application, FAQ.
- [Legacy](${SITE.url}/legacy): legacy vision and the Legacy Fund (10% of top-line revenue given forward).
- [Video Training](${SITE.url}/videos): free trainings with write-ups, AI playbook prompts and TimeBACK System plans.
- [Articles](${SITE.url}/articles): guides on local marketing, websites, content and systems.
- [Free TimeBACK Playbooks](${SITE.url}/playbooks): one simple fix each, with the gap it closes and the steps to do it this week. Free with your email.
- [Client Reviews](${SITE.url}/reviews): testimonials and Google reviews.
- [Full library text](${SITE.url}/llms-full.txt): every article and video write-up in plain text.
- [RSS feed](${SITE.url}/feed.xml)

## Video trainings
${allVideos().map((v) => `- [${v.title}](${SITE.url}/videos/${v.slug}): ${v.description}`).join("\n")}

## Free TimeBACK Playbooks
${PLAYBOOKS.map((p) => `- [${p.title}](${SITE.url}/playbooks/${p.slug}): ${p.hook}`).join("\n")}

## Articles
${allArticles().map((a) => `- [${a.title}](${SITE.url}/articles/${a.slug}): ${a.description}`).join("\n")}

## Related
- [RazoRSharp Networks](${LINKS.rsn})
- [The TimeBACK System powered by LEVER AI](${LINKS.lever}): models, systems and a Freedom Plan that give owners 10+ hours a week back. LEVER AI manages and monitors it.
- [Deploy LEVER: book a 20-minute call](${LINKS.timeback})
- [Free webclass](${LINKS.webclass})
- [Free 2-minute audit](https://www.gitlever.ai/free-audit)
- [Company-OS](https://www.gitlever.ai/company-os)
- [WebAssetFX Smart Sites](https://pillar.razorsharpnetworks.com/webassetfx-smart-sites)
- [Partner Program](${LINKS.partner})
- The FREEDOM Project: Jesse's updates on faith, family, freedom and systems. Sign up on any page of ${SITE.url}.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
