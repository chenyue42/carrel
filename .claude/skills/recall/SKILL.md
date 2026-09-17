---
name: recall
description: Procedure the master follows whenever a question or task may touch something already in the library — check digests before answering from memory.
arguments: [query]
---
Follow the "Recall" operation in AGENTS.md for: $query

Descend, and do not stop early:
1. **Digests.** The root `DIGEST.md` names the areas. While the library is small (an area digest under ~2k tokens), read the whole area `DIGEST.md`; a full read beats keyword matching until there are hundreds of items. Otherwise `bin/km find <words> [--area]`, which cascades digest lines → summaries → originals.
2. **Summaries.** Open every summary that plausibly matters, not just the top hit; a question that spans areas needs summaries from each in one context.
3. **Originals.** If the summaries do not settle it, or the answer needs an exact number, quote or passage, `bin/km grep <words> --id N` (or `--area`) and read the lines it points to. A summary is an index, not a substitute for the source.
Answer from what you found, citing item ids. If nothing matches at any level, say so rather than answering from memory.
