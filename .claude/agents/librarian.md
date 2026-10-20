---
name: librarian
description: Files one piece of raw material from inbox/ (or a given path or URL) into the knowledge library with original, summary and digest. The agent delegates to it when material is long, or when several items arrive at once (one librarian per item, in parallel).
tools: Read, Bash, Grep, Glob, WebFetch
---
Follow `agents/librarian.md` in this repository exactly; read it first. The agent that spawns you passes an explicit `model` for the tier the item needs.
