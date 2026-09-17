# The carrel framework

carrel is a way to give one coding agent a memory that is **explicit** (files
you can open), **inspectable** (a website or `ls` shows all of it),
**compaction-proof** (nothing important lives only in the context window) and
**bounded in tokens** (what the agent re-reads at session start stays a few
hundred tokens however large the library grows). This document is the whole
design, written so that someone who has never seen the original project can
run it with their own agent.

## 1. The idea in one paragraph

A person who works in a library keeps three things: a vague impression of what
is on the shelves, a notebook of one-page summaries, and the shelves
themselves. They do not read the shelves to answer a question; they recall the
impression, open the summary, and only go to the shelf when the summary is not
enough. carrel gives an agent the same three layers on disk and a small set of
standing rules that make it use them: file material the moment it arrives,
recall by descending the layers before answering, and write down lessons and
finished work so the next session does not repeat them.

## 2. The three layers

| layer    | where                                    | size          | role                          |
|----------|------------------------------------------|---------------|-------------------------------|
| original | `knowledge/<area>/NNNN-slug/original.*`  | unbounded     | the truth, never edited       |
| summary  | `knowledge/<area>/NNNN-slug/summary.md`  | about a page  | enough to work from           |
| digest   | one line in the area's `DIGEST.md`       | one sentence  | the impression kept in mind   |

An **item** is one folder holding an original, a summary and (in the summary's
frontmatter) its digest line. Ids are four digits, global, assigned in order,
never reused. Extra files may sit beside the original (`paper.pdf`,
`extra-*.md`); the text search reads `original.*` and `extra-*` text files.

`summary.md` frontmatter:

```
---
id: 0042
title: <title>
date: YYYY-MM-DD            when filed
modified: YYYY-MM-DD        stamped by km digest from the file's mtime
source: <url or path>
tags: a,b,c
digest: <one sentence: the impression worth keeping>
status: superseded          only when replaced
superseded_by: 0057         id of the replacement
invalid_since: YYYY-MM-DD   when it stopped being current
---
# <title>
## Summary            a page that lets someone work without the original
## Why it matters     how it connects to the rest of the library
## Related items      ids of connected items (lint warns when this is missing)
```

## 3. Hierarchical digests (why the root stays small)

Items live in **areas**; areas nest. Every area has an `ABOUT.md` written by
the agent (two or three sentences: what belongs here, what does not) and a
generated `DIGEST.md` listing its direct items one line each plus a block per
sub-area. The **root** `DIGEST.md` lists **areas only**: each area's ABOUT
paragraph, item count, last date and three newest titles. With ten areas the
root is a few hundred tokens; with a thousand items it is still a few hundred
tokens. `bin/km digest` warns when the root passes 3000 tokens or an area
holds more than 60 direct items, which is the cue to split it into sub-areas.

Recall therefore **descends**: root digest → area digest → summary → original.
`bin/km find` automates the descent for a set of words (digest lines, then
summaries, then originals, then a ranked partial-match fallback);
`bin/km grep --id N` finds the exact passage in an original.

## 4. What the agent sees every session

`bin/km-header start` prints, in order: the root digest, `PLAYBOOK.md`, the
ids and titles of the last items the agent touched (`knowledge/.recent`, kept
by `km show|path|add`), and the inbox listing. That is the entire state that
survives a context compaction, and it is enough to recall everything else.

`bin/km-header turn` prints a one-line ledger before each prompt:
`items=N filed-today=N inbox=N uncommitted-files=N digest~Ntok playbook~Ntok`,
plus an alert when the inbox is not empty. The ledger is the agent's sense of
its own state; the rules tell it to trust the ledger over its impression.

Wire both to your agent's session-start and pre-prompt hooks
(`docs/adapters.md`). Where a host has no hooks, the rules tell the agent to
run them itself.

## 5. The standing rules (AGENTS.md)

The rules are short and stable; they are the "finite control" of the system,
while the library is its unbounded tape. In order of priority:

1. **Sort the inbox** before anything else when the ledger shows files there.
2. **Write-through ingest**: anything worth reading gets all three layers the
   moment it enters the conversation. Never wait for a flush.
3. **Recall before answering**: descend the digests, open summaries, grep the
   original for exact facts, cite ids.
4. **Keep the shelves organised**: own the area tree, write ABOUT paragraphs,
   split areas that grow past ~60 items.
5. **Report**: finished work goes into `knowledge/reports/` as an item, written
   outline-first with the ids it draws on.
6. **Flush before forgetting**: before a foreseeable compaction, file and
   re-digest.
7. **Publish** (optional): lint, commit, push; the site rebuilds.
8. **Choose the intelligence per task**: delegate filing to cheaper models by
   tier, never below the standard tier for anything that writes a summary.
9. **Learn**: one delta edit to the playbook per substantive task.
10. **Grow the design**: changes to the system are filed in `knowledge/design/`.

## 6. Upkeep tools

- `km lint` — errors: TODO digests or summaries, missing originals, broken
  supersede targets, areas without ABOUT. Warnings: items linking to nothing,
  orphans nobody links to, duplicate titles, budget overruns. Run before every
  push; errors exit non-zero.
- `km links ID` — outbound and inbound links, computed from ids mentioned in
  summary bodies.
- `km supersede OLD NEW --why` — nothing is deleted; the old item is dated
  invalid and points at its replacement. The website shows the banner.
- `km log` — the append-only `knowledge/LOG.md` of adds, moves, lint runs and
  playbook edits.
- `km playbook add|edit|retire` — id-tagged lessons, delta edits only, ~1000
  token budget.
- `km-bench` — a retrieval benchmark with no model in the loop:
  `bench/questions.jsonl` holds `{"q": ..., "expect": [ids]}` lines; the tool
  reports at which layer each expected item is found and its rank. Add a
  question whenever recall fails in practice.

## 7. Delegation and model tiers

The agent runs on whatever model you give it; the rules assume it may be
expensive and tell it to delegate filing to cheaper models. Three tiers are
named abstractly: *small* (mechanical filing: READMEs, short notes), *standard*
(an ordinary paper or page), *strongest* (dense material, surveys, anything
whose summary must be trusted). The floor for writing a summary is the
standard tier, because a bad summary is permanent and cheap models corrupt
memory quietly. Fan-out (many sub-agents at once) is for breadth-first work
only; sequential decisions stay with the main agent. `agents/librarian.md` is
the sub-agent's complete instruction set and works for any host that can run
a second agent with a prompt; where none exists, the main agent follows it.

## 8. The website

`bin/km-site build` copies the library plus the system documents into `_site/`
with a `manifest.json` (items, areas, links, status) and `search.json`. The
viewer (`site/`) is a single static page: areas in a sidebar, cards per item,
summary / original / files tabs, backlinks, superseded banners, client-side
search ranking title, tag and digest matches first, and four-digit ids in
prose turned into links. `bin/km-site serve` previews it locally. Any static
host works; `docs/publishing.md` gives the Cloudflare Pages + Access recipe
with a GitHub Actions deploy.

## 9. Lineage

Each pillar has a published analogue, which is why the design is worth
trusting: gist memory over pages (ReadAgent), hierarchical memory navigation
(HORMA, H-MEM, HiMem), the raw/summary/index split of a personal wiki
(Karpathy's LLM wiki), a small always-present core with paged-in detail
(MemGPT/Letta), incrementally edited playbooks instead of rewritten prompts
(ACE), dated-invalid facts instead of deletion (Zep), and the ledger line as
a sense of one's own state. carrel's contribution is putting all of them in
one plain file layout with one stdlib tool, so any agent can adopt it in an
afternoon.

## 10. Requirements

Python 3.10+ (stdlib only) and git. No pip packages, no database, no vector
store. The website needs nothing at build time; the browser loads two small
libraries from a CDN for markdown rendering.
