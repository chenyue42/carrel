"""Serialize the library's existing headers for Codex command hooks."""

import argparse
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
HEADER_MODES = {"SessionStart": "start", "UserPromptSubmit": "turn"}
COMPACTION_WARNING = (
    f"[{ROOT.name}] compaction: knowledge not yet in knowledge/ is about to be lost; "
    "the digest will be re-injected afterwards."
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("event", choices=[*HEADER_MODES, "PreCompact"])
    event = parser.parse_args().event

    if event == "PreCompact":
        output = {"continue": True, "systemMessage": COMPACTION_WARNING}
    else:
        header = subprocess.run(
            [ROOT / "bin/km-header", HEADER_MODES[event]],
            cwd=ROOT,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            encoding="utf-8",
            check=True,
        )
        output = {
            "hookSpecificOutput": {
                "hookEventName": event,
                "additionalContext": header.stdout,
            },
        }

    print(json.dumps(output))


if __name__ == "__main__":
    main()
