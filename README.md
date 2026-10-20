# botistack

Adaptation of Cursor's pstack plugin made by Lauren Tan to my own needs. Built for T3 Code.

## Install

Symlink or copy every folder in `skills/` into one skills directory. T3's OpenCode provider reads `~/.agents/skills/`. Keep them together, because the delegate script finds each role's agent file relative to its own location.

```bash
for skill in skills/*/; do ln -sfn "$PWD/$skill" ~/.agents/skills/; done
```

Then run `/setup-botistack` to choose models. It needs [Bun](https://bun.sh).

## Models

Skills never name a model. Each subagent spawn names a **role**, and one config file maps roles to models, so a new model is a one-line edit.

`~/.config/botistack/models.toml` has four parts. `skills/delegate/models.example.toml` documents the format.

- `[models.<name>]` holds the provider, model id, and options such as effort. Model ids live only here.
- `[tiers]` maps `fast`, `standard`, and `deep` to a fallback list of model names. Code delegates pick a tier by difficulty, per the **delegate** skill's tier guide.
- `panel` lists the models for multi-model work. Arena, architect, interrogate, and swarm races spawn one subagent per entry.
- `[roles]` overrides any role, e.g. a bigger interrogate panel or a cheaper how explorer.

`inherit` in any list means the parent's model. With no config file, every role inherits.

```bash
cd skills/delegate
bun scripts/models.ts check    # every role with its models, and any config errors
bun test                       # the script's tests
```

When a model changes, edit its `[models.*]` entry, then run `check`.

## How spawning works

`delegate_task` on the `t3-code` MCP server runs each seat on its configured provider and model, with worktree isolation for parallel writers. It needs T3 Code 0.1.0 or later, where Orchestrator V2 is stable. A delegated child thread is read-only, so the next stage is a new `delegate_task`. If the tool is missing, the seat's work is done inline.

Role instructions live with their skill, in `skills/<skill>/agents/`, and the brief is pasted into the task.

Long programs (orchestrate, both autopilots, and multi-phase plans) run on T3 Code 0.1.0 or later, which gives async owners, a scheduled 30-minute audit tick, and restart recovery. `skills/boti-mode/references/program-runtime.md` has the details.

## Checks

`bun skills/boti-mode/scripts/check-skills.ts` validates every skill's frontmatter, relative links, referenced paths, and bold skill names. Pass skill names to check only those.

## Pending

Done: how and why agents, architect runner agent, arena and swarm on local subagents, interrogate and no-comments roles, the Comment Sicko agent, the boti-mode Subagents section, the model choices in the bug-fix, feature, perf-issue, refactoring, hillclimb, and multi-phase-plan playbooks, architect's delegated fill-in with a deviations log, local program runtime for orchestrate, the autopilots, shipping, and multi-phase plans, skill format rules and checks for authoring a skill, and T3 transcripts for session pickup, eval, recall, and show-me-your-work.

- `Why` skill. The source playbooks need adapting to the sources we use (Shortcut, Google Docs...). Inside `references/sources/`, add one playbook per source just like the examples. `source-playbook.md` still points at example files that don't exist.

- `Boti-mode`:
  - `/loop` is Cursor's command. Autonomous-run, babysit, bug-fix, and visual-parity still name it. `references/program-runtime.md` covers the wake they need.
  - Worktree cleanup. `scripts/worktree-audit.sh` reads Cursor's transcript dir and uses macOS-only `stat -f` and `date -r`. The playbook's cache step names Cursor's app data.
  - Bugbot is Cursor's reviewer. Babysit, the autopilots, and `references/bugbot-triage.md` assume it, and `watch-pr` counts its passes.
