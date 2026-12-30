// Approved RSN TimeBACK Playbooks: Jesse's list of Dec 29, 2026 (CLIENT SHARE in Drive), plus DISTILL (added by Jesse Dec 29).
// keyword: Instagram DM keyword, only where RSN - Keyword Map (Master) marks it LIVE.
// Source of truth for the copy inside each playbook is its Google Doc.
// docUrl is server-only: it is returned by /api/forms after the visitor's
// details are saved, and is never rendered into a page.

export type PlaybookGroup = "models" | "sales" | "growth" | "leader";

export type Playbook = {
  slug: string;
  title: string;
  group: PlaybookGroup;
  category: string;
  hook: string;
  inside: string[];
  forWho: string;
  docId: string;
  keyword?: string;
};

export const GROUPS: { id: PlaybookGroup; title: string; body: string }[] = [
  {
    id: "models",
    title: "The 6 Universal Business Models",
    body: "One simple model for each part of your business. Each playbook gives you the model, a copy-and-paste AI prompt and a one-page checklist.",
  },
  {
    id: "sales",
    title: "Sell and close",
    body: "Turn conversations into booked calls, and calls into clear decisions.",
  },
  {
    id: "growth",
    title: "Grow your reach",
    body: "Build trust, reach more people safely and keep every lead moving.",
  },
  {
    id: "leader",
    title: "Lead yourself first",
    body: "The habits behind everything else: how you start the day and how you learn.",
  },
];

const MODEL_INSIDE = [
  "The model, in plain words",
  "The reward and the penalties that keep it honest",
  "How it gets better every week (KEEP, DROP, FIX)",
  "A copy-and-paste AI prompt",
  "A one-page checklist",
];

export const PLAYBOOKS: Playbook[] = [
  {
    slug: "universal-marketing-model",
    title: "The Universal Marketing Model",
    group: "models",
    category: "Marketing",
    hook: "Marketing should not feel like a coin flip. Attention, Demonstration, Monetization: one model to get buyers who stay.",
    inside: MODEL_INSIDE,
    forWho: "Owners who spend on posts, email or ads and cannot tell what worked.",
    docId: "1r9fAxWpVlLVJwLMoOwdnU202iElShd0QTWGqNohp3ao",
    keyword: "ATTENTION",
  },
  {
    slug: "universal-sales-model",
    title: "The Universal Sales Model",
    group: "models",
    category: "Sales",
    hook: "Fit, Gap, Belief. See why good leads say maybe and go quiet, and what to fix first.",
    inside: MODEL_INSIDE,
    forWho: "Owners who get leads and calls but too many maybes.",
    docId: "1Cd3FYoXCiIt8yqWHsiV9fENz-0rbKMW0v0Mdf6DItUc",
    keyword: "FITGAP",
  },
  {
    slug: "universal-fulfillment-model",
    title: "The Universal Fulfillment Model",
    group: "models",
    category: "Fulfillment",
    hook: "Promise, Deliver, Verify. Keep every promise on time so clients stay happy and refunds stay rare.",
    inside: MODEL_INSIDE,
    forWho: "Owners whose work piles up after the sale.",
    docId: "1pnMZqRwGZUmNNTQKl5uTslWRmvYw4qqs1CKQbII_I4o",
    keyword: "DELIVER",
  },
  {
    slug: "universal-retention-ascension-model",
    title: "The Universal Retention & Ascension Model",
    group: "models",
    category: "Retention & Ascension",
    hook: "Keep clients and grow with them. Ask for the next purchase, the review and the referral at the right time.",
    inside: MODEL_INSIDE,
    forWho: "Owners who win a client, finish the job and start over.",
    docId: "1HvgeqRqHoD4_znP_QQmloyPlsLqP1Lj7l4m7JF0F7OI",
    keyword: "RETAIN",
  },
  {
    slug: "universal-finance-cash-model",
    title: "The Universal Finance & Cash Model",
    group: "models",
    category: "Finance & Cash",
    hook: "Sales look fine, but cash is tight. Four numbers that keep your business safe.",
    inside: MODEL_INSIDE,
    forWho: "Owners who guess what a customer costs and which customers make money.",
    docId: "1W5rvVUBPm4vhLWgdnJi88eaSYCOmqGSsvUDHMj3JnyY",
    keyword: "CASH",
  },
  {
    slug: "universal-operations-os-model",
    title: "The Universal Operations & OS Model",
    group: "models",
    category: "Operations & OS",
    hook: "Everything feels urgent and every question comes to you. One model to find the constraint and free your time every week.",
    inside: MODEL_INSIDE,
    forWho: "Owners who work all day while the business feels stuck.",
    docId: "1LdzqxihbqV7YDCoUR535jzS00lely-thsEiU0NvKsvM",
    keyword: "CONSTRAINT",
  },
  {
    slug: "sell-by-messaging",
    title: "Sell By Messaging",
    group: "sales",
    category: "Sales",
    hook: "Turn every like, comment and message you already get into a real conversation, then a booked call.",
    inside: [
      "The loop you are building",
      "How it works on text, email, social media and direct messages",
      "Seven steps from first post to booked call",
      "How to hand each step to AI agents",
      "A copy-and-paste AI prompt",
    ],
    forWho: "Owners who are the whole sales team and miss messages while they work.",
    docId: "1m7OdMsDxSIqvX17ltqbDF3bFq134XG8Xh_jXp2e5pRE",
    keyword: "MESSAGE",
  },
  {
    slug: "questions-that-close",
    title: "Questions That Close",
    group: "sales",
    category: "Sales",
    hook: "The sale happens in the questions. Seven steps from \"How much?\" to a booked call.",
    inside: [
      "Three simple rules for every message",
      "Seven steps, from what they came for to asking for the call",
      "A quick fit check before you sell",
      "A copy-and-paste AI prompt that builds your question set",
    ],
    forWho: "Owners whose chats go quiet after the price, or drag on without a call.",
    docId: "1QRcjRSKKMwGAQJoogqzTbrQphIZqMXTDTIhHgNuOTQc",
    keyword: "QUESTIONS",
  },
  {
    slug: "objection-craft",
    title: "Objection CRAFT",
    group: "sales",
    category: "Sales",
    hook: "Objections are not rejection. Turn \"I need to think about it\" into a clear decision.",
    inside: [
      "A short survey about your business",
      "How to raise time, money and partner early",
      "CRAFT: work any objection at least three rounds",
      "A featured prompt that builds your plan",
      "Role-play and call prep",
    ],
    forWho: "Owners who hear \"maybe later\" and stop.",
    docId: "1M8m9iRJJBqovqAPd8_oJOnRRVL93L45Ov7LCq5CadOY",
    keyword: "OBJECTION",
  },
  {
    slug: "influence-levers",
    title: "Influence Levers",
    group: "growth",
    category: "Marketing",
    hook: "Seven honest influence levers that help new people trust you, decide and act.",
    inside: [
      "The loop you are building",
      "An SOP for all seven levers, step by step",
      "Hand it to a person, or let AI help",
      "A copy-and-paste AI prompt: the Influence Levers Builder",
    ],
    forWho: "Owners with happy customers whose new prospects go quiet.",
    docId: "1CWutx9wQlKr43duSYx4v-H5iOVmVNU5GLSZRLmH8YD4",
    keyword: "INFLUENCE",
  },
  {
    slug: "text-messaging",
    title: "Text Messaging",
    group: "growth",
    category: "Marketing",
    hook: "Reach more people each hour, safely. Open with one question instead of a pitch.",
    inside: [
      "The three carrier rules",
      "Health metrics to watch every hour",
      "A contacts-per-hour floor and a simple A/B opener test",
      "How to run it in the RazoRSharp CRM",
      "A copy-and-paste AI prompt",
    ],
    forWho: "Owners whose leads go cold before anyone reaches them.",
    docId: "13KrE2wy65m-oLn45OLNHE-bU2tFmVay7Laeo1QA8f1c",
    keyword: "TEXT",
  },
  {
    slug: "sales-swarm",
    title: "Keep Sales Moving When You're Busy",
    group: "growth",
    category: "Sales",
    hook: "Stop being the whole sales team. Give every lead a reply and a follow-up, even on your busiest days.",
    inside: [
      "Why a sales swarm, and what it is not",
      "How the TimeBACK System fits: Audit, Optimize, Measure, Refill",
      "Teach your AI your company, industry and customer",
      "Step-by-step prompts, starting with the interview builder",
    ],
    forWho: "Local service owner-operators who are tired of being the whole sales team.",
    docId: "1522hdHFzVu_p06hDrI7Lmf0UUBW1quprxuXswKzfo9w",
    keyword: "SALES",
  },
  {
    slug: "spirit-first",
    title: "Spirit First",
    group: "leader",
    category: "Faith",
    hook: "Four steps every morning to lead and build from peace instead of pressure: Identity, Proximity, Immersion, Faith.",
    inside: [
      "The four steps, one at a time",
      "A short reflection to end the day",
      "A featured prompt: the Spirit First Morning Builder",
    ],
    forWho: "Faith-driven owners who want to start the day grounded.",
    docId: "1HCcqPGylOlN5bD_qau3LgVP6gRucTROdId_H--mDwFc",
    keyword: "SPIRIT",
  },
  {
    slug: "distill",
    title: "DISTILL",
    group: "leader",
    category: "Systems",
    hook: "Turn what you learn into action. Seven steps to stop consuming and start producing.",
    inside: [
      "Seven steps from a lesson to a working system",
      "A copy-and-paste DISTILL AI prompt",
      "A checklist and template",
    ],
    forWho: "Owners who take in a lot of training and change very little.",
    docId: "1hocJAEJbP2qsIUYJC3phUUoi0LqyfgIwjPeiqLT3j2w",
    keyword: "DISTILL",
  },
];

export const playbookBySlug = (slug: string) => PLAYBOOKS.find((p) => p.slug === slug);

/** Server only. Public view link for a playbook's Google Doc. */
export const playbookUrl = (p: Playbook) => `https://docs.google.com/document/d/${p.docId}/edit?usp=sharing`;
