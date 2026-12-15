#!/usr/bin/env bash
# Start Shoturo next dev and record PID/log under SHOTURO_EVIDENCE_DIR.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
cd "$ROOT"

if [[ ! -d node_modules ]]; then
  npm install
fi

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
EVIDENCE="${SHOTURO_EVIDENCE_DIR:-$ROOT/.cursor/skills/verify-shoturo/evidence/$STAMP}"
mkdir -p "$EVIDENCE"
export SHOTURO_EVIDENCE_DIR="$EVIDENCE"

PORT="${SHOTURO_PORT:-3000}"
LOG="$EVIDENCE/next-dev.log"
PID_FILE="${SHOTURO_PID_FILE:-$EVIDENCE/next.pid}"

# Persist paths for later helpers in this shell (and a file for others).
printf '%s\n' "$EVIDENCE" > "$EVIDENCE/evidence-dir.txt"
printf '%s\n' "$PORT" > "$EVIDENCE/port.txt"

echo "Evidence: $EVIDENCE"
echo "Starting npm run dev -- -p $PORT"

# new process group so cleanup can signal only this launch
set +e
npm run dev -- -p "$PORT" >"$LOG" 2>&1 &
DEV_PID=$!
set -e
echo "$DEV_PID" > "$PID_FILE"
echo "PID $DEV_PID"

READY=0
for i in $(seq 1 90); do
  if grep -Eqi 'Ready|started server|Local:' "$LOG" 2>/dev/null; then
    READY=1
    break
  fi
  if ! kill -0 "$DEV_PID" 2>/dev/null; then
    echo "dev process exited before ready. Log:"
    cat "$LOG"
    exit 1
  fi
  CODE="$(curl -sS -o /tmp/shoturo-launch-home.html -w '%{http_code}' "http://127.0.0.1:${PORT}/" || true)"
  if [[ "$CODE" == "200" ]] && grep -q "Change the background. Fix the light" /tmp/shoturo-launch-home.html; then
    READY=1
    break
  fi
  sleep 1
done

if [[ "$READY" -ne 1 ]]; then
  echo "Timed out waiting for dev server. Last log:"
  tail -n 80 "$LOG" || true
  exit 1
fi

echo "Launch usable check: curl homepage (doctor owns pass/fail)"
echo "SHOTURO_EVIDENCE_DIR=$EVIDENCE"
echo "SHOTURO_PID_FILE=$PID_FILE"
echo "SHOTURO_PORT=$PORT"
# Write a small env file other scripts can source
cat > "$EVIDENCE/session.env" <<EOF
export SHOTURO_EVIDENCE_DIR="$EVIDENCE"
export SHOTURO_PID_FILE="$PID_FILE"
export SHOTURO_PORT="$PORT"
export SHOTURO_LOG="$LOG"
EOF
echo "Source $EVIDENCE/session.env in another shell if needed."
