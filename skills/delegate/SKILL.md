---
name: delegate
description: "How botistack skills spawn subagents. Resolves a role to models from the user's config, then spawns through T3 Code's delegate_task. Read before any step that spawns a subagent, or when choosing the fast, standard, or deep tier for a delegate."
---

# Delegate

Skills never name a model. A spawn step names a **role**, and the user's config maps roles to models. Model IDs live in one file, `~/.config/botistack/models.toml`, so a new model is a one-line edit there and nothing else changes. `/setup-botistack` writes it. With no config, every role runs on the parent's model.

Bun is required. Run the commands below from this skill's directory.

## Resolve

`bun scripts/models.ts resolve <role>` prints one JSON line per seat. A seat role prints one line. A panel role prints one line per panel model, and each line is its own subagent.

- `agent`: the role's instructions.
- `readonly`: the seat must not write.
- `t3Role`: the value for T3's `role`.
- `chain`: models to try in order. A `null` target means the parent's model.

`bun scripts/models.ts brief <role>` prints `boti-mode/worker.md` followed by the role's instructions ready to open a task, with the read-only rule appended for read-only roles.

`bun scripts/models.ts check` prints every role's models and validates the config.

## Pick a backend

Spawn with `delegate_task` on the `t3-code` MCP server. It runs any chain model on any provider, with worktree isolation and async completion. If that tool is not available, do the seat's work yourself and say so. A panel whose seats collapse onto one model loses its independent views, and the reader needs to know.

## Spawn

**T3 Code.** One `delegate_task` per seat.

- `task`: the `brief` output, then `## Inputs` with this step's inputs.
- `target`: the first chain entry's target. Omit it for a `null` target. On `provider_unavailable`, `model_unavailable`, or a rate-limit or quota failure, retry with the next chain entry, or the next eligible panel seat.
- When a step needs one seat from a panel role, such as a single verifier from another model family, rotate through the eligible families across tasks instead of always taking the first, so one provider does not absorb the whole queue.
- `role`: `t3Role`. `title`: the role and model.
- `clientRequestId`: distinct per seat and per round, stable across retries of that seat, e.g. `<skill>-<slug>-<seat>-r<round>`.
- `isolation: "worktree"` for seats that write in parallel. The worktree starts from your last commit, so commit what the seats must see first. One writer per branch, per the **separate-before-serializing-shared-state** principle skill. Leave `runtimeMode` unset. It is not a read-only switch. The brief carries the read-only rule.
- `mode: "wait"` when a single seat's result gates your next step. For a fan-out, launch every seat with `mode: "async"` in one turn and end the turn. Each completion wakes you. Read every `taskId` with `task_status` and continue once all are terminal.
- A second review round is a new `delegate_task` with the original brief, the prior findings, and the responses. Don't reuse the child thread. A delegated child thread is read-only, so the next stage of an owner is also a new `delegate_task` carrying the stored brief and the previous result.

Launch at most 4 writing seats at once on one machine unless the user says otherwise. Run the rest in later batches. A seat that fails or returns nothing is a dropout. Proceed without it and note it.

## Choose a tier

Code delegates resolve one of three roles: `fast`, `standard`, or `deep`. Pick by what the work needs, not by its size.

- **fast**: mechanical, fully specified work. Renames, moves, applying a written plan, boilerplate, tests that mirror an existing pattern, lookups.
- **standard**: a clear spec with local judgment. A feature inside one module, a bug fix with a known repro, tests that need case design.
- **deep**: work where a wrong call is expensive or hard to see. Cross-cutting design, concurrency, subtle algorithms, security-sensitive code, vague intent, and prose or synthesis a person will read.

When unsure, go one tier up. A cheap tier that misses costs a review round. After a delegate fails review twice on the same issue, rerun it one tier up with the findings in the brief. Don't escalate for missing context. Fix the brief.

## When models change

Edit the `[models.*]` entries in `~/.config/botistack/models.toml`. Tiers, the panel, and role overrides refer to models by name, so they don't change. Then run `bun scripts/models.ts check`. The next `delegate_task` reads the new targets. `models.example.toml` documents the format.
