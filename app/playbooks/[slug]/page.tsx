import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow, PageHero } from "@/components/ui";
import { PlaybookForm } from "@/components/Forms";
import { PERSON_ID, jsonLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { PLAYBOOKS, playbookBySlug } from "@/content/playbooks";
import PREVIEWS from "@/content/playbook-previews.json";

const previewOf = (slug: string) => (PREVIEWS as Record<string, { html: string }>)[slug]?.html || "";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAYBOOKS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = playbookBySlug(slug);
  if (!p) return {};
  return pageMeta({
    title: `${p.title} TimeBACK Playbook (free)`,
    description: p.hook,
    path: `/playbooks/${p.slug}`,
  });
}

export default async function PlaybookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = playbookBySlug(slug);
  if (!p) notFound();
  const others = PLAYBOOKS.filter((o) => o.group === p.group && o.slug !== p.slug).slice(0, 3);
  const url = `${SITE.url}/playbooks/${p.slug}`;
  const ld = {
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#playbook`,
        name: `${p.title} TimeBACK Playbook`,
        description: p.hook,
        url,
        author: { "@id": PERSON_ID },
        isAccessibleForFree: true,
        genre: p.category,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "TimeBACK Playbooks", item: `${SITE.url}/playbooks` },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <PageHero eyebrow={`Free TimeBACK Playbook · ${p.category}`} title={p.title} body={p.hook} />
      {previewOf(p.slug) && (
        <section className="bg-white py-16 md:py-20" aria-labelledby="preview">
          <Container>
            <Eyebrow>Playbook preview</Eyebrow>
            <h2 id="preview" className="text-3xl md:text-4xl">Start here</h2>
            <div className="relative mt-8 max-w-3xl">
              <article
                className="space-y-5 text-[17px] leading-relaxed text-charcoal/85 [&_a]:font-semibold [&_a]:text-purple [&_a]:underline [&_h3]:pt-4 [&_h3]:text-2xl [&_h3]:text-charcoal [&_li]:ml-5 [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ul]:list-disc [&_strong]:text-charcoal [&_ul]:space-y-2"
                dangerouslySetInnerHTML={{ __html: previewOf(p.slug) }}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent" aria-hidden="true" />
            </div>
            <p className="mt-6 max-w-3xl text-muted">
              That is the start. The full playbook has the complete steps, the copy-and-paste AI prompt and the checklist.{" "}
              <a href="#get" className="font-semibold text-purple underline">Get the complete playbook</a>
            </p>
          </Container>
        </section>
      )}
      <section id="get" className="scroll-mt-24 bg-ivory py-16 md:py-24">
        <Container className="grid gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>What is inside</Eyebrow>
            <ul className="space-y-4">
              {p.inside.map((item) => (
                <li key={item} className="flex gap-3 text-charcoal">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-purple" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-muted">
              <strong className="text-charcoal">Built for:</strong> {p.forWho}
            </p>
            <p className="mt-4 text-muted">
              Every TimeBACK Playbook is an SOP you can hand to a person and a prompt your AI can run. It is part of the TimeBACK System Powered by LEVER AI, built to give owners 10+ hours a week back.
            </p>
          </div>
          <div>
            <h2 className="mb-5 text-2xl md:text-3xl">Get the complete playbook</h2>
            <PlaybookForm slug={p.slug} title={p.title} keyword={p.keyword} />
          </div>
        </Container>
      </section>
      {others.length > 0 && (
        <section className="bg-sand py-16" aria-labelledby="more">
          <Container>
            <h2 id="more" className="text-2xl md:text-3xl">More playbooks like this</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/playbooks/${o.slug}`} className="block h-full rounded-2xl border border-charcoal/10 bg-white p-5 hover:border-purple">
                    <span className="text-lg font-semibold text-charcoal">{o.title}</span>
                    <span className="mt-2 block text-sm text-muted">{o.hook}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-8">
              <Link href="/playbooks" className="text-sm font-semibold text-purple hover:underline">See all {PLAYBOOKS.length} playbooks</Link>
            </p>
          </Container>
        </section>
      )}
    </>
  );
}
