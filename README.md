# carrel

*A desk in the stacks. An explicit memory on disk that any coding agent can keep and any person can read.*

A carrel is a reader's desk inside a library. This project gives one AI agent the same arrangement. Its context window is the desk, and a library of plain files is the shelves. To the user it is one assistant that remembers. Behind it is a folder anyone can open.

## The idea

Agents read well but forget. What an agent learns stays in its context window. When the host compresses a long conversation, anything not written down is gone. carrel makes the agent write knowledge down as it arrives and look it up before it answers.

Every piece of material becomes an item with three layers. The original is the material itself. The summary is a page that works as an index to it. The digest is one sentence that the agent keeps in mind. Items sit in areas, and the top-level digest lists only the areas. That page stays small however large the library grows, and it is enough for the agent to find everything else after its memory is compressed.

## What makes it easy to change

A library that only grows becomes noise, so carrel treats change as a first-class operation.

- **Current state only.** The shelves hold only the current state. Git keeps every earlier version, so a fix edits the item itself and no old copy stays behind.
- **One command per change.** `km revise`, `km mv` and `km rm --into` record a fix, a move or a merge. Each writes one line with its reason to `knowledge/LOG.md`.
- **Safe citations.** An item is not removed while anything still cites it, a moved item keeps its id, and no id is ever reused.
- **Intact sources.** Someone else's work, such as a paper, is never edited. The health check reports an edited source. Corrections go in the summary. Our own notes and reports are revised in place.
- **One home per rule.** `AGENTS.md` holds the framework's rules and is replaced on upgrade. `LOCAL.md` holds the library's own rules, `STYLE.md` the user's writing rules and `PLAYBOOK.md` the lessons the agent learned. Every rule in the last three has an id and changes through one command.

## Quick start

```
git clone https://github.com/chenyue42/carrel my-library && cd my-library
bin/km init
```

Open the folder with a coding agent such as Claude Code, Codex, Cursor or Gemini CLI. The agent reads `AGENTS.md` (Claude Code reads `CLAUDE.md`, which imports it) and works as the rules describe. It files what you give it, looks things up before answering and writes down what it learned. Drop files into `inbox/` at any time. `bin/km-site serve` shows the library as a website on your machine.

## Layout

```
AGENTS.md                the framework's rules (CLAUDE.md and GEMINI.md import it)
LOCAL.md                 this library's own rules, id-tagged
STYLE.md                 the user's writing rules, id-tagged
PLAYBOOK.md              lessons the agent learned, id-tagged
DIGEST.md                generated root digest: areas only
inbox/                   drop material here
knowledge/
  LOG.md                 one line per change
  <area>/ABOUT.md        what belongs in the area
  <area>/DIGEST.md       generated: its items one line each
  <area>/NNNN-slug/      one item: original.*, summary.md, optional study.md
  reports/               the agent's finished work
  design/                the design record: dated decisions in the user's words
agents/librarian.md      the brief for a helper that files one item
.agents/skills/          step-by-step procedures: ingest, recall, revise, flush
bin/km                   the library tool
bin/km-header            what the agent sees at session start and on each turn
bin/km-fetch, km-pdftext save papers and pages, extract PDF text
bin/km-stylecheck        flags writing habits that STYLE.md rules out
bin/km-site              build or serve the website (site/ is the viewer)
bin/km-bench             checks that recall still finds what it should
.claude/                 the Claude Code adapter: hooks, librarian, skills
```

## Documents

- `docs/design.md` explains why carrel is built this way and how it differs from other agent memories.
- `docs/adapters.md` wires carrel into Claude Code, Codex and other hosts.
- `docs/publishing.md` hosts the library as a private website.

## The tool in one screen

```
bin/km init                                        create an empty library
bin/km area papers --about "..."                   create an area with its ABOUT paragraph
bin/km add paper.pdf --area papers --title "..."   file an original and print the item folder
bin/km find hierarchical memory                    digest lines, then summaries, then originals
bin/km grep "gist memory" --id 0033                the exact passage in an original
bin/km revise 0033 --why "corrected the bound"     record an in-place fix
bin/km mv 0033 papers/memory                       move an item; its id stays
bin/km rm 0012 0019 --into 0033 --why "merged"     remove merged items once nothing cites them
bin/km rules add "Librarians use the strongest model."   add a rule to LOCAL.md
bin/km lint                                        health check; run before every push
```

Requirements are Python 3.10 or later and git. carrel uses no packages, no database and no vector store.

## Where it came from

carrel was extracted from a single-agent research library. That library's survey of agent memory shaped the design. `docs/design.md` names the published analogue of each part.
