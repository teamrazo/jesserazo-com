// Checks every video page in content/videos before it ships.
// - required fields and shapes
// - copy rules: no em dashes, prices, guarantees, promised hours, hype words
// - naming rules: no internal system names; "Operator to Engineer" (D202), never "Architect"
// - every section id unique, every FAQ answered, a known offer id
// usage: node scripts/check-videos.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const KINDS = [["videos", true], ["articles", false]];
const OFFERS = new Set(["free-audit", "webclass", "coach", "timeback-audit", "deploy-lever", "company-os", "webassetfx", "partner"]);
const RULES = [
  [/—/, "em dash"],
  [/\$\s?\d/, "price"],
  [/\bguarantee(d|s)?\b/i, "guarantee"],
  [/\b\d+\+?\s*(hours?|hrs?)\s*(a|per|each)\s*week\b/i, "promised hours"],
  [/\b(CATO|CADE|DARE|DASE|OpenClaw)\b/, "internal name"],
  [/\barchitect(s|ing)?\b/i, "use Engineer, not Architect (D202)"],
  [/\b(crush it|game[- ]changer|skyrocket|unlock the secret|AI magic)\b/i, "hype"],
  [/[\u{1F300}-\u{1FAFF}☀-➿]/u, "emoji"],
];

const errors = [];
const slugs = new Set();
let total = 0;
for (const [kind, isVideo] of KINDS) {
const DIR = join(process.cwd(), "content", kind);
const files = readdirSync(DIR).filter((f) => f.endsWith(".json"));
total += files.length;
for (const f of files) {
  const where = `content/${kind}/${f}`;
  let v;
  try { v = JSON.parse(readFileSync(join(DIR, f), "utf8")); } catch (e) { errors.push(`${where}: invalid JSON (${e.message})`); continue; }
  const need = (cond, msg) => { if (!cond) errors.push(`${where}: ${msg}`); };
  need(v.slug && `${v.slug}.json` === f, "slug must match the file name");
  need(!slugs.has(v.slug), "duplicate slug"); slugs.add(v.slug);
  need(typeof v.title === "string" && v.title.length <= 90, "title missing or over 90 characters");
  need(typeof v.description === "string" && v.description.length >= 80 && v.description.length <= 170, `description should be 80 to 170 characters (is ${v.description?.length})`);
  need(/^\d{4}-\d{2}-\d{2}$/.test(v.published) && /^\d{4}-\d{2}-\d{2}$/.test(v.updated), "dates must be YYYY-MM-DD");
  if (isVideo) need(v.video && ["youtube", "loom"].includes(v.video.type) && v.video.id, "video needs a type and id");
  need(Array.isArray(v.intro) && v.intro.length >= 2, "intro needs 2+ paragraphs");
  need(Array.isArray(v.takeaways) && v.takeaways.length >= 3, "3+ takeaways");
  need(Array.isArray(v.sections) && v.sections.length >= 3, "3+ sections");
  need(v.sections?.some((s) => s.prompt), "at least one AI playbook prompt");
  need(new Set(v.sections?.map((s) => s.id)).size === v.sections?.length, "section ids must be unique");
  need(v.timeback && ["audit", "optimize", "measure", "refill"].every((k) => typeof v.timeback[k] === "string" && v.timeback[k].length > 20), "timeback needs audit, optimize, measure and refill");
  need(OFFERS.has(v.inlineOffer), "unknown inlineOffer");
  need(Array.isArray(v.faq) && v.faq.length >= 3 && v.faq.every((q) => q.q && q.a), "3+ FAQ entries with answers");
  need(v.sourceUrl === "" || /^https:\/\/www\.razorsharpnetworks\.com\//.test(v.sourceUrl || ""), "sourceUrl must be the old razorsharpnetworks.com post, or \"\" for new content");
  const text = JSON.stringify(v);
  for (const [re, name] of RULES) if (re.test(text)) errors.push(`${where}: copy rule broken (${name}): ${text.match(re)[0]}`);
}
}
if (errors.length) { console.log(errors.join("\n")); console.log(`\ncheck-videos: FAIL (${errors.length} problems in ${total} pages)`); process.exit(1); }
console.log(`check-videos: PASS (${total} pages: videos and articles)`);
