### Refactoring

**Done when** behavior is provably unchanged and the code is easier to read. If it isn't easier to read, revert it.

The structure changes. The behavior does not. Split out a missing feature or a real bug you find, and ship the structural change first. A redesign goes to Feature. Large or cross-cutting work goes to the **figure-it-out** skill.

1. Pin current behavior before any structure moves, with a characterization test, snapshot, or equivalence harness. Type check and lint are not a pin.
2. Name the target shape, meaning the module layout, types, and call graph you would build today. It must delete branches, layers, or invalid states, not add indirection. Use the **architect** skill when it moves a module boundary.
3. Delete dead code and one-caller wrappers, then reshape in small steps that each keep the pin green. Migrate every caller and delete the old API in the same wave.
4. Check renames against strings, prose, and back-references, which tools miss.
5. Rerun the pin on the finished change. For a larger reshape, also diff old and new outputs or replay a recorded baseline.
6. Commit the subtraction, then the reshape, then follow-ups. Finish with `playbooks/opening-a-pr.md`.

**Reply:** the structure that changed, the pin you held it against, the equivalence proof, what got easier to read, what shipped and what got reverted.
