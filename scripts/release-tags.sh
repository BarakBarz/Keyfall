#!/usr/bin/env bash
# Creates a tag and a GitHub release for every version in package.json that has none yet.
# Walks main's history (first parent, oldest first) and tags the commit where each version first appeared.
# Run by scripts/release.py tag, from .github/workflows/deploy.yml. DRY_RUN=1 prints what it would do.
set -euo pipefail

prev=""
for c in $(git log --first-parent --reverse --format=%H -- package.json); do
  v=$(git show "$c:package.json" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).version||"")}catch(e){}})')
  [ -z "$v" ] && continue
  [ "$v" = "$prev" ] && continue
  prev="$v"
  tag="v$v"
  if git rev-parse -q --verify "refs/tags/$tag" >/dev/null; then
    echo "$tag exists"
    continue
  fi
  # A merge commit's body is the PR title; otherwise use the commit subject.
  title=$(git log -1 --format=%b "$c" | sed -n '1p')
  [ -z "$title" ] && title=$(git log -1 --format=%s "$c")
  title="${title% (v*)}"
  pr=$(git log -1 --format=%s "$c" | grep -o '#[0-9]*' | head -1 || true)
  notes="Keyfall $v${pr:+ (PR $pr)}. Commit $c."
  echo "create $tag at ${c:0:7}: $title"
  if [ "${DRY_RUN:-}" != "1" ]; then
    gh release create "$tag" --target "$c" --title "$tag — $title" --notes "$notes"
  fi
done
