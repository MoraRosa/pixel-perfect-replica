#!/usr/bin/env bash
# Fails CI if a vendor brand name appears outside its adapter directory.
# Vendor names are allowed ONLY in:
#   - backend/src/adapters/outbound/<vendor>/
#   - docs/
#   - _prototype/
#   - this script itself
#
# Everywhere else (domain, UI copy, application layer) must use neutral
# terminology: "payment provider", "email provider", "accounting integration".
set -euo pipefail

echo "==> Scanning for vendor names leaking outside adapters..."

VENDORS='Stripe|Adyen|Braintree|Resend|SendGrid|Mailgun|Postmark|QuickBooks|Xero|Shippo|EasyPost|Twilio|Cloudflare|AWS|SES'

FILES=$(git ls-files \
  | grep -vE '^(_prototype/|docs/|scripts/|\.lovable/|backend/src/adapters/outbound/)' \
  | grep -vE '(^|/)README\.md$' \
  | grep -E '\.(ts|tsx|js|jsx|json|yaml|yml|md|mdx|html|css|sql)$' \
  || true)

FAILED=0
for f in $FILES; do
  # Allow the exact package name imports for shared packages if needed - none for now.
  if grep -InE "\b($VENDORS)\b" "$f" >/dev/null 2>&1; then
    echo "FAIL: vendor name leaked outside adapter layer: $f"
    grep -InE "\b($VENDORS)\b" "$f" | head -3
    FAILED=1
  fi
done

if [ "$FAILED" -eq 1 ]; then
  echo ""
  echo "Vendor names must live only in backend/src/adapters/outbound/<vendor>/."
  echo "Use neutral terms in domain, application, and UI code."
  exit 1
fi

echo "OK: no vendor names outside adapters."
