# carrel

*A desk in the stacks: explicit, inspectable, compaction-proof memory for any coding agent.*

A **carrel** is a reader's desk inside a library. This project gives one AI
agent the same arrangement: a small desk (its context window) and unbounded
shelves (a library of files it maintains on disk). To the user it is one
capable assistant that remembers; behind it is a folder anyone can open.

- **Three layers per item**: the untouched original, a one-page summary, a one-sentence digest.
- **Hierarchical digests**: the root digest lists areas only, so what the agent re-reads at session start stays a few hundred tokens with ten items or ten thousand.
- **Write-through**: material is filed the moment it enters the conversation, so context compaction loses nothing that matters.
- **Recall descends**: root digest → area digest → summary → original, with a search tool that does the same.
- **Procedural memory**: a playbook of id-tagged lessons edited by delta; a benchmark that checks recall still works.
- **Nothing deleted**: replaced items are dated invalid and kept; an append-only log records every change.
- **Agent-agnostic**: rules in `AGENTS.md`, one stdlib Python tool, optional adapters for Claude Code and others.
- **A website**: the whole library browsable, with LaTeX formulas, an "On this page" sections panel and warm light and dark themes, optionally behind a login on Cloudflare Pages.

## Quick start

```
git clone https://github.com/<you>/carrel my-library && cd my-library
bin/km init
```

Open the folder with your coding agent (Claude Code, Codex, Cursor, Gemini
CLI, OpenCode, ...). It reads `AGENTS.md` (or `CLAUDE.md`, which imports it)
and starts behaving as the rules describe: it files what you give it, looks
things up before answering, and writes down what it learned. Drop files into
`inbox/` and they are sorted on the next turn. Preview the library as a
website with `bin/km-site serve`.

Start with `docs/philosophy.md` for why carrel is built this way and how it
differs from other agent-memory designs. See `docs/adapters.md` for
host-specific wiring, `docs/framework.md` for the full design, and
`docs/publishing.md` to host the site privately.

## Layout

```
AGENTS.md            the agent's standing rules (canonical; CLAUDE.md and GEMINI.md import it)
PLAYBOOK.md          lessons the agent distilled, id-tagged, edited by delta
DIGEST.md            generated root digest: areas only
inbox/               drop material here
knowledge/
  LOG.md             append-only record
  <area>/ABOUT.md    what belongs here (agent-written)
  <area>/DIGEST.md   generated: items one line each
  <area>/NNNN-slug/  original.* + summary.md
  reports/           the agent's finished work
  design/            decisions about this system
agents/librarian.md  instructions for a filing sub-agent
bin/km               the library tool (init, add, find, grep, digest, lint, links, supersede, playbook, log, ...)
bin/km-header        what the agent sees at session start and on each turn
bin/km-fetch         fetch an arXiv paper, web page or raw file straight into the library
bin/km-site          build / serve the website;  site/  the viewer
bin/km-bench         retrieval benchmark over bench/questions.jsonl
bin/site-setup       optional: private GitHub repo + Cloudflare Pages + Access, from keys you provide
.claude/             Claude Code adapter: hooks, librarian sub-agent, skills
```

## The tool in one screen

```
bin/km init                                       create an empty library
bin/km area papers --about "..."                  create an area with its ABOUT paragraph
bin/km add paper.md --area papers --title "..."   file an original; prints the item folder to write summary.md in
bin/km digest                                     regenerate every DIGEST.md
bin/km find hierarchical memory                   digest lines → summaries → originals → ranked fallback
bin/km grep "gist memory" --id 0033               the exact passage in an original
bin/km show 0033 | bin/km path 0033 | bin/km links 0033
bin/km supersede 0012 0040 --why "newer version"
bin/km playbook add "..." --section Recall
bin/km lint                                       health check; run before every push
bin/km-bench                                      does recall still find what it should?
```

Requirements: Python 3.10+ and git. No packages, no database, no vector store.

## Where it came from

carrel was extracted from a working single-agent system whose library holds a
survey of the external-memory literature (MemGPT/Letta, ReadAgent, HORMA,
H-MEM, ACE, Zep, the LLM-wiki pattern and others); `docs/framework.md` §9
names the analogue for each pillar.
