// Free audits, AI playbooks and the TimeBACK Audit invite, shown on every video page.
// No prices or guarantees on these cards (RazoRSharp copy rules).
import type { OfferId } from "@/lib/videos";

export const OFFERS: Record<OfferId, { eyebrow: string; title: string; body: string; cta: string; href: string }> = {
  "free-audit": {
    eyebrow: "Free 2-minute audit",
    title: "Get your Business Health Score",
    body: "Answer 8 questions and see your score out of 100, your biggest gaps and the first move to make.",
    cta: "Take the free audit",
    href: "https://www.gitlever.ai/free-audit",
  },
  webclass: {
    eyebrow: "Free live webclass",
    title: "Get your time back from your business",
    body: "45 minutes, live. Find your time leaks, pick the first one to plug this week, and leave with a 30-day plan.",
    cta: "Save my seat",
    href: "https://webclass.razorsharpnetworks.com/",
  },
  coach: {
    eyebrow: "Free AI playbook",
    title: "The AI Productivity Coach",
    body: "A prompt file you upload to ChatGPT, Gemini or Claude. It plans each day around your most productive hours.",
    cta: "Get the free playbook",
    href: "https://razorsharpnetworks-my.sharepoint.com/:w:/p/jrazo/IQB_HXteQBTRSIbbeEwFbbDkAbn_z1jJVZ20nkI7YkRB7P0?e=7aFF1Z",
  },
  "timeback-audit": {
    eyebrow: "TimeBACK Audit",
    title: "See where your week really goes",
    body: "A guided audit of your time and systems. You leave with your leaks ranked, a Company OS and a Freedom Plan.",
    cta: "See if the audit fits",
    href: "https://www.gitlever.ai/timeback",
  },
};

function OfferLink({ id, variant = "primary" }: { id: OfferId; variant?: "primary" | "ghost" }) {
  const o = OFFERS[id];
  const cls =
    variant === "primary"
      ? "bg-purple text-white hover:bg-purple-deep"
      : "border border-charcoal/25 text-charcoal hover:border-purple hover:text-purple";
  return (
    <a
      href={o.href}
      target="_blank"
      rel="noopener noreferrer"
      data-track={`offer_click:${id}`}
      className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors ${cls}`}
    >
      {o.cta}
    </a>
  );
}

/** One offer inside the article, matched to the topic. */
export function InlineOffer({ id }: { id: OfferId }) {
  const o = OFFERS[id];
  return (
    <aside className="my-10 rounded-2xl bg-charcoal p-7 text-white md:p-8" aria-label={o.eyebrow}>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">{o.eyebrow}</p>
      <p className="font-display text-3xl uppercase leading-tight text-white">{o.title}</p>
      <p className="mt-3 max-w-xl text-white/75">{o.body}</p>
      <div className="mt-6">
        <a href={o.href} target="_blank" rel="noopener noreferrer" data-track={`offer_click:${id}`}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-purple px-6 py-3 text-sm font-semibold text-white hover:bg-purple-deep">
          {o.cta}
        </a>
      </div>
    </aside>
  );
}

/** The full set at the end of every page. */
export function OfferGrid() {
  const ids: OfferId[] = ["free-audit", "coach", "webclass", "timeback-audit"];
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {ids.map((id, i) => {
        const o = OFFERS[id];
        return (
          <div key={id} className="flex flex-col rounded-2xl border border-charcoal/10 bg-ivory p-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">{o.eyebrow}</p>
            <p className="text-xl font-bold text-charcoal">{o.title}</p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{o.body}</p>
            <div className="mt-5">
              <OfferLink id={id} variant={i === 3 ? "primary" : "ghost"} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
