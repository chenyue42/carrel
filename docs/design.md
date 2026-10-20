# The design of carrel

This document explains what carrel is and why it is built this way. It also compares carrel with other ways of giving an AI agent a memory. It is for a person who opens the repository and wants the idea before the mechanics. The rules the agent follows are in `AGENTS.md`. `bin/km --help` lists the tool's commands. carrel was extracted from a working research library that grew over several weeks of daily use, and this design is what survived that use.

## Agents forget what they learn

A language-model agent reads and understands material well. What it learns stays in its context window, which is the text it can see at one time. That window is bounded, so the agent cannot keep many things in view together. When the window fills, the host compresses the conversation into a short summary, and anything that was learned but never written down is lost without notice. Agents already use files, but nothing makes them put knowledge on disk before it is forgotten.

## A person working in a library

A person working on a hard proof does not hold everything in their head. They fetch a few books and lay them side by side. They understand something small enough to fit in working memory, and they write the new idea down. What stays in their head is an impression, which is enough to know that something exists, roughly what it says and where to find it again.

carrel copies that habit. The agent's context window is a desk and the file system is the shelves. Each piece of material is kept at three sizes. The original is the material at full length. The summary is about a page and works as an index to the original. The digest is one sentence, the impression the agent keeps in mind. The agent works from the smallest size that answers a question and opens a larger one only when it must.

## Seven principles

**Shelves before desk.** Knowledge lives on the shelves. When material enters the conversation, the agent files it at that moment with all three sizes. This covers a paper, a pasted text, a computed result and a decision. The agent does not wait for a later clean-up, because nobody can predict when the window will be compressed.

**A small top digest.** Recall descends a hierarchy that stays small at the top. Items are grouped into areas, and areas can nest. The top digest lists only areas, each with a short paragraph about what belongs there, so it stays a few hundred tokens however large the library grows. After a compaction that page comes back, and it is enough to find everything else. The agent goes from area to item to passage.

**The agent as librarian.** The agent keeps the library, and users never run library commands. They talk to the agent at the front desk, or they walk into the library and read any file directly. New material goes into an inbox, and the agent sorts it.

**State from the disk.** The rules are a file the host loads every session. The agent's sense of where it stands comes from a short header that the tool prints, not from its own recollection. The header counts the items, what was filed today, the inbox and the uncommitted changes.

**Only the current state.** The shelves show the current state, and git keeps every earlier version. A source such as a paper is never edited. A correction to it goes in its summary. Our own writing is revised in place, so each idea lives in one place. When two notes overlap, the agent merges them and removes the redundant one. A reader never needs an old version to understand the current one.

**One home per rule.** Each rule has one home and one owner. The framework's rules are in `AGENTS.md`, which a library never edits, so an upgrade replaces it cleanly. The library's own rules are in `LOCAL.md`, the user's writing rules in `STYLE.md` and the agent's lessons in `PLAYBOOK.md`. Every rule in the last three carries an id and changes through one logged command. A rule file says what to do, and the design record keeps why and when.

**One agent.** One agent does the thinking, with helpers only for breadth. It hands off only work that splits cleanly, such as filing many papers at once. It names a cheaper model for mechanical work and a stronger one where a summary must be trusted. The rules name no agent product, so the same library works under Claude Code, Codex or another host with a small adapter.

## How the library changes

Change is as important as filing, because a library that only grows fills with near duplicates. Every change is one command that keeps citations valid and writes one line to `knowledge/LOG.md`.

| Change | Command | What it guarantees |
|---|---|---|
| file new material | `km add` | a fresh id that was never used before, and all three layers |
| fix or extend an item | `km revise ID --why` | the log records the reason, and the digests are rebuilt |
| move an item | `km mv ID AREA` | the id stays the same, so no citation breaks |
| merge items | `km rm OLD... --into KEEP --why` | refused while anything still cites a removed id |
| remove an item | `km rm ID --why` | refused while anything still cites it |
| change a rule | `km rules`, `km style` or `km playbook` with `add`, `edit` or `retire` | one bullet changes and the log names it |

The `kind:` field on each item decides what may change. A `source` keeps its original untouched, and `km lint` reports an error if git shows that original edited. An `own` item is revised in place. The log and git answer different questions. Git holds the old text. The log holds one line per change with its reason, and it remembers removed ids so that no id is ever handed out twice.

## How it differs from other designs

**From a long context.** A larger window postpones forgetting but does not prevent it, and it costs more on every turn. Here the window stays small on purpose, and the library grows with the work.

**From vector-search memory.** Many memory systems embed text into vectors and retrieve by similarity. This library is plain Markdown in named folders, and the agent navigates it by reading digests, the way a person reads a table of contents. A person can read, check and correct every layer. Published studies of agent memory find navigated hierarchies competitive with embedding search. HORMA, H-MEM and MemTree are examples.

**From self-paging memory.** MemGPT and Letta also move information between a small working context and a large store. Their store is internal to the agent. Here the store is organised for a human reader first, and the agent's memory is exactly what the user can open.

**From multi-agent orchestration.** Orchestrators split a task across many agents, and much of the state stays in their transcripts. Splitting pays only for work that divides cleanly. This design keeps one agent and lets the memory scale instead.

**From a personal wiki.** Personal wikis, the Zettelkasten and Karpathy's LLM-maintained wiki are the closest ancestors. carrel differs in four ways. The agent maintains the library itself, and every item has the same three sizes. The digests are generated within a size budget, and overlapping notes are merged instead of left side by side.

## Risks the design guards against

The main risk is noise. A library that files everything fills with near-duplicate notes, one-off plans and records of every small change, until the shelves are as hard to use as a long transcript. The agent answers with the principles above. It files only what was worth reading, revises a maintained document instead of adding an item, merges overlapping notes and keeps history in git.

The second risk is a bad summary, which lasts because later work trusts it. Summaries are therefore written by capable models, the original is always kept, and the agent returns to the original for an exact number or quote.

The third risk is rules that grow by accretion. Rules added one at a time end up repeated in several files, with their reasons mixed into the text. The four rule files and the design record keep each rule in one place, and the id-tagged bullets let a rule be changed or retired without touching the others.

## Writing rules

The starter `STYLE.md` comes from research on how readers read and how language models write. Readers expect a sentence to open on information they already have and to end on the new point (Gopen and Swan 1990). Instruction-tuned models overuse participial clauses and nominalizations (Reinhart et al., PNAS 2025). They also write longer sentences of more uniform length than people do (Gude et al. 2026, and Graphite's 2026 study of Claude Opus 5.5). Reward models prefer verbose answers far more often than people do (Bharadwaj et al., ICLR 2026). Claude follows a named, countable rule closely (Freeburg 2026). A general request to improve or rewrite a text adds commas and dashes instead (van Nuenen 2026). The starter rules therefore name countable features, and `bin/km-stylecheck` finds the ones a pattern can find. A library's user then extends the rules as they read.

## Tools

`bin/km` is the library tool, one Python file using only the standard library. It hands out ids and builds every digest. It also searches the library, checks its health and performs every change listed above. `bin/km-header` prints the session header. `bin/km-fetch` saves an arXiv paper, a web page or a PDF, and `bin/km-pdftext` extracts the text of a PDF. `bin/km-stylecheck` flags writing habits that `STYLE.md` rules out and that a pattern can find. `bin/km-bench` measures whether recall still finds the expected items for the questions in `bench/questions.jsonl`. `bin/km-site` builds a static website of the whole library, and `docs/publishing.md` explains how to host it privately.

## Lineage

Each part has a published analogue. Gist memory over pages comes from ReadAgent, and hierarchical navigation from HORMA, H-MEM and HiMem. The split of raw material, summary and index follows Karpathy's LLM wiki. A small always-present core with paged-in detail follows MemGPT and Letta. Playbooks edited by small deltas instead of rewritten prompts follow ACE. carrel puts these into one plain file layout with one tool, so any agent can adopt it in an afternoon.

## Requirements

carrel needs Python 3.10 or later and git. It uses no packages, no database and no vector store. The website needs nothing at build time, and the browser loads two small libraries from a CDN to render Markdown and mathematics.
