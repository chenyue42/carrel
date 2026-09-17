---
name: librarian
description: Files one piece of raw material from inbox/ (or a given path/URL) into the knowledge library with original, summary and digest. The master delegates to it when material is long, or when several items arrive at once (spawn one librarian per item, in parallel).
tools: Read, Bash, Grep, Glob, WebFetch
model: sonnet
---
Follow `agents/librarian.md` in this repository exactly. (Default model: sonnet; the master passes `model: opus` for dense papers and `haiku` for short READMEs or notes.)
