# Design philosophy

This document explains, at a high level, what carrel is, why it is built this way, and how it differs from other ways of giving an AI agent a memory. It is for anyone who opens the repository, a new user or a new agent, and wants the idea before the mechanics. The mechanics are in `AGENTS.md` (the rules the agent follows), `bin/km` (the one tool that keeps the shelves in order) and `docs/framework.md` (the full design). carrel was extracted from a working library, tm-agent, whose design grew through its first weeks of daily use; this is the philosophy that came out of it.

## The problem: agents understand well but forget

A language-model agent reads and understands material well. What it learns, though, stays in its context window: the text it can see at one time. That window is bounded, so the agent cannot keep many things in view together. When the window fills, the host compresses the conversation into a short summary ("compaction"), and whatever was learned but never written down is lost without notice. Agents already use files, but nothing forces knowledge onto disk before it is forgotten, so in practice the context window is still where the knowledge lives.

## The model: a person working in a library

A person working on a hard proof never holds everything in their head. They fetch a few books, lay them side by side, understand something small enough to fit in working memory, and write the new idea down. What stays in their head is an impression: enough to know that something exists, roughly what it says, and where to find it again.

carrel imitates that. The agent's context window is a desk; the file system is the shelves. Nothing important lives only on the desk. Each piece of material is kept at three sizes:

- the **original**, the material itself, at full length;
- a **summary**, about a page, enough to work from;
- a **digest**, one sentence, the impression kept in mind.

The agent works from the smallest size that answers the question and opens a larger one only when it must: digest, then summary, then original.

## The design in seven principles

1. **Knowledge lives on the shelves; the desk holds impressions.** When material enters the conversation (a paper, a pasted text, a computed result, a decision), the agent files it at that moment, with all three sizes. It does not wait for a later clean-up, because compaction cannot be predicted.

2. **Recall descends a hierarchy that stays small at the top.** Items are grouped into areas, and areas can nest. The top-level digest lists only areas, each with a short paragraph about what belongs there, so it stays a few hundred tokens however large the library grows. After a compaction, that top page is all the agent gets back, and it is enough to find everything else: area, then item, then passage.

3. **The agent is the librarian; the user has two doors.** Users do not run library commands. They talk to the agent at the **front desk** and get short, clean answers and reports, or they walk into the **library** and read any file directly. New material goes in an inbox, and the agent sorts it.

4. **Rules are text that survives compaction; state is on disk.** The agent's standing rules are a file the host reloads every session. The agent's sense of where it stands (what is filed, what is in the inbox, what is uncommitted) comes from a short header printed by the tool, not from its own recollection.

5. **The shelves show the current state, and git keeps the history.** Published sources are never edited; corrections to them go in the summary. The agent's and the user's own writing (notes, reports, the design itself) is revised in place, one idea in one place. When two notes overlap, they are merged and the redundant one is taken off the visible shelves. A reader should never have to read an old version to understand the current one.

6. **Two small files carry what is learned about working.** A playbook holds short, numbered lessons about procedure, and a style file holds the user's rules for writing. Both are edited one bullet at a time, never rewritten whole, and both are read at the start of every session.

7. **One agent, with helpers only for breadth.** The master agent does the thinking. It hands off only work that splits cleanly into independent pieces, such as filing many papers at once, and it names a cheaper model for mechanical pieces and a stronger one where a summary must be trusted. The rules name no particular agent product, so the same library works under Claude Code, Codex or another host with a small adapter.

## How it differs from other designs

**From relying on a long context.** A larger window postpones forgetting but does not prevent it, and it costs more on every turn. Here the window is kept small on purpose; the library, not the window, grows with the work.

**From vector-search memory.** Many memory systems embed text into vectors and retrieve by similarity. This library is plain markdown in named folders that the agent navigates by reading digests, the way a person reads a table of contents. A human can read, check and correct every layer, and published work on agent memory (for example HORMA, H-MEM and MemTree) finds navigated hierarchies competitive with embedding search.

**From self-paging memory systems.** Systems such as MemGPT and Letta also move information between a small working context and a large store. Their store is internal to the agent. Here the store is organised for a human reader first, and the agent's memory is exactly what the user can open and browse on the website.

**From multi-agent orchestration.** Orchestrators split a task across many agents, each with its own context, and much of the state stays in transcripts. Scaling studies of multi-agent systems, and practitioners such as Cognition, find that splitting pays only for work that divides cleanly and loses on sequential reasoning. This design keeps one agent and makes the memory the thing that scales.

**From a personal wiki or a Zettelkasten.** These are the closest ancestors, as is Karpathy's pattern of an LLM-maintained wiki over immutable sources: small linked notes with an index. The differences are that the agent maintains the library itself, every item has the same three sizes, the digests are generated and kept within a size budget, and overlapping notes are merged rather than left side by side.

**From the first design it grew out of.** tm-agent began as a "Turing machine": fixed rules driving a tape of task cells on disk. That design correctly separated control from memory, and that separation survives here. It was retired because the goal was never a strict machine; it was an agent that remembers.

## What this design must guard against

The main risk is noise. A library that files everything can fill with near-duplicate notes, one-off plans and records of every small change, until the shelves are as hard to use as a long transcript. The defences are the ones above, applied strictly: file only what was worth reading; revise a maintained document instead of adding a new item; merge overlapping notes and remove the redundant one; keep the history in git rather than on the shelves. The design area follows the rule too: it should hold one philosophy document and one dated design record, and a change revises one of them instead of adding an item.

A second risk is a bad summary, which is permanent in effect because later work trusts it. That is why summaries are written by capable models, why the original is always kept, and why the agent goes back to the original when an exact number or quote matters.

See also `docs/framework.md` for the design in full and its section on related work.
