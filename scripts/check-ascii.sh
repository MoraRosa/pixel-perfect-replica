#!/usr/bin/env bash
# Fails CI if any tracked source file contains non-ASCII bytes.
# Docs, translation catalogs, and the prototype are exempt.
set -euo pipefail

echo "==> Scanning for non-ASCII bytes in source..."

FILES=$(git ls-files \
  | grep -vE '^(_prototype/|docs/|.*\.md$|.*\.mdx$|.*/i18n/.*|.*/locales/.*)' \
  | grep -E '\.(ts|tsx|js|jsx|json|yaml|yml|css|html|sh|sql)$' \
  || true)

FAILED=0
for f in $FILES; do
  # Auto-generated tooling files are exempt; they are not hand-authored source.
  if head -3 "$f" | grep -q 'AUTO-GENERATED'; then
    continue
  fi
  if LC_ALL=C grep -Pn '[^\x00-\x7F]' "$f" >/dev/null 2>&1; then
    echo "FAIL: non-ASCII bytes in $f"
    LC_ALL=C grep -Pn '[^\x00-\x7F]' "$f" | head -5
    FAILED=1
  fi
done

if [ "$FAILED" -eq 1 ]; then
  exit 1
fi

echo "OK: source is ASCII-only."
