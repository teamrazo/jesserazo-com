import { SMS_CONSENT } from "@/lib/site";
import { NextResponse, after } from "next/server";
import { guardedJson } from "@/lib/guard";
import { leadGate } from "@/lib/lead-guard";
import { playbookBySlug, playbookUrl } from "@/content/playbooks";
import { addNote, alertOwner, attributionNote, ghlConfig, leadText, parseAttribution, postSlack, sendEmail, slackConfigured, upsertSafely } from "@/lib/rsn-forms";

// POST /api/forms   body.form = "freedom" | "apply" | "playbook"
//   freedom: FREEDOM Project signup. Same list, tags and confirmation email as the gitlever.ai pop-up.
//   apply:   Work with Jesse application. Answers saved as a contact note and posted to Slack.
//   playbook: AI Playbook lead magnet. Saves the lead, emails the playbook link and returns it
//             only after HighLevel or Slack stored the lead.
// Every submission also texts and emails Jesse and adds a follow-up task in HighLevel (see alertOwner).
// The visitor sees success only when HighLevel or Slack stored the lead.

const SITE = "jesserazo.com";
// Existing tags only. Site-specific source/report tags need Jesse's OK first.
const FREEDOM_TAGS = ["action - email - subscribe", "action - lever ai project update - subscribed", "notify:new-lead"];
const APPLY_TAGS = ["notify:new-lead"];
const PLAYBOOK_TAGS = ["notify:new-lead"];

const str = (v: unknown, n: number) => String(v == null ? "" : v).trim().slice(0, n);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/forms: setup check. Reports only whether each connection is configured, never values.
export async function GET() {
  return NextResponse.json(
    { highlevel: Boolean(ghlConfig()), slack: slackConfigured() },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}

export async function POST(req: Request) {
  const parsed = await guardedJson(req);
  if (parsed instanceof NextResponse) return parsed;
  const body = parsed;

  if (str(body.company_website, 200)) return NextResponse.json({ ok: true }); // honeypot
  // Bot screen (Dec 30, 2026): BotID plus throwaway email, fake phone and filler-text checks.
  const blocked = await leadGate(body, { form: str(body.form, 20) || "form" });
  if (blocked) return blocked;

  const form = body.form === "apply" ? "apply" : body.form === "playbook" ? "playbook" : "freedom";
  const playbook = form === "playbook" ? playbookBySlug(str(body.playbook, 80)) : undefined;
  if (form === "playbook" && !playbook) return NextResponse.json({ ok: false, error: "Please pick a playbook." }, { status: 400 });
  const email = str(body.email, 250).toLowerCase();
  const pageUrl = str(body.pageUrl, 500) || "https://www.jesserazo.com/";
  const phoneDigits = str(body.phone, 40).replace(/[^\d+]/g, "");
  if (form === "playbook") {
    // Playbooks: first name plus a phone or an email.
    if (!str(body.firstName, 200) || (!email && !phoneDigits)) return NextResponse.json({ ok: false, error: "Enter your first name and a phone or email." }, { status: 400 });
    if (email && !EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
    if (!email && phoneDigits.replace(/\D/g, "").length < 10) return NextResponse.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
  } else {
    if (!str(body.firstName, 200) || !email) return NextResponse.json({ ok: false, error: "First name and email are required." }, { status: 400 });
    if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
  }
  if (form === "apply" && (!str(body.lastName, 100) || !str(body.bottleneck, 2000))) {
    return NextResponse.json({ ok: false, error: "Please complete the required fields." }, { status: 400 });
  }

  const parts = str(body.firstName, 200).split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "Anonymous";
  const lastName = str(body.lastName, 100) || parts.slice(1).join(" ");
  const phone = str(body.phone, 40);
  const company = str(body.company, 200);
  const formLabel = form === "apply" ? "work with jesse application" : form === "playbook" ? "ai playbook request" : "freedom project signup";
  const attribution = parseAttribution(body.attribution, formLabel, SITE, pageUrl);

  const answers: [string, string][] =
    form === "apply"
      ? [
          ["Business", company],
          ["Annual revenue", str(body.revenue, 50)],
          ["Where the business depends on them most", str(body.bottleneck, 2000)],
          ["What more time and margin would give back", str(body.freedom, 2000)],
          ["Text messages", phone ? (body.smsConsent === "yes" ? `Consent given at ${new Date().toISOString()}: ${SMS_CONSENT}` : "No consent: call or email only") : ""],
        ]
      : form === "playbook" && playbook
        ? [
            ["AI Playbook", playbook.title],
            ["Playbook link", playbookUrl(playbook)],
            ["Text messages", phone ? (body.smsConsent === "yes" ? `Consent given at ${new Date().toISOString()}: ${SMS_CONSENT}` : "No consent: call or email only") : ""],
          ]
        : [];
  const title =
    form === "apply"
      ? "Work with Jesse application (jesserazo.com)"
      : form === "playbook" && playbook
        ? `AI Playbook request: ${playbook.title} (jesserazo.com)`
        : "FREEDOM Project signup (jesserazo.com)";

  const cfg = ghlConfig();
  let contactId: string | null = null;
  let existed = false;
  if (cfg) {
    try {
      const payload: Record<string, unknown> & { email?: string } = {
        firstName,
        lastName,
        ...(email ? { email } : {}),
        source: form === "apply" ? "jesserazo.com Work with Jesse" : form === "playbook" ? "jesserazo.com AI Playbook" : "jesserazo.com FREEDOM Project",
      };
      if (phone) payload.phone = phone;
      if (company) payload.companyName = company;
      ({ contactId, existed } = await upsertSafely(cfg, payload, form === "apply" ? APPLY_TAGS : form === "playbook" ? PLAYBOOK_TAGS : FREEDOM_TAGS, attribution));
    } catch {
      console.warn(JSON.stringify({ event: "ghl_upsert_error", form }));
    }
    if (contactId) {
      const lines = answers.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
      await addNote(cfg, contactId, [title, ...lines, `Page: ${pageUrl}`, "", attributionNote(attribution, !existed)].join("\n"));
      if (form === "freedom") {
        const safe = firstName.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
        await sendEmail(cfg, contactId, {
          subject: "You're on the list for the FREEDOM Project",
          html: `<p>Hi ${safe},</p><p>You're on the list. We'll keep you in the loop as the FREEDOM Project develops.</p><p>Jesse and the RazoRSharp team</p>`,
          emailFrom: "jrazo@razorsharpnetworks.com",
          emailFromName: "Jesse Razo · FREEDOM Project",
        }).catch(() => undefined);
      }
      if (form === "playbook" && playbook && email) {
        const safe = firstName.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
        const url = playbookUrl(playbook);
        const more = "https://www.jesserazo.com/playbooks";
        await sendEmail(cfg, contactId, {
          subject: `Your AI Playbook: ${playbook.title}`,
          html: `<p>Hi ${safe},</p><p>Here is your AI Playbook: <a href="${url}">${playbook.title}</a>.</p><p>Each playbook is an SOP you can hand to a person and a prompt your AI can run. Start with one, one fix a week.</p><p>More playbooks are free at <a href="${more}">jesserazo.com/playbooks</a>.</p><p>Jesse Razo<br>TimeBACK System Powered by LEVER AI</p>`,
          emailFrom: "jrazo@razorsharpnetworks.com",
          emailFromName: "Jesse Razo",
        }).catch(() => undefined);
      }
    }
  } else {
    console.warn(JSON.stringify({ event: "ghl_env_missing", form }));
  }

  const rows: [string, string | null][] = [
    ["Name", `${firstName} ${lastName}`.trim()],
    ["Email", email],
    ["Phone", phone],
    ...answers,
    ["Source", `${attribution.last.source} / ${attribution.last.medium}${attribution.last.campaign ? " / " + attribution.last.campaign : ""}`],
    ["Page", pageUrl],
  ];
  const slackOk = await postSlack(leadText(title + (contactId ? "" : " (not saved in GHL)"), [...rows, ["GHL contact", contactId]]));

  // Text, email and a follow-up task for Jesse, after the visitor gets their answer.
  after(() =>
    alertOwner(cfg, {
      title,
      name: `${firstName} ${lastName}`.trim(),
      rows,
      contactId,
      dueHours: form === "apply" ? 1 : 24,
    }),
  );

  if (!contactId && !slackOk) {
    console.error(JSON.stringify({ event: "lead_not_saved", form }));
    return NextResponse.json({ ok: false, error: "We could not save that. Please try again, or email jrazo@razorsharpnetworks.com." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, saved: contactId ? "ghl" : "slack", ...(playbook ? { url: playbookUrl(playbook) } : {}) });
}
