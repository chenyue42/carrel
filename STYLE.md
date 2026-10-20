# Writing rules

The user's rules for notes, reports and summaries. These starter rules come from research on how readers process prose and how language models write, which `docs/design.md` lists. The user adds, sharpens and retires rules while reading. Edit by delta with `bin/km style add|edit|retire`, and never rewrite the file whole.

## Purpose and length
- S001 Open with what the text is for and whom it serves. State the main point early, then support it.
- S002 Include a detail only when the main point needs it. Leave the rest in the source and cite it. A summary of a source is an index of about one page.
- S003 Say each thing once. Cut closing summaries that repeat a paragraph and sentences that only announce what comes next.

## Sentences
- S004 Give each sentence one point. Put the subject and its verb near the start and close together.
- S005 Use a verb for an action and name who acts. Write "the server reads the table" instead of "the reading of the table by the server".
- S006 Write finite clauses. Give an idea its own clause or sentence instead of an -ing tail such as ", making it faster".
- S007 Keep colons and semicolons out of running prose, and use at most two commas in a sentence. A colon may end a sentence that introduces a list or a displayed formula.
- S008 Let sentence length vary. Most sentences run between 10 and 25 words, and none runs past about 35.

## Flow
- S009 Begin a sentence with what the reader already has, usually the topic of the sentence before. End it with the new information, where readers put the stress.
- S010 Name the link between clauses with because, so, if or but. A bare comma or "and" hides it.

## Words and marks
- S011 Prefer plain words. Avoid the words that language models overuse, which `bin/km-stylecheck` lists, and em dashes in prose.
- S012 Use contrast only between two things the text has named. "Not just X, but Y" and "It is not X. It is Y." are emphasis devices, so leave them out.
- S013 Headings and bold labels are short noun phrases of two to five words, without a colon, dash or parenthesis. Bold a term only where it is defined.
- S014 List as many items as there are. Three is not a rhythm to aim for.
