---
name: ingest
description: Procedure the master follows (on its own judgement, or when delegating to a librarian) to file material into the library with original, summary and digest.
arguments: [what]
---
Ingest into the library following the "Ingest" operation in AGENTS.md: $what
- A path → `bin/km add <path> ...`. A URL → fetch it, save the full text as the original via `bin/km add - --ext md ...`. Pasted text → `bin/km add - ...` with the text verbatim.
- Choose an existing `knowledge/<area>` if one fits, else create a new area name.
- Write summary.md fully (no TODOs left), set `digest:`, and end it with a `## Related items` section naming the ids it connects to (`bin/km lint` warns when an item links to nothing). Run `bin/km digest`.
- If the new item replaces an older one, `bin/km supersede OLD NEW --why "..."`; nothing is deleted.
- Delegating instead? Spawn `librarian` with an explicit `model`: `haiku` (README, short note), `sonnet` (ordinary paper or page), `opus` (dense paper, survey, anything the summary must be trusted on). Its instructions are `agents/librarian.md`. One librarian per item, in parallel, only when there are several items.
- End by printing the new id, area, and the digest line.
