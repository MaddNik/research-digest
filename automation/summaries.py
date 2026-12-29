"""One deep summary for a `summary-request` issue: the paper's text and figures in, a published page out."""
import html
import json
import re
from urllib.error import HTTPError

import agent
import feeds
import repo
import stories
import weekly

MANIFEST = repo.DATA / "summaries.yml"
MIN_FIGURE = 200
"""Shorter side, in pixels, under which an embedded image is a logo or a rule."""
SOURCE = re.compile(r"https://(?:arxiv\.org/(?:abs|pdf)/\d{4}\.\d{4,5}|eprint\.iacr\.org/\d{4}/\d+)")


class BadRequest(Exception):
    """The request cannot be answered as written; the message is shown on the issue."""


def request_of(body):
    """Source link, level and category of the issue form."""
    def field(name):
        m = re.search(rf"### {name}\s+(.+)", body)
        return m[1].strip() if m else ""

    source = SOURCE.search(body)
    if not source:
        raise BadRequest("The source must be an arXiv or IACR ePrint link.")
    level, category = field("Summary level"), field("Category")
    return (
        source[0].replace("/pdf/", "/abs/"),
        level if level in ("deep", "full", "page") else "deep",
        category if category in weekly.FIELDS else "Other",
    )


def existing(link):
    """Slug of the summary already published for this paper, or ''."""
    for block in MANIFEST.read_text(encoding="utf-8").split("- slug: ")[1:]:
        source = re.search(r'^  source_url: "(.*)"', block, re.M)
        if source and weekly.paper_key(source[1]) == weekly.paper_key(link):
            return re.match(r'"(.*)"', block)[1]
    return ""


def download_pdf(link):
    """The paper's PDF. A site that refuses scripts, as ePrint may, is not worked around."""
    try:
        return feeds.download(link.replace("/abs/", "/pdf/") if "arxiv.org" in link else link + ".pdf")
    except HTTPError as e:
        raise BadRequest(f"The site does not let a script download this PDF (HTTP {e.code}). An arXiv version of the paper would work.") from e


def extract(pdf, work):
    """Writes source.txt with page marks, and the embedded figures as figures/p<page>-<n>.<ext>."""
    import pymupdf  # only this job needs it

    pages = []
    (work / "figures").mkdir()
    with pymupdf.open(pdf) as doc:
        for number, page in enumerate(doc, 1):
            pages.append(f"=== page {number} ===\n{page.get_text()}")
            for i, image in enumerate(page.get_images(full=True), 1):
                data = doc.extract_image(image[0])
                if data and min(data["width"], data["height"]) >= MIN_FIGURE:
                    (work / "figures" / f"p{number}-{i}.{data['ext']}").write_bytes(data["image"])
    text = "\n".join(pages)
    if len(text) < 2000:
        raise BadRequest("The PDF has no readable text.")
    (work / "source.txt").write_text(text, encoding="utf-8")


def page_html(content, link):
    """The page web/scripts/data/summaries.ts reads: `.doc` with a title, a meta line and a section per heading."""
    def section(s):
        figures = "".join(f'<figure><img src="assets/{f}" alt=""></figure>' for f in s.get("figures", []))
        return f"<section><h2>{html.escape(s['heading'])}</h2>{s['body_html']}{figures}</section>"

    title = html.escape(content["title"])
    return "\n".join([
        "<!DOCTYPE html>",
        f'<html lang="en"><head><meta charset="utf-8"><title>{title}</title></head>',
        '<body><main class="doc">',
        f'<header><h1>{title}</h1><p class="meta">{html.escape(content["publisher"])} &middot; <a href="{link}">full text</a></p></header>',
        *map(section, content["sections"]),
        "</main></body></html>",
        "",
    ])


def manifest_entry(slug, content, link, category, today):
    values = {
        "slug": slug, "title": content["title"], "url": f"/summaries/{slug}/", "date": str(today), "category": category,
        "publisher": content["publisher"], "meta_line": content["publisher"], "source_url": link, "tags": content["tags"],
    }
    return "- " + "\n  ".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in values.items()) + "\n"


def save(content, figures, link, category, today):
    """Writes summaries/<slug>/ and puts its entry first in the manifest; returns the slug."""
    slug = f"{weekly.slug(content['title'])}-{today}"
    used = [f for s in content["sections"] for f in s.get("figures", [])]
    unknown = [f for f in used if not re.fullmatch(r"[\w.-]+", f) or not (figures / f).is_file()]
    if unknown:
        raise RuntimeError(f"the summary names figures that do not exist: {unknown}")
    assets = repo.SUMMARIES / slug / "assets"
    assets.mkdir(parents=True)
    for f in used:
        (assets / f).write_bytes((figures / f).read_bytes())
    page = repo.plain_dashes(page_html(content, link))
    (assets.parent / "index.html").write_text(page, encoding="utf-8", newline="\n")
    head, rest = MANIFEST.read_text(encoding="utf-8").split("- slug: ", 1)
    entry = repo.plain_dashes(manifest_entry(slug, content, link, category, today))
    MANIFEST.write_text(f"{head}{entry}- slug: {rest}", encoding="utf-8", newline="\n")
    return slug


def summarise(link, level, category, today, push):
    """Writes and publishes the summary of the paper at `link`; returns its slug."""
    work = repo.fresh_work_dir("summary")
    pdf = work / "source.pdf"
    pdf.write_bytes(download_pdf(link))
    extract(pdf, work)
    prompt = (repo.PROMPTS / "summary.md").read_text(encoding="utf-8")
    finished = agent.ask(prompt.replace("${LEVEL}", level).replace("${LINK}", link), work, "content.json")
    result = work / "content.json"
    if not finished or not result.exists():
        raise RuntimeError("the run did not finish the summary")
    slug = save(json.loads(result.read_text(encoding="utf-8")), work / "figures", link, category, today)
    # Without a story the page shows the full text alone, so its failure does not hold the summary back.
    try:
        stories.write(slug)
    except Exception as e:
        print(f"no story for {slug}: {e}")
    repo.publish([repo.SUMMARIES / slug, MANIFEST], f"Publish summary, {slug}", push)
    return slug


def job(issue, today, push):
    """Answers issue number `issue` and closes it."""
    body = json.loads(repo.run("gh", "issue", "view", str(issue), "--json", "body"))["body"]
    try:
        link, level, category = request_of(body)
        slug = existing(link) or summarise(link, level, category, today, push)
        answer = f"https://maddnik.github.io/research-digest/summaries/{slug}/ (a new summary is online after the next build)"
    except BadRequest as e:
        answer = f"{e} Open a new request to try again."
    if push:
        repo.run("gh", "issue", "close", str(issue), "--comment", answer)
    else:
        print(answer)
