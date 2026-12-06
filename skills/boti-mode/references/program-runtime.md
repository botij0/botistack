# Program runtime

Long programs (Autopilot-full, Autopilot-stack, Autonomous run, Shipping, and multi-phase plans) need five things. Children that run while the root keeps working, a wake on a cadence, liveness probes, a goal that survives turns, and recovery after a restart. This file says where T3 Code provides each.

## Runtime

T3 Code 0.1.0 or later runs a program in full. Its `t3-code` MCP server exposes `delegate_task` and `schedule_task`. A program does not run without them.

## Children

Spawn every child per the **delegate** skill. Writers get their own worktree with `isolation: "worktree"`, which starts from your last commit, so commit what children must see first. Launch with `mode: "async"`. A child can delegate its own children. Each completion wakes the root, so end the turn after spawning instead of polling.

A delegated child thread is read-only, so `t3_thread_send` to its `childThreadId` does not continue it. Start the next stage with a new `delegate_task` that carries the stored brief and the previous stage's result, and track the new `taskId`. A review round is a fresh child too, per the delegate skill.

Children never read the program dir. Their briefs carry what they need, pasted in full, or point at repo paths.

## Wake

Arm the tick with `schedule_task`. Pass `schedule: {type: "interval", everyMs: 1800000}` for 30 minutes and the playbook's tick prompt as `prompt`. Leave `bindToCurrentThread` on, so each run posts into this thread. Pause it with `update_scheduled_task` and `enabled: false` on an operator hold. Delete it with `delete_scheduled_task` at close. Never leave the cadence to memory or to completion notifications alone.

## Liveness

Probe a child with `task_status` by its `taskId`, list the program's threads with `t3_thread_list`, and read a child's latest actions with `t3_thread_read` and `view: "activity"`. Status alone is not progress. Only side effects count: commits, pushes, PR or check deltas, and program-dir rows. Stop a stuck child with `task_cancel`.

## Goal

On the operator's go, write the full program objective to `goal.md` in the program dir. Every tick and every resume re-reads it in full, along with the playbook the program runs, read from the installed boti-mode skill rather than from memory.

## Program dir

Keep program state in `.botistack/<program-slug>/` at the root of the main checkout, the directory above `git rev-parse --path-format=absolute --git-common-dir`. Add `.botistack/` to `.git/info/exclude` so it never commits. It holds `goal.md`, the plan, the decision trail, and any store the playbook names. Leave it intact at close. It is the postmortem.

## Restart

T3 Code resumes active threads after an update, crash, or machine restart while **Continue threads after restarts** is on, the default. A thread without saved provider resume state needs a new message. After any restart, re-read `goal.md` and the program dir, then reattach work by branch and PR rather than by task id. Respawn what no longer runs, from its stored brief plus current state.
