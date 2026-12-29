"""Build the public preview for an approved AI Playbook.

Usage: python3 scripts/playbook-preview.py <slug> <doc-export.md> [more slug/file pairs...]
The .md file is the Google Doc's text (Drive "read as text" / File > Download > Markdown).
Writes content/playbook-previews.json: { slug: { html, words } }.

The preview is the playbook's "Start here" section plus the section after it,
capped near 320 words. The rest stays behind the form. Prompts (START ... END)
are never included in a preview.
"""
import json, re, sys, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "content" / "playbook-previews.json"

def doc_map():
    """docId -> /playbooks/<slug>, read from content/playbooks.ts, so previews never
    link straight to another playbook's Google Doc (that would skip the form)."""
    src = (ROOT / "content" / "playbooks.ts").read_text()
    pairs = re.findall(r'slug: "([^"]+)",.*?docId: "([^"]+)"', src, re.S)
    return {d: f"/playbooks/{sl}" for sl, d in pairs}

DOCS = None
CAP = 320

def clean(md: str) -> str:
    md = md.replace("\r", "")
    md = re.sub(r"\\+([*\-_.#\[\]()!>|`~])", r"\1", md)       # Google's markdown escapes
    md = re.sub(r"^You commented [A-Z]+, so here it is\.\s*$", "", md, flags=re.M)  # social-only opener
    md = re.sub(r"^\|\s*\|\s*$\n^\|\s*:?-+:?\s*\|\s*$\n", "", md, flags=re.M)  # empty table header
    md = re.sub(r"^\s+$", "", md, flags=re.M)
    md = re.sub(r"\n{3,}", "\n\n", md)
    return md

def inline(t: str) -> str:
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<!\*)\*(?!\s)(.+?)(?<!\s)\*(?!\*)", r"<em>\1</em>", t)
    def link(m):
        label, url = m.group(1), m.group(2)
        d = re.search(r"docs\.google\.com/document/d/([\w-]+)", url)
        if d:
            local = (DOCS or {}).get(d.group(1))
            return f'<a href="{local}">{label}</a>' if local else label
        return f'<a href="{url}" rel="noopener noreferrer" target="_blank">{label}</a>'
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", link, t)
    return t

def preview(md: str):
    md = clean(md)
    lines = md.split("\n")
    # start at "Start here"
    try:
        i = next(k for k, l in enumerate(lines) if re.match(r"^#{1,3}\s+Start here", l, re.I))
    except StopIteration:
        i = next((k for k, l in enumerate(lines) if l.startswith("## ")), 0)
    heads = 0
    out, words, para, ul, ol = [], 0, [], [], []

    def flush():
        nonlocal para, ul, ol, words
        if para:
            text = " ".join(para).strip()
            if text and text != "-----":
                out.append(f"<p>{inline(text)}</p>"); words += len(text.split())
            para = []
        if ul:
            out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in ul) + "</ul>"); words += sum(len(x.split()) for x in ul)
            ul = []
        if ol:
            out.append("<ol>" + "".join(f"<li>{inline(x)}</li>" for x in ol) + "</ol>"); words += sum(len(x.split()) for x in ol)
            ol = []

    for l in lines[i:]:
        s = l.strip()
        h = re.match(r"^(#{1,3})\s+(.*)", s)
        if h:
            flush()
            heads += 1
            if heads > 3 or words >= CAP:
                break
            if heads > 1:
                if out and out[-1].startswith("<h3>"):
                    out.pop()  # keep the more specific of two back-to-back headings
                out.append(f"<h3>{inline(h.group(2))}</h3>")
            continue
        if s.upper() == "START":          # never leak a prompt
            break
        if s.startswith("|"):
            cell = re.sub(r"^\|\s*|\s*\|$", "", s).strip()
            if cell and not re.fullmatch(r":?-+:?", cell):
                para.append(cell)
            continue
        if re.match(r"^\d+\.\s+", s):
            if para or ul: flush()
            ol.append(re.sub(r"^\d+\.\s+", "", s)); continue
        if ol and not re.match(r"^\d+\.\s+", s): flush()
        if re.match(r"^[-*]\s+", s):
            if para: flush()
            ul.append(re.sub(r"^[-*]\s+", "", s)); continue
        if not s:
            flush()
            if words >= CAP: break
            continue
        if ul: flush()
        para.append(s)
    flush()
    while out and out[-1].startswith("<h3>"):
        out.pop()
    return {"html": "\n".join(out), "words": words}

def main(args):
    global DOCS
    DOCS = doc_map()
    data = json.loads(OUT.read_text()) if OUT.exists() else {}
    for slug, f in zip(args[::2], args[1::2]):
        data[slug] = preview(Path(f).read_text())
        print(f"{slug}: {data[slug]['words']} words")
    OUT.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")

if __name__ == "__main__":
    if len(sys.argv) < 3 or len(sys.argv) % 2 == 0:
        sys.exit(__doc__)
    main(sys.argv[1:])
