# Transcripts

Where a prior agent's trail lives, and how to read it. Read only this project's threads. Another project's are private chats, so never list or read them unless the user asks.

## T3 Code

A thread link looks like `[title](t3-thread://v1/<threadId>)`. Without one, find the thread with `t3_thread_list` on the current project. Narrow it with `titleContains`, and pass `includeSubagents: true` to see delegated children.

`t3_thread_read` with the `threadId` returns the thread's branch, worktree path, linked PR, and parent thread, plus a page of items. `view: "messages"` is the conversation. `view: "activity"` is what the agent did, tool calls and their results included. Page with `afterPosition` set to the previous page's `nextPosition`. A subagent's work is in its own thread, not its parent's.

## Reading one

A transcript is bulk. Page it inside a subagent that returns a reduced timeline, per the **guard-the-context-window** principle skill. Grade what the agent did from the activity view, never from its own summary.
