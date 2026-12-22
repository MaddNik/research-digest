"""The monthly conference refresh: the model edits a copy of the list, which is checked before it is published."""
import re
import shutil
from datetime import timedelta

import agent
import repo

FILE = repo.DATA / "conferences.yml"
MAX_LOST = 3
"""Upcoming events that may disappear in one refresh (cancellations) before the new list is refused."""
BATCH = 8
"""Events whose deadline is looked up in one model run; longer lists are skimmed."""
DEADLINE_LEAD = timedelta(days=60)
"""Events starting sooner than this no longer take papers, so their deadline is not looked up."""


def entries(text):
    """Fields of each entry by its short name (before the colon); quoted and plain one-line values only."""
    found = {}
    for block in text.split("\n- name: ")[1:]:
        fields = {k: v.strip('"') for k, v in re.findall(r"^  (\w+): (.+)$", block, re.M)}
        found[re.match(r'"?([^":\n]+)', block)[1].strip()] = fields
    return found


def lost_upcoming(before, after, today):
    """Events not over by `today` that are gone from the new list."""
    kept = entries(after)
    return sorted(name for name, e in entries(before).items() if e.get("end", e["start"]) >= str(today) and name not in kept)


def without_deadline(text, today):
    """Lines `name: url` of the events that may still take papers and have no deadline."""
    earliest = str(today + DEADLINE_LEAD)
    return [f"- {name}: {e.get('url')}" for name, e in entries(text).items() if e["start"] >= earliest and "submission" not in e]


def prompt(name, **values):
    text = (repo.PROMPTS / name).read_text(encoding="utf-8")
    for key, value in values.items():
        text = text.replace("${%s}" % key, str(value))
    return text


def job(today, push):
    work = repo.fresh_work_dir("conferences")
    copy = work / FILE.name
    shutil.copyfile(FILE, copy)
    before = FILE.read_text(encoding="utf-8")
    finished = agent.ask(prompt("conferences.md", TODAY=today), work, FILE.name, web=True)
    missing = without_deadline(copy.read_text(encoding="utf-8"), today)
    for i in range(0, len(missing), BATCH):
        events = "\n".join(missing[i:i + BATCH])
        finished = agent.ask(prompt("deadlines.md", TODAY=today, EVENTS=events), work, FILE.name, web=True) and finished

    after = repo.plain_dashes(copy.read_text(encoding="utf-8"))
    lost = lost_upcoming(before, after, today)
    if len(lost) > MAX_LOST:
        raise RuntimeError(f"the new list drops {len(lost)} upcoming conferences: {', '.join(lost)}")
    print(f"{len(entries(after))} conferences; upcoming ones dropped: {', '.join(lost) or 'none'}; "
          f"without a deadline: {len(missing)} before, {len(without_deadline(after, today))} now"
          + ("" if finished else "; a run was cut short, what it finished is kept"))
    FILE.write_text(after, encoding="utf-8", newline="\n")
    repo.publish([FILE], f"Update conferences, {today}", push)
