### Feature

**Done when** the new behavior works on the surface its user touches, you have read the whole diff, and the diff holds nothing the behavior doesn't need.

- Know the subsystem before you change it. Read it yourself, or use the **how** skill when it is large or unfamiliar.
- Name the data shape before the logic. Use the **architect** skill when the change crosses a module boundary and the wrong shape would be expensive to undo.
- Split the work only when slices touch disjoint files. Shared types and interfaces land first. One owner keeps coupled work.
- Port an improvement to a shared primitive to every consumer, and check each one.
- Re-read the source before you edit a file derived from upstream.
- Commit in small, ordered units that each pass on their own.
- Finish with `playbooks/opening-a-pr.md`.

**Reply:** what you built, what you chose and why, how you checked it, open decisions. Tables for design alternatives.
