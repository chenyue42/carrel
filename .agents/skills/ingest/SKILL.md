---
name: ingest
description: Procedure the agent follows, on its own judgement or through a librarian, to file material into the library with original, summary and digest.
---
File what the invocation named, following "File as you go" in `AGENTS.md`.

1. Look for the document it belongs in before you add anything. If the material extends one of our maintained documents or a living draft, revise that item instead (see the `revise` skill).
2. A path becomes `bin/km add PATH ...`. A URL is fetched with `bin/km-fetch`, which keeps a paper's PDF. Pasted text goes in verbatim through `bin/km add - ...`. Pass `--kind source` for someone else's work and `--kind own` for ours.
3. Write `summary.md` in full. For a source it is an index to the original in about one page. For our own writing it is a card with the digest, an abstract of a few sentences and the related items. Follow `STYLE.md`, set `digest:`, and end with `## Related items`.
4. Run `bin/km-stylecheck` on what you wrote and fix every error. Then run `bin/km digest`.
5. If a source meets something already filed, write how it bears on our work in the item's `study.md`. That page is our writing, so revise it in place later.
6. Several items, or long ones, go to librarians, one per item and in parallel, each with `agents/librarian.md` as its brief and an explicit tier. Without helpers, file them yourself one at a time.

End by printing the new id, its area and its digest line.
