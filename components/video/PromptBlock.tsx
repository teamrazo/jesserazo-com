"use client";

// An AI playbook prompt: a quote-style box with a Copy button.
import { useState } from "react";
import { track } from "@/lib/track";

export default function PromptBlock({ label, text, id }: { label: string; text: string; id: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      track("prompt_copy", { prompt: id });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  }
  return (
    <figure className="my-8 rounded-2xl border border-purple/25 bg-sand p-6">
      <figcaption className="mb-3 flex items-center justify-between gap-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-purple">AI playbook: {label}</span>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold text-charcoal hover:border-purple hover:text-purple"
          aria-label={`Copy prompt: ${label}`}
        >
          {copied ? "Copied" : "Copy prompt"}
        </button>
      </figcaption>
      <blockquote className="whitespace-pre-line border-l-4 border-purple pl-4 text-[15px] leading-relaxed text-ink">{text}</blockquote>
      <p className="mt-3 text-xs text-muted">Paste it into ChatGPT, Claude or Gemini. It works best when your Company OS is loaded in the same project.</p>
    </figure>
  );
}
