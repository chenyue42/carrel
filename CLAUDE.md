@AGENTS.md

## Claude Code specifics

- Hooks in `.claude/settings.json` already run `bin/km-header start` at session start, resume and after compaction, and `bin/km-header turn` on every prompt. You do not need to run them yourself.
- The filing sub-agent is `.claude/agents/librarian.md` (same instructions as `agents/librarian.md`). Spawn it with an explicit `model`: `haiku` = small tier, `sonnet` = standard, `opus` = strongest.
- Skills `/recall`, `/ingest`, `/flush` in `.claude/skills/` are the procedures from AGENTS.md written out step by step; invoke them on your own judgement.
