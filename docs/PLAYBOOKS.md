# TimeBACK Playbooks on jesserazo.com

Process (Jesse, Dec 29, 2026): create and approve a playbook, then deploy it on the sites as a lead magnet.
Each playbook page shows a preview and offers the complete playbook.

## How a visitor gets a playbook
- `/playbooks` lists every approved playbook. `/playbooks/<slug>` shows a preview ("Start here" plus the next section).
- Full access: first name plus a phone **or** an email. The form posts to `/api/forms` with `form: "playbook"`.
  - The lead is saved to HighLevel (existing tag `notify:new-lead`, source "jesserazo.com AI Playbook") with a note naming the playbook, plus Slack and the owner alert.
  - With an email, the playbook link is emailed. The link is returned to the page only after the lead is saved.
  - Phone only: the link opens on the page. No text is sent. SMS consent is recorded only if the box is ticked.
- Or DM the playbook's keyword on Instagram. A keyword is shown only when RSN - Keyword Map (Master) marks it LIVE.
- The Google Doc link is never rendered into a page or bundle. Preview links to other playbooks point at their `/playbooks/<slug>` pages.

## Add a newly approved playbook
1. The playbook is approved and moved to CLIENT SHARE in Drive, shared as "anyone with the link can view".
2. Add an entry to `content/playbooks.ts`: slug, title, group, category, hook, inside, forWho, docId, and `keyword` only if the Keyword Map row is LIVE.
3. Export the Doc as text (Drive "read as text", or File > Download > Markdown) and build its preview:
   `python3 scripts/playbook-preview.py <slug> <export.md>`
   This updates `content/playbook-previews.json`. Prompts (START ... END) never go into a preview.
4. `npx next build`, then open a PR. The sitemap and llms.txt pick the new page up automatically.

## Current set (14: Jesse's list on Dec 29, 2026, plus DISTILL)
Universal Marketing, Sales, Fulfillment, Retention & Ascension, Finance & Cash, and Operations & OS Models;
Objection CRAFT; Spirit First; Sell By Messaging; Questions That Close; Influence Levers; Text Messaging; Sales Swarm v2; DISTILL.
