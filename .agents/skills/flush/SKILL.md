---
name: flush
description: Procedure the agent follows at the end of a turn that produced knowledge, before a compaction, or when the conversation grows long — write everything worth keeping to the library.
---
Follow "Flush before forgetting" in `AGENTS.md`. You decided it was time, so be brief about it.

1. List what this conversation learned, decided or produced that is not yet in the library.
2. File each one, or revise the document it belongs in. A change to how the library works is a dated entry in the design record.
3. If the work taught a reusable lesson, run `bin/km playbook add`, `edit` or `retire`.
4. Run `bin/km lint --quiet` and fix every error. If the library has a git remote, commit and push.
5. Name the ids you added or changed, and say the context is safe to compact.
