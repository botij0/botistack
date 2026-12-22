#!/usr/bin/env bash
# Link every botistack skill into ~/.agents/skills, and into ~/.claude/skills when Claude Code is present.
# Safe to rerun. A real directory in the way is moved to a dated backup, never deleted.
set -euo pipefail

# Link to the main checkout even when run from a worktree, because worktrees get deleted.
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$(dirname "$(git -C "$here" rev-parse --path-format=absolute --git-common-dir)")
agents=$HOME/.agents/skills
claude=$HOME/.claude/skills
backup=$HOME/.agents/skills-backup-$(date +%Y%m%d-%H%M%S)

link() { # <target> <link path> <backup subdirectory>
  if [ -e "$2" ] && [ ! -L "$2" ]; then
    mkdir -p "$backup/$3"
    mv "$2" "$backup/$3/"
    echo "moved $2 to $backup/$3/"
  fi
  ln -sfn "$1" "$2"
}

mkdir -p "$agents"
[ -d "$HOME/.claude" ] && mkdir -p "$claude"
count=0
for dir in "$root"/skills/*/; do
  name=$(basename "$dir")
  link "$root/skills/$name" "$agents/$name" agents
  [ -d "$claude" ] && link "$agents/$name" "$claude/$name" claude
  count=$((count + 1))
done
echo "linked $count skills from $root/skills"
