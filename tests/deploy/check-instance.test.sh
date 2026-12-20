#!/usr/bin/env bash
# Shell function intercepts curl, including malformed inputs. No network.
set -euo pipefail
probe_file=deploy/check-instance.sh

HEALTH_BODY='{"status":"ok"}'
READY_BODY='{"status":"ready"}'
curl() {
  [[ "$1" == -q && "$*" == *"--max-time"* && "$*" != *"--location"* ]] || return 21
  case "${!#}" in
    "$EXPECTED_ORIGIN/health") printf '%s\n%s' "$HEALTH_BODY" "${HEALTH_CODE:-200}" ;;
    "$EXPECTED_ORIGIN/ready") printf '%s\n%s' "$READY_BODY" "${READY_CODE:-200}" ;;
    *) return 22 ;;
  esac
}

check() {
  local status=0 output
  output=$( (set -e; source "$probe_file" "$3") 2>&1) || status=$?
  if [[ "$status" != "$1" || "$output" != *"$2"* || "$output" == *"SECRET"* ]]; then
    echo "Expected exit $1 with $2. Got $status." >&2
    exit 1
  fi
}

EXPECTED_ORIGIN=http://127.0.0.1:3101
check 0 '/ready — ready' 3101
READY_CODE=503 READY_BODY='{"status":"not_ready"}' check 1 '/ops' 3101
HEALTH_BODY='<html>SECRET</html>' check 1 'HTTP 200' 3101
HEALTH_CODE=301 check 1 'HTTP 301' 3101
check 1 'нет корректного ответа' 3000
EXPECTED_ORIGIN=https://messages.example.com
check 0 '/ready — ready' "$EXPECTED_ORIGIN/"
check 2 'HTTPS' 'https://SECRET@messages.example.com'
check 2 'HTTPS' "$EXPECTED_ORIGIN/?SECRET"
check 2 'HTTPS' 'http://messages.example.com'
check 2 'HTTPS' '65536'
echo 'ok - read-only checks: loopback, HTTPS, incidents, wrong body, redirects, failures and input validation'
