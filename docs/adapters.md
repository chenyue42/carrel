# Host adapters

carrel is a file layout, a few stdlib Python tools and a set of rules in `AGENTS.md`. Any agent that can read a file and run a shell command can use it. Only three things depend on the host. The first is how the rules reach the agent's context. The second is how `bin/km-header` gets printed at session start and before each prompt. The third is how a helper agent is started.

| Host | Rules file | Session header | Helpers |
|---|---|---|---|
| Claude Code | `CLAUDE.md`, which imports `AGENTS.md` | hooks in `.claude/settings.json` | `.claude/agents/librarian.md`, with an explicit `model` |
| OpenAI Codex CLI | `AGENTS.md` natively | hooks in `.codex/hooks.json` on v0.180.0 | custom agents where available, or the agent itself |
| Cursor | `AGENTS.md` natively | the agent runs it itself | background agents, or the agent itself |
| GitHub Copilot | `AGENTS.md` natively | the agent runs it itself | the agent itself |
| Gemini CLI | `GEMINI.md`, which imports `AGENTS.md` | the agent runs it itself | the agent itself |
| OpenCode | `AGENTS.md` natively | the agent runs it itself | an agent given `agents/librarian.md` |
| Aider and others | add `AGENTS.md` as a read-only context file | the agent runs it itself | the agent itself |

Where a host has no hooks, `AGENTS.md` already tells the agent to run `bin/km-header start` as its first action and after any compaction, so it needs no reminder.

## Hooks

If your host runs hooks, wire two commands. At session start, resume and after a compaction, run `bin/km-header start`. Before each prompt, run `bin/km-header turn`. Both print plain text and exit 0. If your host can run only one hook, use the start one.

The Codex adapter in `.codex/library_hook.py` formats the same headers as JSON. It also sends a warning before compaction. Review the three project hooks in Codex with `/hooks`. Hosts without automatic hooks can call the same two header commands from the rules in `AGENTS.md`.

Open the same library directory in each host to continue with its saved knowledge and rules. Each host manages its own chat history.

## Model tiers

`AGENTS.md` names three tiers instead of models. For Claude Code the small tier is `haiku`, the standard tier is `sonnet` and the strongest is `opus`. For other hosts, map the tiers to the provider's small, default and largest models. A library that wants one tier for every librarian says so in `LOCAL.md`.

## A new library

```
git clone https://github.com/chenyue42/carrel my-library && cd my-library
bin/km init
bin/km area notes --about "Working notes, and things learned along the way that fit nowhere else yet."
```

Then open the folder with your agent and start talking. The seed library holds one item, the design record, where the agent writes dated decisions about how your library works.

## Upgrading a library

The framework files and the library's own files never overlap, so an upgrade is a copy. Check out the newer carrel somewhere, then run `bin/km-upgrade PATH_TO_CARREL` inside your library. It replaces `AGENTS.md`, the adapters, the skills, the tools, the viewer and these docs. It copies the shared Codex hook files individually, so library settings in `.codex/config.toml` and `.codex/agents/` stay in place. It never touches `LOCAL.md`, `STYLE.md`, `PLAYBOOK.md`, `knowledge/` or `inbox/`. Review the change with `git diff`, run `bin/km lint`, and commit. Pass `--dry-run` first to see the list.

## An existing folder of notes

Any tree of item folders, each with an `original.*` and a `summary.md` carrying the frontmatter shown in `AGENTS.md`, is a valid library. Run `bin/km digest` to build the digests and `bin/km lint` to see what is missing. Items without a `kind:` field are treated as sources when they sit under an area named `literature`, `papers` or `sources`, and as our own writing otherwise.
