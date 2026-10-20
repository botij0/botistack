---
name: setup-botistack
description: "Choose which models botistack's subagents run on, per difficulty tier, for the multi-model panel, and per role where a default doesn't fit. Discovers models from T3 Code, reviews every role before writing ~/.config/botistack/models.toml, and checks it. Use for /setup-botistack, 'configure botistack models', or when a model is added, retired, or renamed."
---

# Setup botistack

Write `~/.config/botistack/models.toml`, the only place botistack names models. The **delegate** skill resolves every subagent spawn through it. Its `models.example.toml` is the format reference. The scripts below live in the delegate skill's directory.

## Steps

### 1. Discover models

- **T3 Code.** Call `orchestrator_capabilities` on the `t3-code` MCP server. Keep only provider instances that can run child tasks. Record each instance id, its model ids, and the option ids and values each model advertises, such as `variant`, `effort`, or `reasoningEffort`.
- **The user.** Ask them to paste the model ids they can use.

Never write a model id you have not confirmed is available.

### 2. Load current state

If the config exists, run `bun scripts/models.ts check` and treat its models, tiers, panel, and role overrides as the current choices. Flag any model id that discovery no longer lists. A `[roles]` key that check reports as an unknown role is from a retired role. Drop it and list it in step 4.

### 3. Choose tiers and panel

Ask with structured questions where T3 offers them. Show the current choice for each slot.

- **fast**: the cheapest model that writes correct code from a full spec.
- **standard**: a strong general coding model.
- **deep**: the strongest reasoning model. It also writes prose and synthesis.
- **panel**: three or more models from different families, for arena, architect, and interrogate. Same-family models share blind spots.
- **Effort** per model, from the option values discovery found.

Each tier is a fallback list. A seat runs on its first available model, so add a second model, or `inherit` for the parent's model, when the first may go unavailable.

### 4. Review every role

Give each model a short lowercase name and write a draft in the example's shape to a temporary file, keeping the role overrides from step 2. Run `bun scripts/models.ts check --config <draft>`. It reports every problem at once. Fix them and rerun until it passes. Show the user its role table, which lists every role with the models it will run on. Also list each retired role step 2 dropped.

Ask whether to accept the table or change specific roles. Offer the tiers, `panel`, the model names, and `inherit` as values. A change becomes a `[roles]` entry. On a seat role, a list is a fallback chain. On a panel role, a list is the seats, one subagent per entry, so its length sets the count. `arena.judge` spawns one seat from its list, from a family other than the parent's when it can. Rerun check on the draft after each change and show the table again, until the user accepts.

### 5. Write the config

Write the accepted draft to `~/.config/botistack/models.toml`. Overwrite the whole file so reruns stay idempotent. `$XDG_CONFIG_HOME` replaces `~/.config` when set. Run `bun scripts/models.ts check` once more to confirm it reads the written file.

### 6. Confirm

Tell the user the config was written. The next `delegate_task` reads it. To change a model later, edit its `[models.*]` entry and run check, or rerun this skill.
