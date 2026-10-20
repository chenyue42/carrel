---
name: recall
description: Procedure the agent follows whenever a question or task may touch something already in the library — check digests before answering from memory.
---
Follow "Recall before you answer" in `AGENTS.md` for whatever the invocation named. Descend through the layers and do not stop early.

1. **Digests.** The root `DIGEST.md` names the areas. While an area digest is under about 2000 tokens, read all of it, because a full read beats keyword matching until an area holds hundreds of items. Otherwise run `bin/km find WORDS [--area A]`, which searches digest lines, then summaries, then originals.
2. **Summaries.** Open every summary that plausibly matters, including those below the top hit. A question that spans areas needs summaries from each area in one context. A digest line marked _(+ study page)_ has a `study.md` with our earlier questions about the source, and `bin/km show N --study` prints it.
3. **Originals.** When the summaries do not settle the question, or the answer needs an exact number or quote, run `bin/km grep WORDS --id N` and read the lines it points to. A summary is an index, not a substitute for the source.

Answer from what you found and cite item ids. If nothing matches at any level, say so instead of answering from memory.
