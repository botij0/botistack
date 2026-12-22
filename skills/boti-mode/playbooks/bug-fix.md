### Bug fix

**Done when** the original repro passes on the surface where it failed, and runtime evidence explains why it failed. Every shipped line traces to that evidence. A change that "might help" is a hypothesis, so it does not ship.

1. Reproduce it yourself with the matching control skill, even when a debug protocol says to ask the user. If it won't fire, synthesize the trigger, tighten conditions, or add instrumentation. Ask the user only when you cannot reach the target, and say what you tried.
2. Find the cause. Take the split that rules out the most, get runtime evidence, and repeat until one mechanism survives. The **why** skill covers regression history. Revert whatever a refuted hypothesis motivated. Run a long hunt on a schedule per `references/program-runtime.md`.
3. Fix the cause with the smallest change the evidence justifies. Use the **architect** skill when the fix changes a module boundary.
4. Rerun the original repro. Passing unit tests do not replace it.
5. When the bug has a cheap local test path, commit the failing test before the fix, per the **tdd** skill. Skip the test when it would be expensive or integration-heavy.
6. Finish with `playbooks/opening-a-pr.md`.

**Reply:** what was broken, root cause, fix, how you verified. Paste failing-then-passing repro output verbatim.
