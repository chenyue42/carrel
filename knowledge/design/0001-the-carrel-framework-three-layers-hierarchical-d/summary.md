---
id: 0001
title: The carrel framework: three layers, hierarchical digests, write-through, standing rules
date: 2026-09-17
modified: 2026-09-17
source: docs/framework.md
tags: design,framework,memory
digest: One agent, three layers per item (original, one-page summary, one-line digest), a root digest that lists areas only so session-start context stays a few hundred tokens, and rules that file material on arrival and recall by descending the layers.
---

# The carrel framework

## Summary

carrel gives a single coding agent an explicit memory on disk. Every piece of
material becomes an **item**: a folder holding the untouched `original.*`, a
one-page `summary.md`, and a one-sentence `digest:` in the summary's
frontmatter. Items live in **areas** that nest; each area has an agent-written
`ABOUT.md` and a generated `DIGEST.md` listing its items one line each. The
**root** `DIGEST.md` lists areas only (ABOUT paragraph, count, three newest
titles), so what the agent re-reads at session start is bounded however many
items exist. Recall descends root → area digest → summary → original;
`bin/km find` automates the descent and `bin/km grep --id N` finds the exact
passage in an original.

The agent's behaviour comes from short standing rules in `AGENTS.md`: sort the
inbox first; file material the moment it enters the conversation
(write-through, so compaction loses nothing); recall before answering and cite
ids; keep the area tree organised and split areas past ~60 items; put finished
work in `knowledge/reports/`; flush before a foreseeable compaction; publish
with lint, commit, push; delegate filing to cheaper models by tier with a
standard-tier floor for anything that writes a summary; and keep one delta
edit per task in `PLAYBOOK.md`, the procedural memory.

Upkeep is mechanical and stdlib-only: `km lint` (TODOs, missing originals,
broken links, orphans, budgets), `km links`, `km supersede` (nothing deleted,
items dated invalid), `knowledge/LOG.md` (append-only), `km-bench` (a
retrieval benchmark with no model in the loop). `bin/km-header start|turn`
prints what the agent should see at session start (digest, playbook, recently
touched items, inbox) and on each prompt (a one-line ledger). Host adapters
only decide how those two outputs reach the agent and how the rules file is
named; the Claude Code adapter ships hooks and a librarian sub-agent, other
hosts read `AGENTS.md` natively and run the header themselves.

## Why it matters / how it connects

This is the item that explains why the library looks the way it does. Each
pillar has a published analogue (ReadAgent gist memory, HORMA/H-MEM
hierarchical navigation, the LLM-wiki raw/summary/index split, MemGPT paging,
ACE playbooks, Zep dated invalidity); carrel's contribution is one plain file
layout and one tool. Later design decisions should be filed as new items in
this area and linked back here; if a rule changes, supersede this item rather
than editing it.

## Related items

- (none yet; this is the first item)
