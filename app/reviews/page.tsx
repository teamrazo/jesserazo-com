import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, Eyebrow, PageHero } from "@/components/ui";
import { OfferGrid } from "@/components/video/Offers";
import { PERSON_ID, jsonLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Client Reviews and Testimonials",
  description: "What owners say about working with Jesse Razo and RazoRSharp Networks: written testimonials and Google reviews from clients since 2012.",
  path: "/reviews",
});

// Written testimonials first published on razorsharpnetworks.com (2013), in the clients' own words.
const TESTIMONIALS: { name: string; role?: string; quote: string }[] = [
  { name: "Ian Cordle", role: "Owner/Operator, Dent Solution", quote: "Jesse Razo and his team at RazoRSharp Networks has helped Dent Solution go to the next level with their online marketing strategies and SEO expertise! One of the best business decisions I have ever made!" },
  { name: "Sergio Maciel", quote: "You guys did an amazing job. You laid everything out with regard to what we needed to do, and we were very pleased with your service and your response times. We look forward to continuing to work with you and we are looking forward to implementing the other tools that you offer." },
  { name: "Stan Almanzo", quote: "I only use RazoRSharp Networks for marketing my company. They have excellent service and great products that help to get my business found online. They take the time to educate and empower me and are always there when I need them." },
  { name: "Pete Shaw", quote: "The customer service is tops, right along with the products offered. Great follow-up and support for Q&A. Thanks for all the support with our company." },
  { name: "Juana J", quote: "Great support and services. Problem was resolved online, and very promptly." },
  { name: "Eric Keating", quote: "Timely, experienced, and professional." },
];

// Google review screenshots (same set as the webclass page). alt = the review text.
const SHOTS: [number, string][] = [
  [13, "Julie, Napa, CA: Jesse fixed my calendar issue within a couple of hours of emailing him. I would definitely hire RazoRSharp again."],
  [14, "Ian Cordle, Napa, CA: Jesse was the missing piece to my business puzzle. He exceeds my expectations every time."],
  [3, "Warren, Ottsville, PA: A very professional corporate culture with a rare sense of urgency. Highly recommend for website design, social media and digital marketing."],
  [6, "Martha, Napa, CA: Always a great business experience with Jesse. Very knowledgeable and gets things done efficiently."],
  [11, "Nathan K., Arlington, TX: Jesse is very knowledgeable in marketing and has done a great job for us. I highly recommend them."],
  [17, "Katie, Vallejo, CA: They built us an awesome website and have been so helpful training me on how to use it. Highly recommend."],
  [1, "Oscar Camacho, Napa, CA: Our company has used RazoRSharp for IT, SharePoint, data migration and e-marketing since 2012. We could focus on our core business."],
  [4, "Dave, Warner Robins, GA: Jesse has a great heart for marketing. You can't miss with his guidance."],
  [5, "Nathan, Lewisville, TX: RazoRSharp has continued to amaze me with their expertise and support in marketing."],
  [10, "Mark Winger, Jupiter, FL: You guys are on top of things. Thank you for being there for me."],
  [16, "Angelica, Napa, CA: Jesse has amazing customer service skills and resolves issues in a timely manner. I highly recommend RazoRSharp."],
  [12, "Kelli, Fairfield, CA: Very helpful and friendly, and quickly resolved my computer problem."],
  [2, "Claudia Ortega, Fairfield, CA: It was a long process but they worked really hard to resolve my problem."],
  [8, "Candice, Suisun City, CA: Jesse is awesome, great customer service."],
  [9, "Travis, Napa, CA: Fantastic customer service."],
];

export default function Reviews() {
  const ld = {
    "@type": "CollectionPage",
    "@id": `${SITE.url}/reviews#page`,
    name: "Client Reviews",
    url: `${SITE.url}/reviews`,
    about: { "@id": PERSON_ID },
  };
  return (
    <>
      <PageHero
        eyebrow="Client reviews"
        title="What owners say."
        accent="In their own words."
        body="Reviews and testimonials from clients of Jesse Razo and RazoRSharp Networks, from 2012 to today."
      />

      <section className="py-14 md:py-20" aria-labelledby="written-h">
        <Container className="max-w-5xl">
          <Eyebrow>Testimonials</Eyebrow>
          <h2 id="written-h" className="mb-8 font-display text-4xl uppercase text-charcoal">Written testimonials</h2>
          <ul className="grid gap-5 md:grid-cols-2">
            {TESTIMONIALS.map((t) => (
              <li key={t.name}>
                <figure className="lift h-full rounded-2xl border border-charcoal/10 bg-white p-6">
                  <blockquote className="text-[17px] leading-relaxed text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-4 text-sm font-semibold text-charcoal">
                    {t.name}{t.role ? <span className="font-normal text-muted"> · {t.role}</span> : null}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-sand py-14 md:py-20" aria-labelledby="google-h">
        <Container className="max-w-5xl">
          <Eyebrow>Google reviews</Eyebrow>
          <h2 id="google-h" className="mb-8 font-display text-4xl uppercase text-charcoal">Reviews from clients</h2>
          <ul className="columns-1 gap-5 md:columns-2">
            {SHOTS.map(([n, alt]) => (
              <li key={n} className="mb-5 break-inside-avoid overflow-hidden rounded-xl bg-white p-2 shadow-sm">
                <Image src={`/reviews/review-${n}.png`} alt={alt} width={720} height={200} className="h-auto w-full" sizes="(min-width: 768px) 480px, 100vw" />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-16 md:py-20" aria-labelledby="next-h">
        <Container className="max-w-5xl">
          <Eyebrow>Your next step</Eyebrow>
          <h2 id="next-h" className="mb-8 font-display text-4xl uppercase leading-tight text-charcoal md:text-5xl">Get your time back</h2>
          <OfferGrid />
          <p className="mt-10 text-muted">Want to work with me directly? <Link href="/work-with-jesse" className="text-purple underline underline-offset-4">Apply here</Link>.</p>
        </Container>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
