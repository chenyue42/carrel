# Using carrel with your agent

carrel is a file layout, one Python tool and a set of rules in `AGENTS.md`.
Any agent that can read a file and run a shell command can use it. The only
host-specific parts are (a) how the rules get into the agent's context and
(b) how `bin/km-header` gets printed at session start and before each prompt.

| host              | rules file                              | hooks                                                                 | sub-agents                                   |
|-------------------|-----------------------------------------|-----------------------------------------------------------------------|----------------------------------------------|
| Claude Code       | `CLAUDE.md` (imports `AGENTS.md`)        | `.claude/settings.json` ships `SessionStart` and `UserPromptSubmit` hooks | `.claude/agents/librarian.md`, pass `model:` |
| OpenAI Codex CLI  | `AGENTS.md` natively                     | none yet; the rules tell the agent to run `bin/km-header start` itself  | sub-agent features vary; else file yourself   |
| Cursor            | `AGENTS.md` natively                     | run `bin/km-header start` yourself                                    | background agents or file yourself           |
| GitHub Copilot    | `AGENTS.md` natively                     | run `bin/km-header start` yourself                                    | file yourself                                |
| Gemini CLI        | `GEMINI.md` (imports `AGENTS.md`)        | run `bin/km-header start` yourself                                    | file yourself                                |
| OpenCode          | `AGENTS.md` natively                     | run `bin/km-header start` yourself                                    | agents can be given `agents/librarian.md`    |
| Aider / others    | add `AGENTS.md` as a read-only context file | run `bin/km-header start` yourself                                 | file yourself                                |

"Run it yourself" means: the first thing the agent does in a session (and
after a compaction, if the host has one) is `bin/km-header start`; before a
substantial task it runs `bin/km-header turn`. `AGENTS.md` already says this,
so an agent that reads its rules will do it without being reminded.

## Hook commands, if your host has hooks

- Session start / resume / after compaction: `bin/km-header start`
- Before each prompt: `bin/km-header turn`

Both print plain text to stdout and exit 0. If your host can only run one
hook, use the start one.

## Sub-agents

`agents/librarian.md` is a complete, host-neutral instruction set for a
sub-agent that files one item. Pass it as the sub-agent's system or first
message together with the path or URL to file. Pick the model by tier as
`AGENTS.md` describes. Parallel librarians are safe: `bin/km` holds a file
lock while it writes and regenerates digests.

## A new library

```
git clone <this repo> my-library && cd my-library
bin/km init
bin/km area notes --about "Working notes and things learned along the way that fit nowhere else yet."
```

Then open the folder with your agent and start talking. Drop files into
`inbox/` at any time. The example item shipped in `knowledge/design/` shows
the format; keep it or `km supersede` it once you have your own design notes.

## Migrating an existing library

Any folder tree of `original.*` + `summary.md` pairs with the frontmatter in
`docs/framework.md` is a valid library; run `bin/km digest` to generate the
digests and `bin/km lint` to see what is missing.
