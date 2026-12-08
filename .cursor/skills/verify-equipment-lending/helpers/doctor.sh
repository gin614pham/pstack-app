#!/usr/bin/env bash
set -euo pipefail

RUN_DIR="$(cd "$(dirname "$0")/.." && pwd)/.run"
PID_FILE="$RUN_DIR/server.pid"
META_FILE="$RUN_DIR/meta.env"
PORT="${VERIFY_PORT:-8891}"

if [[ -f "$META_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$META_FILE"
  PORT="${VERIFY_PORT:-$PORT}"
fi

if [[ ! -f "$PID_FILE" ]]; then
  echo "doctor FAIL: missing pid file $PID_FILE (run serve.sh first)" >&2
  exit 1
fi

pid="$(cat "$PID_FILE")"
if ! kill -0 "$pid" 2>/dev/null; then
  echo "doctor FAIL: pid $pid is not running" >&2
  exit 1
fi

if ! lsof -nP -iTCP:"$PORT" -sTCP:LISTEN 2>/dev/null | grep -q " $pid "; then
  # Some systems show COMMAND only; fall back to port ownership check.
  if ! lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "doctor FAIL: nothing listening on port $PORT" >&2
    exit 1
  fi
fi

body="$(curl -fsS "http://127.0.0.1:${PORT}/index.html" || true)"
if ! grep -q "<title>Đặt trước thiết bị</title>" <<<"$body"; then
  echo "doctor FAIL: unexpected page body on port $PORT" >&2
  exit 1
fi
if ! grep -q 'src="notice.js"' <<<"$body"; then
  echo "doctor FAIL: index.html does not load notice.js on port $PORT" >&2
  exit 1
fi

admin="$(curl -fsS "http://127.0.0.1:${PORT}/admin.html" || true)"
if ! grep -q "<title>貸し出し中の備品</title>" <<<"$admin"; then
  echo "doctor FAIL: admin list page missing on port $PORT" >&2
  exit 1
fi

notice="$(curl -fsS "http://127.0.0.1:${PORT}/notice.js" || true)"
if ! grep -q "Nhắc ngày trả" <<<"$notice"; then
  echo "doctor FAIL: return notice script missing on port $PORT" >&2
  exit 1
fi

echo "doctor PASS pid=$pid port=$PORT url=http://127.0.0.1:${PORT}/index.html admin=http://127.0.0.1:${PORT}/admin.html"
