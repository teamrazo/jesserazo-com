import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow, PageHero } from "@/components/ui";
import { InlineOffer } from "@/components/video/Offers";
import { PERSON_ID, jsonLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { allArticles, articleCategories } from "@/lib/articles";

export const metadata: Metadata = pageMeta({
  title: "Articles: Local Marketing, Websites and Systems",
  description:
    "Articles from Jesse Razo on local marketing, websites, content and running your business on systems. Each one comes with AI playbook prompts and a TimeBACK System plan.",
  path: "/articles",
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function ArticleLibrary() {
  const videos = allArticles();
  const cats = articleCategories();
  const ld = {
    "@graph": [{
    "@type": "CollectionPage",
    "@id": `${SITE.url}/articles#page`,
    name: "Articles",
    url: `${SITE.url}/articles`,
    author: { "@id": PERSON_ID },
    hasPart: videos.map((v) => ({ "@type": "Article", headline: v.title, url: `${SITE.url}/articles/${v.slug}` })),
  },
  { "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
    { "@type": "ListItem", position: 2, name: "Articles", item: `${SITE.url}/articles` },
  ] }],
  };
  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Read the playbook."
        accent="Get your time back."
        body="Guides on local marketing, websites, content and running your business on systems. Each one comes with copyable AI playbook prompts and a TimeBACK System plan. Prefer to watch? See the video trainings."
      />

      <section className="py-14 md:py-20">
        <Container>
          <nav aria-label="Topics" className="mb-12 flex flex-wrap gap-2">
            {cats.map((c) => (
              <a key={c} href={`#${slugify(c)}`} className="inline-flex min-h-[44px] items-center rounded-full border border-charcoal/15 px-4 text-sm font-semibold text-charcoal hover:border-purple hover:text-purple">
                {c}
              </a>
            ))}
          </nav>

          {cats.map((c, ci) => (
            <section key={c} id={slugify(c)} className="scroll-mt-24 pb-14" aria-labelledby={`${slugify(c)}-h`}>
              <Eyebrow>Topic</Eyebrow>
              <h2 id={`${slugify(c)}-h`} className="mb-8 font-display text-4xl uppercase text-charcoal">{c}</h2>
              <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {videos.filter((v) => v.category === c).map((v) => {
                  return (
                    <li key={v.slug}>
                      <Link href={`/articles/${v.slug}`} className="lift group block h-full rounded-2xl border border-charcoal/10 p-6 hover:border-purple">
                        <span className="block text-lg font-semibold leading-snug text-charcoal group-hover:text-purple">{v.title}</span>
                        <span className="mt-2 block text-sm leading-relaxed text-muted">{v.description}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {ci === 0 && <InlineOffer id="free-audit" />}
            </section>
          ))}
        </Container>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
