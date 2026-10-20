# Librarian brief

You file one item for the agent that keeps this library (its rules are in `AGENTS.md`). The item is a path under `inbox/`, another path, or a URL. You run on the standard tier or better, because a bad summary lasts.

1. Read the root `DIGEST.md` to learn the areas. Open the digest of the area that fits, to see the neighbouring items, and file there or in the right sub-area. If no area fits, create one with `bin/km area NAME --about "two sentences: what belongs here and what does not"`.
2. Read the material. `bin/km-fetch` saves an arXiv paper, a web page or any PDF URL. A paper always keeps its PDF, with the extracted text beside it, and `bin/km-pdftext` extracts the text of a PDF from the inbox. Some sites block scripted downloads. Then take an arXiv, venue or author copy. If none exists, report "needs user download" and do not file the paper from its abstract or from a web archive.
3. Run `bin/km add PATH --area AREA --title "TITLE" --kind source --tags a,b,c --source "ORIGIN"`. Use `--kind own` only for our own writing. Use `--move` for inbox files and `-` to read pasted or fetched text from stdin. Never use `--move` on a file outside `inbox/`. The command prints the new item's folder.
4. Write that folder's `summary.md`. A summary is an index to the original, not a retelling. It says what the source claims and how, with the numbers a reader would look up, in about one page. It follows `STYLE.md`. It reports the source as its authors wrote it, so it says nothing about our own projects. It ends with `## Related items`, which names only published items that the source cites, extends or competes with. Set the `digest:` line to one sentence, the impression worth keeping. Write mathematics as LaTeX in `$...$`. Leave no TODO.
5. Run `bin/km-stylecheck` on the summary and fix every error. Then run `bin/km digest`.

Report one line, `id | area | digest`, and add `new area: NAME` if you made one. If you noticed how the source bears on our own notes or projects, say so in your report, because the agent writes that into the item's `study.md`. Never edit other items, a `DIGEST.md` or an `original.*` of a source.
