# botistack

Adaptation of Cursor's pstack plugin made by Lauren Tan to my own needs. Built for T3 Code.

## Install

```bash
./install.sh
```

It symlinks every folder in `skills/` into `~/.agents/skills/`, which T3's OpenCode provider reads, and into `~/.claude/skills/` when Claude Code is installed. Rerun it after adding a skill. A real directory in the way moves to `~/.agents/skills-backup-<date>/`. The links point at this checkout, so the branch checked out here is the version your agents run.

Then run `/setup-botistack` to choose models. It needs [Bun](https://bun.sh).

## Models

Skills never name a model. Each subagent spawn names a **role**, and one config file maps roles to models, so a new model is a one-line edit.

`~/.config/botistack/models.toml` has four parts. `skills/delegate/models.example.toml` documents the format.

- `[models.<name>]` holds the provider, model id, and options such as effort. Model ids live only here.
- `[tiers]` maps `fast`, `standard`, and `deep` to a fallback list of model names. Code delegates pick a tier by difficulty, per the **delegate** skill's tier guide.
- `panel` lists the models for multi-model work. Arena, interrogate, and swarm races spawn one subagent per entry.
- `[roles]` overrides any role, e.g. a bigger interrogate panel or a cheaper how explainer.

`inherit` in any list means the parent's model. With no config file, every role inherits.

```bash
cd skills/delegate
bun scripts/models.ts check    # every role with its models, and any config errors
bun test                       # the script's tests
```

When a model changes, edit its `[models.*]` entry, then run `check`.

## How spawning works

`delegate_task` on the `t3-code` MCP server runs each seat on its configured provider and model, with worktree isolation for parallel writers. It needs T3 Code 0.1.0 or later, where Orchestrator V2 is stable. A delegated child thread is read-only, so the next stage is a new `delegate_task`. If the tool is missing, the seat's work is done inline.

Role instructions live with their skill, in `skills/<skill>/agents/` (or `skills/delegate/agents/general.md`), and `models.ts brief` prepends `skills/boti-mode/worker.md` before the role brief.

Long programs (both autopilots, autonomous runs, and multi-phase plans) run on T3 Code 0.1.0 or later, which gives async owners, a scheduled 30-minute audit tick, and restart recovery. `skills/boti-mode/references/program-runtime.md` has the details.

## Checks

`bun skills/boti-mode/scripts/check-skills.ts` validates every skill's frontmatter, relative links, referenced paths, and bold skill names. Pass skill names to check only those.

## Pending

Done: one-file `how`, `why`, `architect`, and proof-by-execution `interrogate`, `worker.md` prepended automatically via `delegate`, `ketchup`, `in-your-own-words`, `sharpen`, `reframe`, `benchmark-checklist`, `principle-explain-the-number`, `correct`, `no-prose`, `reflect`, `next`, upgraded `eval` and autopilot playbooks, `schedule_task` wakes in place of Cursor's `/loop`, Linux-compatible `worktree-audit.sh`, `watch-pr` pagination/fork/deadline fixes, `scripts/orch` retirement, skill format checks, and T3 transcripts.

- `Boti-mode`:
  - Bugbot is Cursor's reviewer. `references/bugbot-triage.md` assumes it, and `watch-pr` counts its passes.
