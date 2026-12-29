"""
The briefing and chapters of a deep summary (summaries/<slug>/story.json), written from its stored text.

A writer, then a second reader who has not seen the first at work. Every rule lives in web/scripts/data/story.ts and is
asked for with `npm run story`; its complaints go back to the model.
"""
import re
import shutil
import subprocess

import agent
import repo

ROUNDS = 3
"""Runs a step may take: one, and two more with the checker's complaints."""


def story_file(slug):
    return repo.SUMMARIES / slug / "story.json"


def missing():
    """Slugs of the summaries without a story."""
    return sorted(p.name for p in repo.SUMMARIES.iterdir() if (p / "index.html").is_file() and not story_file(p.name).is_file())


def faults(slug, file):
    """The checker's complaints about a story file, one a line; '' when it passes."""
    done = subprocess.run([shutil.which("npm"), "run", "-s", "story", "--", "check", slug, str(file)], cwd=repo.ROOT / "web",
                          capture_output=True, text=True, encoding="utf-8")
    if done.returncode and not done.stdout.strip():
        raise RuntimeError(f"the story check did not run:\n{done.stderr[-2000:]}")
    return done.stdout.strip()


def step(prompt, slug, work):
    """Runs one prompt until story.json passes; False when it still fails after ROUNDS runs."""
    result, ask = work / "story.json", prompt
    for _ in range(ROUNDS):
        finished = agent.ask(ask, work, "story.json", minutes=20)
        found = faults(slug, result) if result.is_file() else "story.json was not written"
        if not found:
            return True
        if not finished:
            raise RuntimeError(f"the run for {slug} did not finish")
        print(f"{slug}: refused\n{found}")
        ask = f"{prompt}\n\n## Your last story.json was refused\n\nFix these points in `story.json`, keep the rest:\n\n{found}\n"
    return False


def write(slug):
    """Writes the story of one summary; True when it is in place, False when no version passed."""
    work = repo.fresh_work_dir(f"story-{slug}")
    source = repo.run("npm", "run", "-s", "story", "--", "source", slug, cwd=repo.ROOT / "web")
    (work / "source.md").write_text(source, encoding="utf-8")
    (work / "figures").mkdir()
    for name in set(re.findall(r"^\[figure ([\w.-]+\.\w+)\]", source, re.M)):
        shutil.copy(repo.SUMMARIES / slug / "assets" / name, work / "figures" / name)
    for name in ("story", "story-review"):
        if not step((repo.PROMPTS / f"{name}.md").read_text(encoding="utf-8"), slug, work):
            return False
    story_file(slug).write_text((work / "story.json").read_text(encoding="utf-8"), encoding="utf-8", newline="\n")
    return True


def job(slug, push):
    """Writes the story of `slug`, or of every summary without one, and publishes what passed."""
    slugs = [slug] if slug else missing()
    done = [s for s in slugs if write(s)]
    print(f"{len(done)} of {len(slugs)} stories written")
    if done:
        repo.publish([story_file(s) for s in done], f"Write the story of {len(done)} deep summaries" if len(done) > 1 else f"Write the story of {done[0]}", push)
    if len(done) < len(slugs):
        raise RuntimeError(f"no story for {', '.join(s for s in slugs if s not in done)}")
