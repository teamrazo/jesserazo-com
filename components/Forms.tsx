"use client";
import { SMS_CONSENT } from "@/lib/site";

import { useEffect, useState, type FormEvent } from "react";
import { readAttribution } from "./ClientBits";
import { track } from "@/lib/track";

type Status = "idle" | "sending" | "done" | "error";

// Forms post to this site's own endpoint (app/api/forms), which saves to HighLevel
// with the RSN smart-form standard and falls back to Slack.
const FORMS_ENDPOINT = "/api/forms";

type Touch = { url?: string; referrer?: string; utm?: Record<string, string>; at?: string } | null;

// Convert this site's stored touches to the RSN attribution shape.
function rsnTouch(t: Touch) {
  if (!t) return null;
  const utm = t.utm || {};
  let refHost = "";
  try {
    refHost = t.referrer ? new URL(t.referrer).hostname : "";
  } catch {
    /* ignore */
  }
  return {
    source: utm.utm_source || refHost || "direct",
    medium: utm.utm_medium || (refHost ? "referral" : "none"),
    campaign: utm.utm_campaign || "",
    landing_page: t.url || "",
    referrer: t.referrer || "",
    at: t.at || new Date().toISOString(),
  };
}

async function post(form: "apply" | "freedom" | "playbook", el: HTMLFormElement, extra: Record<string, string> = {}) {
  const data = { ...Object.fromEntries(new FormData(el).entries()), ...extra };
  const a = readAttribution();
  const res = await fetch(FORMS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...data,
      form,
      pageUrl: window.location.href,
      attribution: { site: "jesserazo.com", first: rsnTouch(a.first), last: rsnTouch(a.last) },
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
  return json as { ok: boolean; url?: string };
}

const field =
  "w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-muted/70 focus:border-purple focus:outline-none";
const label = "mb-1.5 block text-sm font-medium text-charcoal";

export function ApplicationForm({ calendarUrl }: { calendarUrl?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);

  function onFocus() {
    if (started) return;
    setStarted(true);
    track("application_start");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const revenue = String(new FormData(e.currentTarget).get("revenue") || "");
    try {
      await post("apply", e.currentTarget);
      setStatus("done");
      track("application_submit", { revenue });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
      track("application_error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-purple/20 bg-white p-8">
        <h3 className="text-2xl">Application received.</h3>
        {calendarUrl ? (
          <>
            <p className="mt-3 text-muted">Pick a time below. We will use the call to see if this is the right fit.</p>
            <iframe src={calendarUrl} title="Book your call" className="mt-6 h-[720px] w-full rounded-xl border-0" />
          </>
        ) : (
          <p className="mt-3 text-muted">Thank you. Our team will review it and reach out within one business day.</p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onFocusCapture={onFocus} className="grid gap-5 rounded-2xl border border-charcoal/10 bg-white p-6 md:grid-cols-2 md:p-8">
      <div>
        <label className={label} htmlFor="firstName">First name</label>
        <input id="firstName" name="firstName" required autoComplete="given-name" className={field} />
      </div>
      <div>
        <label className={label} htmlFor="lastName">Last name</label>
        <input id="lastName" name="lastName" required autoComplete="family-name" className={field} />
      </div>
      <div>
        <label className={label} htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={field} />
      </div>
      <div>
        <label className={label} htmlFor="phone">Phone</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted md:col-span-2">
        <input type="checkbox" name="smsConsent" value="yes" className="mt-1 h-4 w-4 shrink-0 accent-purple" />
        <span>{SMS_CONSENT}</span>
      </label>
      <div>
        <label className={label} htmlFor="company">Business name</label>
        <input id="company" name="company" autoComplete="organization" className={field} />
      </div>
      <div>
        <label className={label} htmlFor="revenue">Annual revenue</label>
        <select id="revenue" name="revenue" required className={field} defaultValue="">
          <option value="" disabled>Select one</option>
          <option>Under $250K</option>
          <option>$250K to $1M</option>
          <option>$1M to $5M</option>
          <option>$5M+</option>
        </select>
      </div>
      <div className="md:col-span-2">
        <label className={label} htmlFor="bottleneck">Where does your business depend on you most right now?</label>
        <textarea id="bottleneck" name="bottleneck" required rows={3} className={field} />
      </div>
      <div className="md:col-span-2">
        <label className={label} htmlFor="freedom">What would more time and margin give back to your faith and family?</label>
        <textarea id="freedom" name="freedom" rows={3} className={field} />
      </div>
      {/* Honeypot */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="flex flex-col gap-3 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <p className="text-xs text-muted">We respect your inbox and never sell your information.</p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-purple px-7 py-3 text-sm font-semibold text-white hover:bg-purple-deep disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Submit application"}
        </button>
      </div>
      {status === "error" && <p className="text-sm text-red-700 md:col-span-2" role="alert">{error}</p>}
    </form>
  );
}

// Same list as the gitlever.ai "FREEDOM Project" pop-up.
export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      await post("freedom", e.currentTarget);
      setStatus("done");
      track("freedom_signup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className={dark ? "text-white" : "text-charcoal"}>
        <p className="font-semibold">You&apos;re on the list.</p>
        <p className={`text-sm ${dark ? "text-white/60" : "text-muted"}`}>We&apos;ll keep you in the loop as the FREEDOM Project evolves.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:flex-wrap">
      <label htmlFor="nl-first" className="sr-only">First name</label>
      <input id="nl-first" name="firstName" required placeholder="First name" autoComplete="given-name" className={`${field} sm:w-36`} />
      <label htmlFor="nl-email" className="sr-only">Email</label>
      <input id="nl-email" name="email" type="email" required placeholder="you@company.com" autoComplete="email" className={`${field} sm:flex-1`} />
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        type="submit"
        disabled={status === "sending"}
        className="shrink-0 rounded-full bg-purple px-6 py-3 text-sm font-semibold text-white hover:bg-purple-deep disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Keep me posted"}
      </button>
      {status === "error" && <p className="w-full text-sm text-red-400" role="alert">{error}</p>}
    </form>
  );
}

// AI Playbook lead magnet. First name plus a phone or an email. The playbook
// link comes back from the server only after the lead is saved. Contact details
// are remembered on this device so the next playbook is one click.
const PB_KEY = "jr_playbook_contact";
type PbContact = { firstName: string; email: string; phone: string };

export function PlaybookForm({ slug, title, keyword }: { slug: string; title: string; keyword?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const [emailed, setEmailed] = useState(false);
  const [hasPhone, setHasPhone] = useState(false);
  const [saved, setSaved] = useState<PbContact | null>(null);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(PB_KEY) || "null");
      if (v && v.firstName && (v.email || v.phone)) {
        setSaved({ firstName: v.firstName, email: v.email || "", phone: v.phone || "" });
        setHasPhone(!!v.phone);
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const fd = new FormData(el);
    const contact: PbContact = {
      firstName: String(fd.get("firstName") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
    };
    if (!contact.email && !contact.phone) {
      setError("Enter a phone or an email.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const out = await post("playbook", el, { playbook: slug });
      if (!out.url) throw new Error("We could not open the playbook. Please try again.");
      try {
        localStorage.setItem(PB_KEY, JSON.stringify(contact));
      } catch {
        /* storage unavailable */
      }
      setEmailed(!!contact.email);
      setUrl(out.url);
      setStatus("done");
      track("playbook_unlock", { playbook: slug });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setStatus("error");
    }
  }

  if (status === "done" && url) {
    return (
      <div className="rounded-2xl border border-purple/20 bg-white p-6 md:p-8" role="status">
        <h3 className="text-2xl">Your playbook is ready.</h3>
        <p className="mt-3 text-muted">{emailed ? "We also emailed you the link, so it is there when you need it." : "Bookmark it so it is there when you need it."}</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("playbook_open", { playbook: slug })}
          className="btn-sig mt-6 inline-flex items-center justify-center rounded-full bg-purple px-7 py-3 text-sm font-semibold text-white"
        >
          Open {title}
        </a>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-charcoal/10 bg-white p-6 md:p-8">
        <div>
          <label htmlFor="pb-first" className={label}>First name</label>
          <input id="pb-first" name="firstName" required autoComplete="given-name" defaultValue={saved?.firstName} key={`f-${saved?.firstName || ""}`} className={field} />
        </div>
        <div>
          <label htmlFor="pb-email" className={label}>Email</label>
          <input id="pb-email" name="email" type="email" autoComplete="email" defaultValue={saved?.email} key={`e-${saved?.email || ""}`} className={field} />
        </div>
        <p className="-my-1 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">or</p>
        <div>
          <label htmlFor="pb-phone" className={label}>Mobile phone</label>
          <input
            id="pb-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            defaultValue={saved?.phone}
            key={`p-${saved?.phone || ""}`}
            onChange={(ev) => setHasPhone(!!ev.target.value.trim())}
            className={field}
          />
        </div>
        {hasPhone && (
          <label className="flex gap-3 text-xs leading-relaxed text-muted">
            <input type="checkbox" name="smsConsent" value="yes" className="mt-0.5 h-4 w-4 shrink-0 accent-purple" />
            <span>{SMS_CONSENT}</span>
          </label>
        )}
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-purple px-7 py-3 text-sm font-semibold text-white hover:bg-purple-deep disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Send me the playbook"}
        </button>
        <p className="text-xs text-muted">Free. Your first name and a phone or an email. We never sell your information.</p>
        {status === "error" && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </form>
      {keyword && (
        <p className="rounded-2xl border border-charcoal/10 bg-sand px-6 py-4 text-sm text-charcoal">
          On Instagram? DM <strong className="font-semibold text-purple">{keyword}</strong> to{" "}
          <a href="https://www.instagram.com/getyour_timeback/" target="_blank" rel="noopener noreferrer" className="underline">@getyour_timeback</a> and we will send it to you.
        </p>
      )}
    </div>
  );
}
