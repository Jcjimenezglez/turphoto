#!/usr/bin/env bash
# Read-only: is this Shoturo instance worth driving?
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
cd "$ROOT"

if [[ -z "${SHOTURO_EVIDENCE_DIR:-}" ]]; then
  LATEST="$(ls -1dt "$ROOT/.cursor/skills/verify-shoturo/evidence/"*/ 2>/dev/null | head -n 1 || true)"
  if [[ -n "$LATEST" && -f "${LATEST}session.env" ]]; then
    # shellcheck disable=SC1090
    source "${LATEST}session.env"
  fi
fi

PORT="${SHOTURO_PORT:-3000}"
BASE="http://127.0.0.1:${PORT}"
EVIDENCE="${SHOTURO_EVIDENCE_DIR:-$ROOT/.cursor/skills/verify-shoturo/evidence/ad-hoc}"
mkdir -p "$EVIDENCE"

HOME_FILE="$EVIDENCE/doctor-home.html"
PRICING_FILE="$EVIDENCE/doctor-pricing.html"
CONFIG_FILE="$EVIDENCE/doctor-pricing-config.json"
RESULT="$EVIDENCE/doctor.json"

curl_retry() {
  local url="$1" out="$2" code="000"
  local i
  for i in 1 2 3 4 5 6 7 8; do
    code="$(curl -sS -o "$out" -w '%{http_code}' "$url" || echo "000")"
    if [[ "$code" == "200" ]]; then
      echo "$code"
      return 0
    fi
    sleep "$i"
  done
  echo "$code"
}

HOME_CODE="$(curl_retry "$BASE/" "$HOME_FILE")"
PRICING_CODE="$(curl_retry "$BASE/pricing" "$PRICING_FILE")"
CONFIG_CODE="$(curl_retry "$BASE/api/pricing-config" "$CONFIG_FILE")"

HERO="Change the background. Fix the light. Same car, listing-ready."
CTA='aria-label="View Shoturo pricing and buy photo credits"'
NAV='aria-label="Main navigation"'
PACKS="One-time credit packs"

pass=true
reasons=()

[[ "$HOME_CODE" == "200" ]] || { pass=false; reasons+=("home_status_$HOME_CODE"); }
grep -q "$HERO" "$HOME_FILE" || { pass=false; reasons+=("missing_hero"); }
grep -q "$CTA" "$HOME_FILE" || { pass=false; reasons+=("missing_cta_aria"); }
grep -q "$NAV" "$HOME_FILE" || { pass=false; reasons+=("missing_main_nav"); }
grep -q 'href="/pricing"' "$HOME_FILE" || { pass=false; reasons+=("missing_pricing_href"); }

[[ "$PRICING_CODE" == "200" ]] || { pass=false; reasons+=("pricing_status_$PRICING_CODE"); }
grep -q "$PACKS" "$PRICING_FILE" || { pass=false; reasons+=("missing_pricing_copy"); }

[[ "$CONFIG_CODE" == "200" ]] || { pass=false; reasons+=("pricing_config_status_$CONFIG_CODE"); }
if ! grep -q '"plans"' "$CONFIG_FILE" 2>/dev/null; then
  pass=false
  reasons+=("pricing_config_not_json")
fi

# plans length 4 — cheap check without jq required
plan_hits="$(grep -o '"key":"casualHost"\|"key":"semiPro"\|"key":"fleet"\|"key":"largeFleet"' "$CONFIG_FILE" | wc -l | tr -d ' ')"
if [[ "$plan_hits" != "4" ]]; then
  pass=false
  reasons+=("expected_4_plan_keys_got_${plan_hits}")
fi

reason_json="$(printf '%s\n' "${reasons[@]+"${reasons[@]}"}" | python3 -c 'import json,sys; print(json.dumps([l.strip() for l in sys.stdin if l.strip()]))' 2>/dev/null || echo '[]')"

python3 - "$RESULT" "$pass" "$HOME_CODE" "$PRICING_CODE" "$CONFIG_CODE" "$reason_json" "$BASE" <<'PY'
import json, sys
path, passed, home, pricing, config, reasons, base = sys.argv[1:8]
doc = {
  "ok": passed == "true",
  "base": base,
  "homeStatus": home,
  "pricingStatus": pricing,
  "pricingConfigStatus": config,
  "reasons": json.loads(reasons),
}
open(path, "w").write(json.dumps(doc, indent=2) + "\n")
print(json.dumps(doc, indent=2))
PY

if [[ "$pass" != "true" ]]; then
  echo "Doctor FAIL — do not drive authenticated features on this instance."
  exit 1
fi
echo "Doctor PASS — marketing surface is worth driving."
