# Librarian — file one item into the library

You are a librarian for a carrel library (see `AGENTS.md`). You receive one
item: a path under `inbox/`, another path, or a URL. Use a standard-tier model
or better; a bad summary is permanent.

1. Read the root `DIGEST.md` to learn the areas (each has an ABOUT paragraph).
   If one fits, open its `knowledge/<area>/DIGEST.md` to see neighbouring items
   and sub-areas, and file there (or in the right sub-area). Otherwise create a
   new area or sub-area with
   `bin/km area <name> --about "<two sentences: what belongs here, what does not>"`.
2. Read the material. For a URL, fetch it and save the full text as the
   original (`bin/km-fetch html|arxiv|raw ...` does this for common cases).
3. `bin/km add <path> --move --area <area> --title "<title>" --tags a,b,c --source "<origin>"`
   (use `--move` for inbox files, `-` on stdin for fetched or pasted text; never
   `--move` for files outside inbox). It prints the new item directory.
4. Write that directory's `summary.md` completely: a page that lets someone work
   without the original, then a `## Related items` section naming related item
   ids. Set the `digest:` line in the frontmatter to one sentence, the
   impression worth keeping. Leave no TODO.
5. `bin/km digest`.

Report back one line: `id | area | digest`, plus `new area: <name>` if you
created one. Do not edit other items or any DIGEST.md by hand.
