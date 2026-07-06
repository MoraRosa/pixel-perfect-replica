#!/usr/bin/env bash
# Fails CI on forbidden user-facing copy: em-dashes, smart quotes,
# "just", "simply", "easy", and other lazy marketing filler.
# Docs are exempt; user-facing UI strings are not.
set -euo pipefail

echo "==> Scanning UI copy for forbidden patterns..."

FILES=$(git ls-files \
  | grep -vE '^(_prototype/|docs/|.*\.md$|scripts/)' \
  | grep -E '\.(tsx|jsx|html)$' \
  || true)

FAILED=0

# Typographic characters that must never appear in source.
# em-dash U+2014, en-dash U+2013, curly quotes U+2018-201D, ellipsis U+2026
for f in $FILES; do
  if LC_ALL=C grep -Pn '[\xe2][\x80][\x93\x94\x98\x99\x9c\x9d\xa6]' "$f" >/dev/null 2>&1; then
    echo "FAIL: smart punctuation in $f (use plain ASCII: - or --, straight quotes, three dots)"
    LC_ALL=C grep -Pn '[\xe2][\x80][\x93\x94\x98\x99\x9c\x9d\xa6]' "$f" | head -3
    FAILED=1
  fi
done

# Forbidden marketing filler in JSX text nodes.
BANNED_WORDS='\b(just|simply|easy|easily|effortless|seamless|leverage|revolutionize|game-changer|next-gen|cutting-edge)\b'
for f in $FILES; do
  if grep -InE ">.*$BANNED_WORDS.*<" "$f" >/dev/null 2>&1; then
    echo "FAIL: banned marketing word in user-facing copy: $f"
    grep -InE ">.*$BANNED_WORDS.*<" "$f" | head -3
    FAILED=1
  fi
done

if [ "$FAILED" -eq 1 ]; then
  exit 1
fi

echo "OK: copy is clean."
