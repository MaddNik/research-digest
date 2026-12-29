#!/usr/bin/env python3
"""
Content jobs of the Research Tracker, run by .github/workflows/weekly-digest.yml.

    python automation/run.py weekly [--if-due] [--since YYYY-MM-DD] [--no-push]
    python automation/run.py conferences [--no-push]
    python automation/run.py summary --issue N [--no-push]
    python automation/run.py stories [--slug SLUG] [--no-push]
"""
import argparse
import sys
from datetime import date

import conferences
import repo
import stories
import summaries
import weekly


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("job", choices=("weekly", "conferences", "summary", "stories"))
    parser.add_argument("--if-due", action="store_true", help="weekly: stop when this week's run is already published")
    parser.add_argument("--since", type=date.fromisoformat, help="weekly: first submission day; default the day before the last run")
    parser.add_argument("--issue", type=int, help="summary: number of the request issue")
    parser.add_argument("--slug", help="stories: one deep summary; default every one without a story")
    parser.add_argument("--no-push", action="store_true", help="write and check the files, but do not commit")
    args = parser.parse_args()
    if args.job == "summary" and not args.issue:
        parser.error("summary needs --issue")
    return args


def main():
    # Titles hold any script; the Windows console and pipes default to a legacy code page.
    sys.stdout.reconfigure(encoding="utf-8")
    args = parse_args()
    today, push = date.today(), not args.no_push
    try:
        if args.job == "summary":
            summaries.job(args.issue, today, push)
        elif args.job == "stories":
            stories.job(args.slug, push)
        elif args.job == "conferences":
            conferences.job(today, push)
        elif args.if_due and not weekly.is_due(today, weekly.last_run()):
            print("this week's run is already published")
        else:
            weekly.job(today, push, args.since)
    except Exception as e:
        if push:
            repo.report_failure(args.job, e)
        raise


if __name__ == "__main__":
    main()
