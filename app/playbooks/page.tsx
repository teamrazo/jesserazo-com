import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow, PageHero } from "@/components/ui";
import { PERSON_ID, jsonLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { GROUPS, PLAYBOOKS } from "@/content/playbooks";

export const metadata: Metadata = pageMeta({
  title: "Free TimeBACK Playbooks",
  description:
    "Free TimeBACK Playbooks from Jesse Razo. Each one is an SOP you can hand to a person and a prompt your AI can run, built on the TimeBACK System.",
  path: "/playbooks",
});

export default function PlaybookLibrary() {
  const ld = {
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE.url}/playbooks#page`,
        name: "Free TimeBACK Playbooks",
        url: `${SITE.url}/playbooks`,
        author: { "@id": PERSON_ID },
        hasPart: PLAYBOOKS.map((p) => ({ "@type": "CreativeWork", name: `${p.title} TimeBACK Playbook`, url: `${SITE.url}/playbooks/${p.slug}` })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "TimeBACK Playbooks", item: `${SITE.url}/playbooks` },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <PageHero
        eyebrow="Free TimeBACK Playbooks"
        title="Systems you can"
        accent="hand off today."
        body="Each TimeBACK Playbook is two things: an SOP you can train a person on, and a prompt your AI can run. Pick one. Fix one thing this week."
      />
      {GROUPS.map((g) => {
        const items = PLAYBOOKS.filter((p) => p.group === g.id);
        return (
          <section key={g.id} className="bg-ivory py-16 md:py-20 even:bg-sand" aria-labelledby={`g-${g.id}`}>
            <Container>
              <Eyebrow>{items.length} playbooks</Eyebrow>
              <h2 id={`g-${g.id}`} className="text-3xl md:text-5xl">{g.title}</h2>
              <p className="mt-4 max-w-2xl text-muted">{g.body}</p>
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/playbooks/${p.slug}`}
                      className="group flex h-full flex-col rounded-2xl border border-charcoal/10 bg-white p-6 transition-colors hover:border-purple"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">{p.category}</span>
                      <span className="mt-3 text-xl font-semibold text-charcoal">{p.title}</span>
                      <span className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.hook}</span>
                      <span className="mt-5 text-sm font-semibold text-purple group-hover:underline">Get the free playbook</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          </section>
        );
      })}
    </>
  );
}
