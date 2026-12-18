import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@/components/ui";
import VideoEmbed from "@/components/video/VideoEmbed";
import PromptBlock from "@/components/video/PromptBlock";
import { InlineOffer, OfferGrid } from "@/components/video/Offers";
import { PERSON_ID, jsonLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { allVideos, getVideo, readingMinutes, related, thumbnail } from "@/lib/videos";
import VideoThumb from "@/components/video/VideoThumb";
import { allArticles } from "@/lib/articles";

export const dynamicParams = false;

export function generateStaticParams() {
  return allVideos().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = getVideo(slug);
  if (!v) return {};
  const meta = pageMeta({ title: v.title, description: v.description, path: `/videos/${v.slug}` });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: v.published, modifiedTime: v.updated, authors: [SITE.url], section: v.category },
  };
}

const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export default async function VideoArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVideo(slug);
  if (!v) notFound();
  const companion = allArticles().find((a) => a.video === v.slug);
  const url = `${SITE.url}/videos/${v.slug}`;
  const thumb = thumbnail(v.video);
  const more = related(v);
  const mid = Math.ceil(v.sections.length / 2);

  const ld = {
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: v.title,
        description: v.description,
        datePublished: v.published,
        dateModified: v.updated,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        mainEntityOfPage: url,
        image: `${url}/opengraph-image`,
        articleSection: v.category,
        inLanguage: "en-US",
      },
      {
        "@type": "VideoObject",
        name: v.title,
        description: v.description,
        uploadDate: v.published,
        thumbnailUrl: thumb || `${url}/opengraph-image`,
        embedUrl: v.video.type === "youtube" ? `https://www.youtube-nocookie.com/embed/${v.video.id}` : `https://www.loom.com/embed/${v.video.id}`,
        ...(v.video.type === "youtube" ? { contentUrl: `https://www.youtube.com/watch?v=${v.video.id}` } : {}),
        ...(v.durationMinutes ? { duration: `PT${v.durationMinutes}M` } : {}),
      },
      {
        "@type": "FAQPage",
        mainEntity: v.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Video Training", item: `${SITE.url}/videos` },
          { "@type": "ListItem", position: 3, name: v.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <div className="read-progress" aria-hidden="true" />
      <article>
        {/* Hero: title, meta, video */}
        <header className="bg-charcoal pb-14 pt-14 md:pb-20 md:pt-20">
          <Container className="max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/55">
              <Link href="/videos" className="hover:text-white">Video Training</Link>
              <span aria-hidden="true"> / </span>
              <span className="text-white/75">{v.category}</span>
            </nav>
            <h1 className="font-display text-4xl uppercase leading-[1.05] text-white md:text-6xl">{v.title}</h1>
            <p className="mt-5 text-sm text-white/55">
              Jesse Razo · {readingMinutes(v)} min read{v.durationMinutes ? ` · ${v.durationMinutes} min video` : ""} · First aired {fmt(v.published)}
            </p>
            <div className="mt-10">
              <VideoEmbed video={v.video} title={v.title} />
            </div>
          </Container>
        </header>

        <Container className="max-w-3xl py-14 md:py-20">
          {/* Intro and key takeaways */}
          <div className="space-y-5 text-lg leading-relaxed text-ink">
            {v.intro.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <section aria-labelledby="takeaways" className="mt-10 rounded-2xl bg-sand p-7">
            <h2 id="takeaways" className="text-[11px] font-semibold uppercase tracking-[0.25em] text-purple">Key takeaways</h2>
            <ul className="mt-4 space-y-3">
              {v.takeaways.map((t, i) => (
                <li key={i} className="flex gap-3 text-ink">
                  <span className="pop-dot mt-2 h-2 w-2 shrink-0 rounded-full bg-purple" aria-hidden="true" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>

          {companion && (
            <Link href={`/articles/${companion.slug}`} className="group mt-10 block rounded-2xl border border-charcoal/10 bg-white p-6 hover:border-purple" data-track="video_companion_article">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">Read the companion article</span>
              <span className="mt-1 block text-lg font-semibold leading-snug text-charcoal group-hover:text-purple">{companion.title}</span>
              <span className="mt-1 block text-sm text-muted">{companion.description}</span>
            </Link>
          )}

          {/* Contents */}
          <nav aria-label="On this page" className="mt-10 border-l-2 border-charcoal/10 pl-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">On this page</p>
            <ol className="mt-3 space-y-2 text-[15px]">
              {v.sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="text-ink underline-offset-4 hover:text-purple hover:underline">{s.heading}</a></li>
              ))}
              <li><a href="#timeback" className="text-ink underline-offset-4 hover:text-purple hover:underline">Put it to work with the TimeBACK System</a></li>
              <li><a href="#faq" className="text-ink underline-offset-4 hover:text-purple hover:underline">Questions</a></li>
            </ol>
          </nav>

          {/* Sections with AI playbook prompts */}
          {v.sections.map((s, i) => (
            <div key={s.id}>
              <section id={s.id} className="scroll-mt-24 pt-12">
                <h2 className="font-display text-3xl uppercase leading-tight text-charcoal md:text-4xl">{s.heading}</h2>
                <div className="mt-5 space-y-5 text-[17px] leading-relaxed text-ink">
                  {s.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
                </div>
                {s.bullets && (
                  <ul className="mt-5 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink marker:text-purple">
                    {s.bullets.map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                )}
                {s.prompt && <PromptBlock id={`${v.slug}:${s.id}`} label={s.prompt.label} text={s.prompt.text} />}
              </section>
              {i === mid - 1 && <InlineOffer id={v.inlineOffer} />}
            </div>
          ))}

          {/* TimeBACK System */}
          <section id="timeback" className="scroll-mt-24 pt-14" aria-labelledby="timeback-h">
            <Eyebrow>The TimeBACK System</Eyebrow>
            <h2 id="timeback-h" className="font-display text-3xl uppercase leading-tight text-charcoal md:text-4xl">Put it to work with the TimeBACK System</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {([
                ["Audit", v.timeback.audit],
                ["Optimize", v.timeback.optimize],
                ["Measure", v.timeback.measure],
                ["Refill", v.timeback.refill],
              ] as const).map(([step, body], i) => (
                <li key={step} className="rounded-2xl border border-charcoal/10 p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">{i + 1}. {step}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink">{body}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-24 pt-14" aria-labelledby="faq-h">
            <h2 id="faq-h" className="font-display text-3xl uppercase leading-tight text-charcoal md:text-4xl">Questions</h2>
            <div className="mt-6 divide-y divide-charcoal/10 border-y border-charcoal/10">
              {v.faq.map((f, i) => (
                <details key={i} className="group py-5">
                  <summary className="cursor-pointer list-none text-lg font-semibold text-charcoal marker:hidden">
                    <span className="flex items-start justify-between gap-4">{f.q}<span className="text-purple transition-transform group-open:rotate-45" aria-hidden="true">+</span></span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-ink">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Author */}
          <aside className="mt-14 flex gap-5 rounded-2xl bg-sand p-6" aria-label="About the author">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/about-hero.jpg" alt="Jesse Razo" width={72} height={72} className="h-[72px] w-[72px] shrink-0 rounded-full object-cover" loading="lazy" />
            <div>
              <p className="font-semibold text-charcoal">Jesse Razo</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Founder of RazoRSharp Networks. Jesse helps faith-driven founders move from Operator to Engineer with the TimeBACK System: models, systems and a Freedom Plan, managed and monitored by LEVER AI. <Link href="/about" className="text-purple underline underline-offset-4">Read my story</Link>.
              </p>
            </div>
          </aside>
        </Container>
      </article>

      {/* Offers */}
      <section className="bg-sand py-16 md:py-20" aria-labelledby="next-h">
        <Container className="max-w-5xl">
          <Eyebrow>Free audits, AI playbooks and more</Eyebrow>
          <h2 id="next-h" className="mb-8 font-display text-4xl uppercase leading-tight text-charcoal md:text-5xl">Your next step</h2>
          <OfferGrid />
        </Container>
      </section>

      {/* Related */}
      {more.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="related-h">
          <Container className="max-w-5xl">
            <h2 id="related-h" className="mb-8 font-display text-3xl uppercase text-charcoal md:text-4xl">Keep watching</h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {more.map((r) => {
                return (
                  <li key={r.slug}>
                    <Link href={`/videos/${r.slug}`} className="lift group block rounded-xl">
                      <VideoThumb video={r.video} />
                      <span className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">{r.category}</span>
                      <span className="mt-1 block font-semibold leading-snug text-charcoal group-hover:text-purple">{r.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
