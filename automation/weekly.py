"""The weekly papers: candidates from the feeds, choice and summaries by the model, posts built here."""
import json
import re
from collections import Counter
from datetime import date, timedelta

import agent
import feeds
import repo

FIELDS = ("Photonics", "PQC", "FHE", "Cryptography", "Hardware Security")
TAG = re.compile(r"[a-z0-9][a-z0-9.-]*")
MAX_PICKS = 5
FRIDAY = 4


def last_run():
    """Date of the newest post."""
    return date.fromisoformat(max(p.name for p in repo.POSTS.glob("*.md"))[:10])


def is_due(today, latest):
    """True when the latest run is older than the latest Friday (today included)."""
    return latest < today - timedelta(days=(today.weekday() - FRIDAY) % 7)


def paper_key(link):
    """The paper behind a link, whatever its version or file form."""
    return re.sub(r"(v\d+)?(\.pdf)?/?$", "", link.strip().lower()).replace("/pdf/", "/abs/").split("://")[-1]


def front_matter(name):
    """The value of one front matter field in every post that has it."""
    pattern = re.compile(rf"^{name}: (.+)$", re.M)
    return [m[1] for p in repo.POSTS.glob("*.md") if (m := pattern.search(p.read_text(encoding="utf-8")))]


def tag_aliases():
    lines = (repo.DATA / "tag_aliases.yml").read_text(encoding="utf-8").splitlines()
    return dict(line.split(": ", 1) for line in lines if line and not line.startswith("#"))


def common_tags(at_least=3):
    """Merged tags carried by enough posts, for the model to choose from."""
    aliases = tag_aliases()
    used = (t.strip() for line in front_matter("tags") for t in line.strip("[]").split(","))
    counts = Counter(aliases.get(t, t) for t in used)
    return sorted(t for t, n in counts.items() if n >= at_least)


def slug(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower())[:80].strip("-")


def problem_with(result):
    """Why a model result cannot be published, or ''."""
    if not isinstance(result, dict) or result.get("field") not in FIELDS:
        return "no known field"
    tags = result.get("tags")
    if not isinstance(tags, list) or not 1 <= len(tags) <= 6 or not all(isinstance(t, str) and TAG.fullmatch(t) for t in tags):
        return f"bad tags {tags!r}"
    for key, least in (("description", 40), ("body", 200)):
        if not isinstance(result.get(key), str) or len(result[key].strip()) < least:
            return f"missing or short {key}"
    return ""


def post_text(paper, result, day, minute):
    """The post file: facts from the feed, words from the model."""
    def quoted(text):
        return json.dumps(" ".join(repo.plain_dashes(text).split()), ensure_ascii=False)

    front = [
        f"title: {quoted(paper.title)}",
        f"date: {day} 08:{minute:02}:00 +0200",
        f"categories: [{result['field']}]",
        f"tags: [{', '.join(result['tags'])}]",
        f"link: {paper.link}",
        f"byline: {quoted(paper.byline)}",
        f"description: {quoted(result['description'])}",
    ]
    if result.get("pick"):
        front.append(f"pick: {quoted(result['pick'])}")
    return "---\n" + "\n".join(front) + "\n---\n\n" + repo.plain_dashes(result["body"]).strip() + "\n"


def write_posts(papers, results_dir, day):
    """Turns result files into posts, leaving out bad ones; returns the new files."""
    by_id = {p.id: p for p in papers}
    written, picks = [], 0
    for file in sorted(results_dir.glob("*.json")):
        try:
            result = json.loads(file.read_text(encoding="utf-8"))
        except ValueError as e:
            print(f"left out {file.name}: {e}")
            continue
        problem = problem_with(result) if file.stem in by_id else "not a candidate"
        if problem:
            print(f"left out {file.name}: {problem}")
            continue
        if result.get("pick"):
            picks += 1
            if picks > MAX_PICKS:
                del result["pick"]
        paper = by_id[file.stem]
        post = repo.POSTS / f"{day}-{slug(paper.title)}.md"
        post.write_text(post_text(paper, result, day, (len(written) + 1) % 60), encoding="utf-8", newline="\n")
        written.append(post)
    return written


def job(today, push, since=None):
    since = since or last_run() - timedelta(days=1)
    posted = {paper_key(link) for link in front_matter("link")}
    papers = [p for p in feeds.new_papers(since, today) if paper_key(p.link) not in posted]
    print(f"{len(papers)} new papers since {since}")

    work = repo.fresh_work_dir("weekly")
    (work / "abstracts").mkdir()
    (work / "papers").mkdir()
    (work / "candidates.txt").write_text("".join(f"{p.id} | {p.title}\n" for p in papers), encoding="utf-8")
    for p in papers:
        (work / "abstracts" / f"{p.id}.txt").write_text(f"{p.title}\n{p.byline}\n\n{p.abstract}\n", encoding="utf-8")

    prompt = (repo.PROMPTS / "weekly.md").read_text(encoding="utf-8").replace("${TAGS}", ", ".join(common_tags()))
    finished = agent.ask(prompt, work, "papers/**")
    posts = write_posts(papers, work / "papers", today)
    if not posts:
        raise RuntimeError("the run produced no papers")
    print(f"{len(posts)} posts" + ("" if finished else ", from a run that was cut short"))
    repo.publish(posts, f"Research Tracker papers, {today}", push)
