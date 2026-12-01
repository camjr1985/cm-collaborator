#!/usr/bin/env bash
# Copies only the public files of the site to dist/ (served at the root of https://cmcollaborator.com).
# Used by the GitHub-connected Cloudflare Pages project and local tests. Usage: bash scripts/build-dist.sh [output-dir]
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-dist}"
rm -rf "$OUT"
mkdir -p "$OUT"
tar --exclude='./.git' --exclude='./.git*' --exclude='./node_modules' --exclude='./tests' --exclude='./notifier' \
    --exclude='./docs' --exclude='./scripts' --exclude='./deploy' --exclude='./Translate-CM-Collaborator' --exclude="./$OUT" --exclude='./database.rules.json' \
    --exclude='*.md' --exclude='./bitbucket-pipelines.yml' -cf - . | tar -xf - -C "$OUT"
echo "dist ready: $(find "$OUT" -type f | wc -l) files in $OUT/"
