#!/usr/bin/env bash
#
# 🌉 AI API Bridge — quick setup / script cài đặt nhanh
#
# One script to configure the bridge + Claude Code + Antigravity CLI + Codex.
# Một script duy nhất để cấu hình bridge + Claude Code + Antigravity CLI + Codex.
#
# Bilingual output (English / Tiếng Việt). macOS & Linux.
# Windows: run inside WSL or Git Bash / Chạy trong WSL hoặc Git Bash.
#
# Usage / Cách dùng:
#   ./setup.sh                        interactive / tương tác
#   ./setup.sh --yes --port 3000 \
#     --anthropic-key YOUR_KEY \
#     --openai-key YOUR_KEY \
#     --gemini-key YOUR_KEY
#
# Options / Tùy chọn:
#   --port N            bridge port (default 3000) / cổng bridge
#   --anthropic-key K   store in .env / lưu vào .env
#   --openai-key K      store in .env / lưu vào .env
#   --gemini-key K      store in .env / lưu vào .env
#   --token T           use this bridge token / dùng token bridge này
#   --no-auth           do not set BRIDGE_TOKEN / không đặt BRIDGE_TOKEN
#   --no-start          configure only, don't start / chỉ cấu hình, không khởi động
#   --docker            run via Docker Compose / chạy bằng Docker Compose
#   --restart           restart a running bridge / khởi động lại bridge đang chạy
#   --codex-model M     model for Codex profile (default gpt-5-codex)
#   --lang en|vi        force output language / bắt buộc ngôn ngữ
#   --help              show help / hiện trợ giúp
#
set -euo pipefail

# ── defaults / mặc định ────────────────────────────────────────────
PORT="${PORT:-3000}"
CODEX_MODEL="${CODEX_MODEL:-gpt-5-codex}"
ANTHROPIC_KEY=""
OPENAI_KEY=""
GEMINI_KEY=""
BRIDGE_TOKEN=""
NO_AUTH=0
NO_START=0
USE_DOCKER=0
ASSUME_YES=0
RESTART=0
L=""

BRIDGE_DIR="$(cd "$(dirname "$0")" && pwd)"
CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"
CODEX_TOML="$CODEX_DIR/config.toml"
ENV_FILE="$BRIDGE_DIR/.env"

# ── output helpers (say: vi text first, en text second) ───────────
if [ -t 1 ]; then
  BOLD="$(printf '\033[1m')"; RESET="$(printf '\033[0m')"; ORANGE="$(printf '\033[38;5;208m')"
else
  BOLD=""; RESET=""; ORANGE=""
fi
say()  { if [ "$L" = "vi" ]; then printf '%s\n' "$1"; else printf '%s\n' "$2"; fi; }
ok()   { say "  ✔ $1" "  ✔ $2"; }
warn() { say "  ⚠ $1" "  ⚠ $2"; }
err()  { say "  ✘ $1" "  ✘ $2" >&2; }
hr()   { printf '%s\n' "──────────────────────────────────────────────────────────────"; }

usage() {
  say "Cách dùng: ./setup.sh [options] — xem --help để biết toàn bộ tùy chọn (song ngữ Anh–Việt)." \
      "Usage: ./setup.sh [options] — see --help for the full bilingual option list."
}

# ── args ───────────────────────────────────────────────────────────
while [ $# -gt 0 ]; do
  case "$1" in
    --port)           PORT="$2"; shift 2 ;;
    --anthropic-key)  ANTHROPIC_KEY="$2"; shift 2 ;;
    --openai-key)     OPENAI_KEY="$2"; shift 2 ;;
    --gemini-key)     GEMINI_KEY="$2"; shift 2 ;;
    --token)          BRIDGE_TOKEN="$2"; shift 2 ;;
    --no-auth)        NO_AUTH=1; shift ;;
    --no-start)       NO_START=1; shift ;;
    --docker)         USE_DOCKER=1; shift ;;
    --restart)        RESTART=1; shift ;;
    --codex-model)    CODEX_MODEL="$2"; shift 2 ;;
    --lang)           L="$2"; shift 2 ;;
    -y|--yes)         ASSUME_YES=1; shift ;;
    -h|--help)        usage; say \
"Các tùy chọn:
  --port N            cổng bridge (mặc định 3000)
  --anthropic-key K   key Anthropic, lưu vào .env
  --openai-key K      key OpenAI, lưu vào .env
  --gemini-key K      key Gemini, lưu vào .env
  --token T           dùng token bridge chỉ định
  --no-auth           không đặt BRIDGE_TOKEN (mở, không cần token)
  --no-start          chỉ cấu hình, không khởi động bridge
  --docker            chạy bridge bằng Docker Compose
  --restart           khởi động lại nếu bridge đang chạy
  --codex-model M     model cho profile Codex (mặc định gpt-5-codex)
  --lang en|vi        ngôn ngữ output
  -y, --yes           bỏ qua mọi câu hỏi (dùng giá trị mặc định)
  -h, --help          hiện trợ giúp này

Ví dụ: ./setup.sh --yes --port 3000 --gemini-key AIza...
Chạy lại script bất cứ lúc nào — an toàn (idempotent)." \
"Options:
  --port N            bridge port (default 3000)
  --anthropic-key K   Anthropic key, stored in .env
  --openai-key K      OpenAI key, stored in .env
  --gemini-key K      Gemini key, stored in .env
  --token T           use this specific bridge token
  --no-auth           don't set BRIDGE_TOKEN (open access)
  --no-start          configure only, don't start the bridge
  --docker            run the bridge via Docker Compose
  --restart           restart the bridge if it's running
  --codex-model M     model for the Codex profile (default gpt-5-codex)
  --lang en|vi        output language
  -y, --yes           skip all prompts (use defaults)
  -h, --help          show this help

Example: ./setup.sh --yes --port 3000 --gemini-key AIza...
Re-running the script is always safe (idempotent)."
        exit 0 ;;
    *) err "Tùy chọn không hợp lệ: $1 (xem --help)" "Unknown option: $1 (see --help)"; exit 1 ;;
  esac
done

# ── language / ngôn ngữ ────────────────────────────────────────────
if [ -z "$L" ]; then
  case "$(printf '%s%s' "${LANG:-}" "${LC_ALL:-}")" in
    *vi*|*VI*) L="vi" ;;
    *) L="en" ;;
  esac
fi

printf '\n%s🌉  %sAI API Bridge%s — %s\n\n' "$ORANGE" "$BOLD" "$RESET" \
  "$(say 'script cài đặt nhanh' 'quick setup script')"
hr

# ── sanity: must run inside the repo / phải chạy trong repo ───────
if [ ! -f "$BRIDGE_DIR/server.js" ]; then
  err "Không tìm thấy server.js — hãy chạy script bên trong repo (git clone ... trước)." \
      "server.js not found — run this script inside the repo (git clone ... first)."
  exit 1
fi

# ── interactive questions / hỏi tương tác ─────────────────────────
ask() { # ask VAR "vi prompt" "en prompt"  (empty default; Enter skips)
  local __var="$1" __vi="$2" __en="$3" __ans=""
  if [ "$ASSUME_YES" = 1 ] || [ ! -t 0 ]; then return 0; fi
  printf '   %s ' "$(say "$__vi" "$__en")"
  IFS= read -r __ans || true
  if [ -n "$__ans" ]; then eval "$__var=\$__ans"; fi
}

if [ "$ASSUME_YES" != 1 ] && [ -t 0 ]; then
  say "Nhập API key bạn có (Enter = bỏ qua, có thể chạy lại sau):" \
      "Paste the API keys you have (Enter = skip, you can re-run later):"
  ask ANTHROPIC_KEY "Anthropic key (tùy chọn):" "Anthropic key (optional):"
  ask OPENAI_KEY    "OpenAI key (tùy chọn):"    "OpenAI key (optional):"
  ask GEMINI_KEY    "Gemini key (tùy chọn):"    "Gemini key (optional):"
fi

# ── bridge token / token bridge ────────────────────────────────────
gen_token() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 24
  elif command -v od >/dev/null 2>&1; then
    head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n'
  else
    printf '%s%s%s' "$(date +%s)" "$RANDOM" "$RANDOM" | tr -dc 'a-z0-9' | head -c 32
  fi
}

# ── prerequisites / kiểm tra tiền đề ──────────────────────────────
node_ok() {
  command -v node >/dev/null 2>&1 &&
    node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)' >/dev/null 2>&1
}
docker_ok() { command -v docker >/dev/null 2>&1; }

if [ "$USE_DOCKER" != 1 ] && ! node_ok; then
  if docker_ok; then
    warn "Không thấy Node.js ≥ 18 — chuyển sang chế độ Docker." \
         "Node.js >= 18 not found — switching to Docker mode."
    USE_DOCKER=1
  else
    err "Cần Node.js ≥ 18 hoặc Docker. / Need Node.js >= 18 or Docker."
    exit 1
  fi
fi
if [ "$USE_DOCKER" = 1 ] && ! docker_ok; then
  err "Cần Docker cho --docker. / Docker is required for --docker."
  exit 1
fi

# ── .env / tạo & cập nhật .env ─────────────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
  if [ -f "$BRIDGE_DIR/.env.example" ]; then
    cp "$BRIDGE_DIR/.env.example" "$ENV_FILE"
    ok "Đã tạo .env từ .env.example" "Created .env from .env.example"
  else
    : > "$ENV_FILE"
    ok "Đã tạo .env mới" "Created a fresh .env"
  fi
fi

env_set() { # env_set KEY VALUE  (portable across GNU/BSD sed)
  local k="$1" v="$2" esc
  esc=$(printf '%s' "$v" | sed -e 's/[&|]/\\&/g')
  if grep -q "^$k=" "$ENV_FILE" 2>/dev/null; then
    sed "s|^$k=.*|$k=$esc|" "$ENV_FILE" > "$ENV_FILE.tmp" && mv "$ENV_FILE.tmp" "$ENV_FILE"
  else
    printf '%s=%s\n' "$k" "$v" >> "$ENV_FILE"
  fi
}
env_get() { sed -n "s/^$1=//p" "$ENV_FILE" 2>/dev/null | head -n1; }

[ -n "$ANTHROPIC_KEY" ] && env_set ANTHROPIC_API_KEY "$ANTHROPIC_KEY"
[ -n "$OPENAI_KEY" ]    && env_set OPENAI_API_KEY    "$OPENAI_KEY"
[ -n "$GEMINI_KEY" ]    && env_set GEMINI_API_KEY    "$GEMINI_KEY"

if [ "$NO_AUTH" = 1 ]; then
  if [ -n "$(env_get BRIDGE_TOKEN)" ]; then
    env_set BRIDGE_TOKEN ""
    warn "Đã xoá BRIDGE_TOKEN khỏi .env (chế độ mở)" "Removed BRIDGE_TOKEN from .env (open mode)"
  fi
  BRIDGE_TOKEN=""
  ok "Chế độ không xác thực (BRIDGE_TOKEN trống)" "Open mode (BRIDGE_TOKEN empty)"
else
  if [ -z "$BRIDGE_TOKEN" ]; then
    BRIDGE_TOKEN="$(env_get BRIDGE_TOKEN)"
  fi
  if [ -z "$BRIDGE_TOKEN" ]; then
    BRIDGE_TOKEN="$(gen_token)"
    ok "Đã sinh BRIDGE_TOKEN ngẫu nhiên" "Generated a random BRIDGE_TOKEN"
  else
    ok "Dùng BRIDGE_TOKEN có sẵn / trong .env" "Using existing BRIDGE_TOKEN / from .env"
  fi
  env_set BRIDGE_TOKEN "$BRIDGE_TOKEN"
fi
env_set PORT "$PORT"

# ── shell rc block / khối biến môi trường cho shell ───────────────
detect_rc() {
  case "$(basename "${SHELL:-/bin/bash}")" in
    zsh) printf '%s\n' "$HOME/.zshrc" ;;
    *)   printf '%s\n' "$HOME/.bashrc" ;;
  esac
}
RC_FILE="$(detect_rc)"

CLAUDE_CRED="$BRIDGE_TOKEN"; [ -z "$CLAUDE_CRED" ] && CLAUDE_CRED="$ANTHROPIC_KEY"
CODEX_CRED="$BRIDGE_TOKEN";  [ -z "$CODEX_CRED" ]  && CODEX_CRED="$OPENAI_KEY"
AG_CRED="$BRIDGE_TOKEN";     [ -z "$AG_CRED" ]     && AG_CRED="$GEMINI_KEY"

update_rc_block() { # stdin = new block content
  local tmp="$RC_FILE.tmp"
  mkdir -p "$(dirname "$RC_FILE")" 2>/dev/null || true
  touch "$RC_FILE" 2>/dev/null || true
  awk '
    /^# >>> ai-api-bridge >>>/ { inb = 1; next }
    /^# <<< ai-api-bridge <<</ { inb = 0; next }
    !inb { print }
  ' "$RC_FILE" > "$tmp"
  cat >> "$tmp"
  mv "$tmp" "$RC_FILE"
}

{
  printf '# >>> ai-api-bridge >>>\n'
  printf '# Added by setup.sh on %s — managed block, re-running is safe.\n' "$(date +%Y-%m-%d)"
  printf '# Đã thêm bởi setup.sh ngày %s — khối tự quản, chạy lại an toàn.\n' "$(date +%Y-%m-%d)"
  printf 'export ANTHROPIC_BASE_URL="http://localhost:%s"\n' "$PORT"
  [ -n "$CLAUDE_CRED" ] && printf 'export ANTHROPIC_AUTH_TOKEN="%s"\n' "$CLAUDE_CRED"
  [ -n "$CODEX_CRED" ]  && printf 'export BRIDGE_API_KEY="%s"\n' "$CODEX_CRED"
  [ -n "$AG_CRED" ]     && printf 'export GEMINI_API_KEY="%s"\n' "$AG_CRED"
  printf 'export GOOGLE_GEMINI_BASE_URL="http://localhost:%s"\n' "$PORT"
  printf '# <<< ai-api-bridge <<<\n'
} | update_rc_block
ok "Đã ghi biến môi trường vào $RC_FILE" "Environment exports written to $RC_FILE"

if [ -z "$CLAUDE_CRED" ] || [ -z "$CODEX_CRED" ] || [ -z "$AG_CRED" ]; then
  warn "Thiếu key cho một số công cụ — thêm vào .env rồi chạy lại ./setup.sh." \
       "Missing keys for some tools — add them to .env and re-run ./setup.sh."
fi

# ── Codex config.toml / cấu hình Codex ─────────────────────────────
mkdir -p "$CODEX_DIR" 2>/dev/null || true
if [ ! -f "$CODEX_TOML" ]; then
  cat > "$CODEX_TOML" <<TOML
# >>> ai-api-bridge >>> (created by setup.sh — re-running is safe)
model = "$CODEX_MODEL"
model_provider = "ai-bridge"

[model_providers.ai-bridge]
name = "AI Bridge"
base_url = "http://localhost:$PORT/v1"
env_key = "BRIDGE_API_KEY"
wire_api = "chat"
# <<< ai-api-bridge <<<
TOML
  ok "Đã tạo $CODEX_TOML (provider: ai-bridge)" "Created $CODEX_TOML (provider: ai-bridge)"
elif grep -q "ai-bridge" "$CODEX_TOML" 2>/dev/null; then
  ok "$CODEX_TOML đã được cấu hình — bỏ qua" "$CODEX_TOML already configured — skipped"
else
  cat >> "$CODEX_TOML" <<TOML

# >>> ai-api-bridge >>> (managed by setup.sh — re-running is safe)
[profiles.ai-bridge]
model = "$CODEX_MODEL"
model_provider = "ai-bridge"

[model_providers.ai-bridge]
name = "AI Bridge"
base_url = "http://localhost:$PORT/v1"
env_key = "BRIDGE_API_KEY"
wire_api = "chat"
# <<< ai-api-bridge <<<
TOML
  ok "Đã thêm profile vào $CODEX_TOML" "Appended profile to $CODEX_TOML"
  say "Dùng: codex --profile ai-bridge  (hoặc tự thêm model_provider ở đầu file)" \
      "Run: codex --profile ai-bridge  (or add model_provider at the top of the file yourself)"
fi

# ── tool presence hints / gợi ý theo công cụ phát hiện được ───────
if command -v claude >/dev/null 2>&1; then
  ok "Phát hiện claude — mở terminal mới rồi chạy: claude" "claude found — open a new terminal and run: claude"
else
  say "  (claude chưa cài — sau khi cài, chạy 'claude' trong terminal mới)" \
      "  (claude not installed — after installing, run 'claude' in a new terminal)"
fi
if command -v agy >/dev/null 2>&1; then
  ok "Phát hiện agy — nhớ đặt modelProvider trong settings CLI:" \
     "agy found — remember to set modelProvider in the CLI settings:"
  say '    { "modelProvider": "gemini" }' '    { "modelProvider": "gemini" }'
else
  say "  (agy chưa cài — sau khi cài Antigravity CLI, đặt { \"modelProvider\": \"gemini\" } trong settings)" \
      "  (agy not installed — after installing Antigravity CLI, set { \"modelProvider\": \"gemini\" } in settings)"
fi

# ── start bridge / khởi động bridge ────────────────────────────────
stop_bridge() {
  if [ -f "$BRIDGE_DIR/.bridge.pid" ]; then
    kill "$(cat "$BRIDGE_DIR/.bridge.pid")" 2>/dev/null || true
    rm -f "$BRIDGE_DIR/.bridge.pid"
  fi
}

start_bridge() {
  if [ "$USE_DOCKER" = 1 ]; then
    say "Đang chạy docker compose up -d --build ..." "Running docker compose up -d --build ..."
    if (cd "$BRIDGE_DIR" && docker compose up -d --build); then return 0; fi
    (cd "$BRIDGE_DIR" && docker-compose up -d --build) && return 0
    err "Docker compose thất bại — kiểm tra log." "Docker compose failed — check the logs."
    return 1
  fi
  if [ -f "$BRIDGE_DIR/.bridge.pid" ] && kill -0 "$(cat "$BRIDGE_DIR/.bridge.pid")" 2>/dev/null; then
    if [ "$RESTART" != 1 ]; then
      warn "Bridge đang chạy (PID $(cat "$BRIDGE_DIR/.bridge.pid")) — dùng --restart để khởi động lại." \
           "Bridge is already running (PID $(cat "$BRIDGE_DIR/.bridge.pid")) — use --restart to restart."
      return 0
    fi
    stop_bridge
  fi
  say "Đang khởi động bridge (node server.js, log: bridge.log) ..." \
      "Starting the bridge (node server.js, log: bridge.log) ..."
  ( cd "$BRIDGE_DIR" && exec nohup node server.js > bridge.log 2>&1 ) &
  echo $! > "$BRIDGE_DIR/.bridge.pid"
  local i=0
  if command -v curl >/dev/null 2>&1; then
    while [ "$i" -lt 25 ]; do
      if curl -sf "http://localhost:$PORT/health" >/dev/null 2>&1; then
        ok "Bridge sống healthy tại http://localhost:$PORT" "Bridge is healthy at http://localhost:$PORT"
        return 0
      fi
      sleep 0.2; i=$((i + 1))
    done
    warn "Chưa thấy /health sau 5s — xem $BRIDGE_DIR/bridge.log" \
         "/health not answering after 5s — see $BRIDGE_DIR/bridge.log"
  else
    ok "Đã gửi lệnh khởi động (không có curl để kiểm tra) — xem bridge.log" \
       "Start command sent (no curl to verify) — see bridge.log"
  fi
}

if [ "$NO_START" = 1 ]; then
  say "Bỏ qua khởi động (--no-start). Chạy sau với: npm start   (hoặc ./setup.sh --restart)" \
      "Skipping start (--no-start). Run later with: npm start   (or ./setup.sh --restart)"
else
  start_bridge || true
fi

# ── summary / tổng kết ─────────────────────────────────────────────
hr
say "${BOLD}Xong! Tóm tắt:${RESET}" "${BOLD}Done! Summary:${RESET}"
say "  • .env:            $ENV_FILE" "  • .env:            $ENV_FILE"
if [ -n "$BRIDGE_TOKEN" ]; then
  say "  • Bridge token:    $BRIDGE_TOKEN  (đã ghi vào .env + shell rc)" \
      "  • Bridge token:    $BRIDGE_TOKEN  (saved to .env + shell rc)"
fi
say "  • Shell rc:        $RC_FILE" "  • Shell rc:        $RC_FILE"
say "  • Codex config:    $CODEX_TOML" "  • Codex config:    $CODEX_TOML"
say ""
say "  Bước tiếp theo / Next steps:"
say "    1. Mở terminal MỚI (để nhận biến môi trường) / Open a NEW terminal (to pick up env vars)"
say "    2. Claude Code:   claude"
say "    3. Codex:         codex   (hoặc / or: codex --profile ai-bridge)"
say "    4. Antigravity:   agy   (settings: { \"modelProvider\": \"gemini\" })"
say ""
say "  Dừng bridge / Stop the bridge:"
if [ "$USE_DOCKER" = 1 ]; then
  say "    docker compose down        (trong $BRIDGE_DIR)" "    docker compose down        (in $BRIDGE_DIR)"
else
  say "    kill \$(cat $BRIDGE_DIR/.bridge.pid)" "    kill \$(cat $BRIDGE_DIR/.bridge.pid)"
fi
say "  Chạy lại script bất cứ lúc nào — an toàn (idempotent)." \
    "Re-run this script any time — it's safe (idempotent)."
hr