// Free audits, AI playbooks and the TimeBACK Audit invite, shown on every video page.
// No prices or guarantees on these cards (RazoRSharp copy rules).
import type { OfferId } from "@/lib/videos";

const DEPLOY = {
  eyebrow: "Deploy LEVER",
  title: "See your models, systems and Freedom Plan",
  body: "Book a 20-minute call. We map where your time and money leak and the first fix to make.",
  cta: "Deploy LEVER",
  href: "https://www.gitlever.ai/book",
};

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
    body: "45 minutes, live. Learn the models, systems and Freedom Plan that give owners their time back.",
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
  "timeback-audit": DEPLOY,
  "deploy-lever": DEPLOY,
  "company-os": {
    eyebrow: "Company-OS",
    title: "Write your business down once",
    body: "Your models, playbooks and how work gets done in one place, so your team stays aligned and LEVER AI can manage and monitor it.",
    cta: "Build your Company-OS",
    href: "https://www.gitlever.ai/company-os",
  },
  webassetfx: {
    eyebrow: "WebAssetFX Smart Sites",
    title: "A website built on your system",
    body: "Fast, easy to update and connected to your CRM and follow-up, so your site brings in leads instead of costing you time.",
    cta: "See Smart Sites",
    href: "https://pillar.razorsharpnetworks.com/webassetfx-smart-sites",
  },
  partner: {
    eyebrow: "Partner Program",
    title: "Know an owner who needs their time back?",
    body: "Invite them, and earn, learn and grow with us through action, travel and referral rewards.",
    cta: "Become a partner",
    href: "https://partner.razorsharpnetworks.com/",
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
    <aside className="glass-dark my-10 overflow-hidden rounded-2xl bg-charcoal p-7 text-white md:p-8" aria-label={o.eyebrow}>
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
  const ids: OfferId[] = ["deploy-lever", "webclass", "free-audit", "coach", "company-os", "webassetfx"];
  return (
    <>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {ids.map((id, i) => {
        const o = OFFERS[id];
        return (
          <div key={id} className="lift flex flex-col rounded-2xl border border-charcoal/10 bg-ivory p-6 hover:border-purple/40">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">{o.eyebrow}</p>
            <p className="text-xl font-bold text-charcoal">{o.title}</p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{o.body}</p>
            <div className="mt-5">
              <OfferLink id={id} variant={i === 0 ? "primary" : "ghost"} />
            </div>
          </div>
        );
      })}
    </div>
    <MoreLinks />
    </>
  );
}

/** Every other offer and asset, as plain links (end of every video and article page). */
export const MORE_LINKS: [string, string][] = [
  ["https://www.gitlever.ai/", "The TimeBACK System powered by LEVER AI"],
  ["https://www.gitlever.ai/capabilities", "LEVER AI capabilities"],
  ["https://partner.razorsharpnetworks.com/", "Partner Program"],
  ["https://www.razorsharpnetworks.com/", "RazoRSharp Networks"],
  ["https://www.razorsharpnetworks.com/legacy-fund-build-a-lasting-legacy/", "Legacy Fund"],
  ["/work-with-jesse", "Work with Jesse"],
  ["/videos", "All video trainings"],
  ["/articles", "All articles"],
  ["/reviews", "Client reviews"],
];

export function MoreLinks() {
  return (
    <nav aria-label="More from Jesse" className="mt-10 border-t border-charcoal/10 pt-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">More from Jesse and RazoRSharp</p>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
        {MORE_LINKS.map(([href, label]) => (
          <li key={href}>
            <a
              href={href}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="text-charcoal underline decoration-purple/40 underline-offset-4 hover:text-purple"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
