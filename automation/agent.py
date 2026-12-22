"""Runs Claude Code headless on the Claude subscription, without a shell and with one writable place."""
import json
import os
import shutil
import subprocess

MODEL = "sonnet"


def ask(prompt, cwd, writable, web=False, minutes=60):
    """
    Runs one prompt in `cwd`. The model may read, and may write only files matching `writable` (relative to
    `cwd`); `web` adds web search and page reads. Returns True when it finished. A run cut short by time or by
    the usage limit returns False: its result files stay, so the caller can still publish them.
    """
    exe = shutil.which("claude")
    if not exe:
        raise RuntimeError("claude is not installed")
    readers = ["Read", "Grep", "Glob"] + (["WebFetch", "WebSearch"] if web else [])
    # An API key would be used, and billed, before the subscription.
    env = {k: v for k, v in os.environ.items() if k not in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN")}
    cmd = [exe, "-p", "--model", MODEL, "--output-format", "json", "--safe-mode", "--strict-mcp-config",
           "--no-session-persistence", "--tools", ",".join([*readers, "Write", "Edit"]),
           "--allowedTools", *readers, f"Edit({writable})"]
    try:
        done = subprocess.run(cmd, cwd=cwd, env=env, input=prompt, capture_output=True, text=True,
                              encoding="utf-8", timeout=minutes * 60)
    except subprocess.TimeoutExpired:
        print(f"claude: stopped after {minutes} minutes")
        return False
    try:
        result = json.loads(done.stdout)
    except json.JSONDecodeError:
        print(f"claude: exit {done.returncode}\n{done.stdout[-2000:]}{done.stderr[-2000:]}")
        return False
    print(f"claude: {result.get('num_turns')} turns, {result.get('usage', {}).get('output_tokens')} output tokens, "
          f"API price equivalent ${result.get('total_cost_usd') or 0:.2f}")
    print(result.get("result") or "")
    return done.returncode == 0 and not result.get("is_error")
