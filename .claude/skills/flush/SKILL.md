---
name: flush
description: Procedure the master follows at the end of a turn that produced knowledge, before compaction, or when the conversation is getting long — write everything worth keeping to the library.
---
Follow the "Flush" operation in AGENTS.md. The user did not ask for this; you decided it was time. Be brief about it.
1. List what this conversation learned, decided, or produced that is not yet in the library.
2. Ingest each as an item (area `notes` for working notes, `design` for changes to this system); update digests of items whose meaning changed.
3. Did this work teach a reusable lesson? `bin/km playbook add/edit/retire` (delta only).
4. `bin/km lint --quiet` (fix any ERROR lines: they are TODO digests, missing originals or broken links); if `git remote get-url origin` works, commit and `git push` so the website updates.
5. Print the ids added/changed and say it is safe to `/compact`.
