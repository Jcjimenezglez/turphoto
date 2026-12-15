#!/usr/bin/env bash
# Stop only the next process this skill launched. Keep evidence.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"

if [[ -z "${SHOTURO_PID_FILE:-}" ]]; then
  if [[ -n "${SHOTURO_EVIDENCE_DIR:-}" && -f "$SHOTURO_EVIDENCE_DIR/session.env" ]]; then
    # shellcheck disable=SC1090
    source "$SHOTURO_EVIDENCE_DIR/session.env"
  else
    LATEST="$(ls -1dt "$ROOT/.cursor/skills/verify-shoturo/evidence/"*/ 2>/dev/null | head -n 1 || true)"
    if [[ -n "$LATEST" && -f "${LATEST}session.env" ]]; then
      # shellcheck disable=SC1090
      source "${LATEST}session.env"
    fi
  fi
fi

if [[ -z "${SHOTURO_PID_FILE:-}" || ! -f "$SHOTURO_PID_FILE" ]]; then
  echo "No SHOTURO_PID_FILE — nothing to kill. Evidence left in place."
  exit 0
fi

PID="$(tr -d '[:space:]' < "$SHOTURO_PID_FILE")"
if [[ -z "$PID" ]]; then
  echo "Empty pid file."
  exit 0
fi

if kill -0 "$PID" 2>/dev/null; then
  # Signal the process group started by launch.sh's background job
  kill -TERM -"$PID" 2>/dev/null || kill -TERM "$PID" 2>/dev/null || true
  for _ in $(seq 1 20); do
    kill -0 "$PID" 2>/dev/null || break
    sleep 0.25
  done
  if kill -0 "$PID" 2>/dev/null; then
    kill -KILL -"$PID" 2>/dev/null || kill -KILL "$PID" 2>/dev/null || true
  fi
  echo "Stopped PID $PID"
else
  echo "PID $PID already gone"
fi

echo "Evidence directory (must still exist): ${SHOTURO_EVIDENCE_DIR:-unknown}"
ls -la "${SHOTURO_EVIDENCE_DIR:-.}" | head
