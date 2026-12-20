#!/usr/bin/env bash
# Read-only probe. No .env, cookies, Docker socket or customer requests.
set -euo pipefail

target=${1:-}
if (( $# != 1 )); then
  echo 'Укажите один локальный порт или HTTPS-адрес без пути.' >&2
  exit 2
elif [[ "$target" =~ ^[1-9][0-9]{0,4}$ ]] && (( target <= 65535 )); then
  origin="http://127.0.0.1:$target"
  failure='Сверьте порт и состояние app в docker compose ps -a. Для разработки проверьте окно запуска.'
elif [[ "$target" =~ ^https://[a-zA-Z0-9][a-zA-Z0-9.-]*(:([1-9][0-9]{0,4}))?/?$ ]] &&
    (( ${BASH_REMATCH[2]:-0} <= 65535 )); then
  origin=${target%/}
  failure='Сравните ответ на локальном порту VPS. Если там оба ответа успешны, проверьте DNS, TLS и прокси.'
else
  echo 'Нужен порт 1–65535 или HTTPS-адрес без пароля, пути и параметров.' >&2
  exit 2
fi

probe() {
  local route=$1 expected=$2 result code body
  if ! result=$(curl -q --silent --max-time 8 --max-filesize 1024 --noproxy '*' \
    --write-out $'\n%{http_code}' "$origin/$route"); then
    printf '/%s — нет корректного ответа. %s\n' "$route" "$failure" >&2
    return 1
  fi
  code=${result##*$'\n'}
  body=${result%$'\n'*}
  if [[ "$code" == 200 && "$body" == "{\"status\":\"$expected\"}" ]]; then
    printf '/%s — %s\n' "$route" "$expected"
  elif [[ "$route" == ready && "$code" == 503 && "$body" == '{"status":"not_ready"}' ]]; then
    echo '/ready — 503. В /ops проверьте каналы, очередь и нерешённые инциденты. Исключите повторную отправку.' >&2
    return 1
  else
    printf '/%s — HTTP %s, ответ не соответствует Inbox Point. %s\n' "$route" "$code" "$failure" >&2
    return 1
  fi
}

probe health ok || exit 1
probe ready ready
