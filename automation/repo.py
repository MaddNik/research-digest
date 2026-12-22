"""Paths of the checkout, and the check, commit and push every job ends with."""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "_posts"
DATA = ROOT / "_data"
SUMMARIES = ROOT / "summaries"
WORK = ROOT / "automation" / "work"
PROMPTS = ROOT / "automation" / "prompts"


def run(*cmd, cwd=ROOT):
    """Runs a command found on PATH (npm and claude are .cmd files on Windows) and returns its output."""
    exe = shutil.which(cmd[0])
    if not exe:
        raise RuntimeError(f"{cmd[0]} is not installed")
    done = subprocess.run([exe, *cmd[1:]], cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    if done.returncode:
        raise RuntimeError(f"{' '.join(cmd)} failed ({done.returncode}):\n{done.stdout[-3000:]}{done.stderr[-3000:]}")
    return done.stdout


def fresh_work_dir(name):
    """An empty work folder for one job; the only place its model may write."""
    path = WORK / name
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


def plain_dashes(text):
    """House style: no em or en dashes."""
    return re.sub(r"\s*\u2014\s*", ", ", text).replace("\u2013", "-")


def publish(paths, message, push):
    """Builds the site data from the changed files, then commits them and pushes."""
    names = [str(p.relative_to(ROOT)) for p in paths]
    if not run("git", "status", "--porcelain", "--", *names).strip():
        print("nothing to publish")
        return
    with tempfile.TemporaryDirectory() as out:
        run("npm", "run", "build-data", "--", out, cwd=ROOT / "web")
    if not push:
        print("checked, not committed (--no-push)")
        return
    run("git", "add", "--", *names)
    run("git", "commit", "-m", message)
    run("git", "pull", "--rebase", "origin", "main")
    run("git", "push", "origin", "HEAD:main")
    print(run("git", "log", "-1", "--oneline").strip())


def report_failure(job, error):
    """Opens the `automation-health` issue, or comments on it when one is open."""
    label = "automation-health"
    body = f"The {job} job failed:\n\n```\n{str(error)[-3000:]}\n```"
    try:
        number = run("gh", "issue", "list", "--label", label, "--state", "open", "--json", "number", "--jq", ".[0].number").strip()
        if number:
            run("gh", "issue", "comment", number, "--body", body)
        else:
            run("gh", "label", "create", label, "--force")
            run("gh", "issue", "create", "--title", "Automation health warning", "--label", label, "--body", body)
    except RuntimeError as e:
        print(f"could not report the failure: {e}", file=sys.stderr)
