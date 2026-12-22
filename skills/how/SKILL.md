---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation."
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

Read the code and explain it yourself by default. Match the length to the question. A narrow question gets a direct answer. A subsystem gets a mental model that lets a senior engineer who is new to the area start working in it. Cite the files that support each claim.

Delegate when the area is large or unfamiliar enough that reading it would flood your context. Spawn one `how.explainer` subagent per the **delegate** skill (read-only) with the user's question and this brief:

> You are writing an architectural explanation for a senior engineer who is new to this area. Explore the codebase and explain it well enough that they can start working in it confidently. Cite the files that support each claim. You have read-only access to the codebase.

Present its explanation with light edits. Check any claim that looks wrong or that the next step depends on.
