#!/usr/bin/env bash
# Fails CI if any Replit reference sneaks into shipped code.
# _prototype/ is excluded because it is reference-only and never built.
set -euo pipefail

echo "==> Scanning for Replit references..."

# Case-insensitive search for 'replit' anywhere in tracked files, minus safe zones.
MATCHES=$(git ls-files \
  | grep -vE '^(_prototype/|\.lovable/|scripts/check-no-replit\.sh$|docs/vision\.md$|README\.md$|package\.json$|\.github/workflows/.*)' \
  | xargs -r grep -InEi 'replit|REPL_ID|REPL_SLUG|REPL_OWNER|\.replit' \
  || true)

if [ -n "$MATCHES" ]; then
  echo "FAIL: Replit references found in shipped code:"
  echo "$MATCHES"
  exit 1
fi

echo "OK: no Replit references."
