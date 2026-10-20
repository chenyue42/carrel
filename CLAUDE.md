@AGENTS.md

## Claude Code specifics

- Hooks in `.claude/settings.json` run `bin/km-header start` at session start, resume, clear and after compaction, and `bin/km-header turn` on every prompt. You do not need to run them yourself.
- The filing helper is `.claude/agents/librarian.md`, which points at `agents/librarian.md`. Spawn it with an explicit `model`: `haiku` for the small tier, `sonnet` for the standard tier and `opus` for the strongest. A library can fix one tier for every librarian with a rule in `LOCAL.md`.
- The skills `/ingest`, `/recall`, `/revise` and `/flush` in `.claude/skills/` point at the procedures in `.agents/skills/`. Invoke them on your own judgement.
