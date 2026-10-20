---
name: revise
description: Procedure the agent follows to change what is already on the shelves — fix or extend an item, move it, merge two items, or remove one — so that every citation stays valid and the log says what happened.
---
Change the library following "Items and how they change" in `AGENTS.md`. Git keeps every old version, so change the item itself and never keep a copy.

**Fix or extend an item.** For our own writing, edit `original.*` in place so it reads as one current text, not as a patch on an old one. Update the card's digest and abstract if they changed. For a source, correct its summary and leave the original alone. Then run `bin/km revise ID --why "what changed"`.

**Move an item.** Run `bin/km mv ID AREA --why "..."`. The id stays the same, so no citation breaks. Give a new area an ABOUT paragraph.

**Merge overlapping items.** Pick the item that survives, usually the maintained document. Fold the other items' content into its original where a reader needs it, and rewrite so the result is one argument. Run `bin/km links ID` for each item you will remove, and point every citation at the survivor. Then run `bin/km rm OLD1 OLD2 --into KEEP --why "..."` with all the removed ids in one call.

**Remove an obsolete item.** Run `bin/km links ID`, point its citations elsewhere or delete them, then run `bin/km rm ID --why "..."`.

**Change a rule.** Use `bin/km rules`, `bin/km style` or `bin/km playbook` with `add`, `edit ID` or `retire ID`. Never rewrite a rule file whole. If the change alters how the library works, add a dated entry to the design record with the user's words.

Finish with `bin/km lint --quiet` and fix any error.
