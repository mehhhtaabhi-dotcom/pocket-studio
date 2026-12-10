#!/usr/bin/env bash
# Pocket Studio MCP Launcher for Android Termux
# Manages Android wake-lock, local MCP Node server (tmux: mcp-server),
# and Cloudflare Quick Tunnel (tmux: mcp-tunnel).
#
# Usage:
#   ./start-bridge.sh [start|stop|restart|reload-server|status|url] [--copy]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -f "$SCRIPT_DIR/server.mjs" ]; then
  DEFAULT_BRIDGE_DIR="$SCRIPT_DIR"
else
  DEFAULT_BRIDGE_DIR="$HOME/space-studio/mcp-bridge"
fi

BRIDGE_DIR="${BRIDGE_DIR:-$DEFAULT_BRIDGE_DIR}"
HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8765}"

if ! [[ "$PORT" =~ ^[0-9]+$ ]] || [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
  echo "Error: Invalid PORT '$PORT' (must be 1-65535)." >&2
  exit 1
fi
if ! [[ "$HOST" =~ ^[a-zA-Z0-9.:-]+$ ]]; then
  echo "Error: Invalid HOST '$HOST'." >&2
  exit 1
fi

LOCAL_ORIGIN="http://${HOST}:${PORT}"
SERVER_SESSION="mcp-server"
TUNNEL_SESSION="mcp-tunnel"
TOKEN_FILE="$BRIDGE_DIR/.token"
RUNNERS_FILE="$BRIDGE_DIR/runners.json"
RUNNERS_EXAMPLE="$BRIDGE_DIR/runners.example.json"

CMD="${1:-start}"
COPY_FLAG=false
for arg in "$@"; do
  [ "$arg" = "--copy" ] && COPY_FLAG=true
done

require_bin() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Error: '$1' is not installed. Run: pkg install -y $2" >&2
    exit 1
  fi
}

ensure_files() {
  if [ ! -f "$BRIDGE_DIR/server.mjs" ]; then
    echo "Error: server.mjs not found in $BRIDGE_DIR" >&2
    exit 1
  fi

  if [ ! -f "$RUNNERS_FILE" ] && [ -f "$RUNNERS_EXAMPLE" ]; then
    cp "$RUNNERS_EXAMPLE" "$RUNNERS_FILE"
    echo "Created $RUNNERS_FILE from runners.example.json"
  fi

  if [ ! -f "$TOKEN_FILE" ]; then
    (
      umask 077
      if command -v openssl >/dev/null 2>&1; then
        openssl rand -hex 16 > "$TOKEN_FILE"
      else
        node -e 'console.log(require("crypto").randomBytes(16).toString("hex"))' > "$TOKEN_FILE"
      fi
    )
    chmod 600 "$TOKEN_FILE"
    echo "Generated new secret token at $TOKEN_FILE (chmod 600)"
  fi
}

get_tunnel_url() {
  if ! tmux has-session -t "$TUNNEL_SESSION" 2>/dev/null; then
    return 1
  fi
  tmux capture-pane -pt "$TUNNEL_SESSION" -S -200 2>/dev/null \
    | grep -oE 'https://[a-zA-Z0-9-]+\.trycloudflare\.com' \
    | tail -n 1
}

wait_for_health() {
  local i
  for i in $(seq 1 15); do
    if curl -fsS "${LOCAL_ORIGIN}/health" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  return 1
}

wait_for_tunnel() {
  local i url
  for i in $(seq 1 25); do
    url="$(get_tunnel_url || true)"
    if [ -n "$url" ]; then
      printf '%s\n' "$url"
      return 0
    fi
    sleep 1
  done
  return 1
}

print_connector_info() {
  local base_url="$1"
  local token
  token="$(tr -d '[:space:]' < "$TOKEN_FILE")"
  local full_url="${base_url}/${token}/mcp"

  echo ""
  echo "=== Pocket Studio MCP Ready ==="
  echo "Health check:          ${LOCAL_ORIGIN}/health"
  echo "Tunnel base URL:       ${base_url}"
  echo "Gemini Connector URL:  ${full_url}"
  echo "(Preferred when client supports headers): URL=${base_url}/mcp  |  Authorization: Bearer <token>"
  echo ""
  echo "Tip: Keep this URL private and stop the bridge when not in use. Quick Tunnel URLs change when '$TUNNEL_SESSION' restarts."

  if [ "$COPY_FLAG" = true ]; then
    if command -v termux-clipboard-set >/dev/null 2>&1; then
      printf '%s' "$full_url" | termux-clipboard-set
      echo "Copied Gemini Connector URL (with token) to Android clipboard."
    else
      echo "Tip: install termux-api to enable --copy clipboard support."
    fi
  fi
}

start_bridge() {
  require_bin node nodejs
  require_bin tmux tmux
  require_bin cloudflared cloudflared
  require_bin curl curl
  ensure_files

  if command -v termux-wake-lock >/dev/null 2>&1; then
    termux-wake-lock || true
    echo "[1/3] Android wake-lock acquired."
  else
    echo "[1/3] Skipping wake-lock (install termux-api for background stability)."
  fi

  if tmux has-session -t "$SERVER_SESSION" 2>/dev/null; then
    echo "[2/3] tmux session '$SERVER_SESSION' already running."
  else
    tmux new-session -d -s "$SERVER_SESSION" -c "$BRIDGE_DIR" "PORT=${PORT} node server.mjs"
    echo "[2/3] Started tmux session '$SERVER_SESSION' on ${HOST}:${PORT}."
  fi

  if ! wait_for_health; then
    echo "Error: MCP server failed health check. Inspect: tmux attach -t $SERVER_SESSION" >&2
    exit 1
  fi
  echo "      Health OK: $(curl -fsS "${LOCAL_ORIGIN}/health")"

  if tmux has-session -t "$TUNNEL_SESSION" 2>/dev/null; then
    echo "[3/3] tmux session '$TUNNEL_SESSION' already running."
  else
    tmux new-session -d -s "$TUNNEL_SESSION" "cloudflared tunnel --url ${LOCAL_ORIGIN} --no-autoupdate"
    echo "[3/3] Started tmux session '$TUNNEL_SESSION' (waiting for Cloudflare URL...)."
  fi

  local tunnel_url
  if ! tunnel_url="$(wait_for_tunnel)"; then
    echo "Error: Timed out waiting for tunnel URL. Inspect: tmux attach -t $TUNNEL_SESSION" >&2
    exit 1
  fi

  print_connector_info "$tunnel_url"
}

stop_bridge() {
  if tmux has-session -t "$TUNNEL_SESSION" 2>/dev/null; then
    tmux kill-session -t "$TUNNEL_SESSION"
    echo "Stopped '$TUNNEL_SESSION'."
  fi
  if tmux has-session -t "$SERVER_SESSION" 2>/dev/null; then
    tmux kill-session -t "$SERVER_SESSION"
    echo "Stopped '$SERVER_SESSION'."
  fi
  if command -v termux-wake-unlock >/dev/null 2>&1; then
    termux-wake-unlock || true
    echo "Released Android wake-lock."
  fi
}

show_status() {
  echo "=== Pocket Studio MCP Status ==="
  if tmux has-session -t "$SERVER_SESSION" 2>/dev/null; then
    echo "mcp-server: RUNNING ($(curl -fsS "${LOCAL_ORIGIN}/health" 2>/dev/null || echo 'health unreachable'))"
  else
    echo "mcp-server: STOPPED"
  fi

  if tmux has-session -t "$TUNNEL_SESSION" 2>/dev/null; then
    local url
    url="$(get_tunnel_url || true)"
    echo "mcp-tunnel: RUNNING (${url:-URL pending})"
  else
    echo "mcp-tunnel: STOPPED"
  fi
}

show_url() {
  ensure_files
  local url
  url="$(get_tunnel_url || true)"
  if [ -z "$url" ]; then
    echo "Error: '$TUNNEL_SESSION' is not running or has no active URL. Run: $0 start" >&2
    exit 1
  fi
  print_connector_info "$url"
}

case "$CMD" in
  start)
    start_bridge
    ;;
  stop)
    stop_bridge
    ;;
  reload-server)
    require_bin node nodejs
    require_bin tmux tmux
    require_bin curl curl
    ensure_files
    if tmux has-session -t "$SERVER_SESSION" 2>/dev/null; then
      tmux kill-session -t "$SERVER_SESSION"
      sleep 1
    fi
    tmux new-session -d -s "$SERVER_SESSION" -c "$BRIDGE_DIR" "PORT=${PORT} node server.mjs"
    if ! wait_for_health; then
      echo "Error: MCP server failed health check. Inspect: tmux attach -t $SERVER_SESSION" >&2
      exit 1
    fi
    echo "Reloaded '$SERVER_SESSION' without restarting '$TUNNEL_SESSION' (tunnel URL unchanged)."
    echo "Health OK: $(curl -fsS "${LOCAL_ORIGIN}/health")"
    ;;
  restart)
    stop_bridge
    sleep 1
    start_bridge
    ;;
  status)
    show_status
    ;;
  url)
    show_url
    ;;
  -h|--help|help)
    echo "Usage: $0 [start|stop|restart|reload-server|status|url] [--copy]"
    ;;
  *)
    echo "Unknown command: $CMD" >&2
    echo "Usage: $0 [start|stop|restart|reload-server|status|url] [--copy]" >&2
    exit 1
    ;;
esac
