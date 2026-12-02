# 🌉 AI API Bridge

[![CI](https://github.com/Aniworld123/ai-api-bridge/actions/workflows/ci.yml/badge.svg)](https://github.com/Aniworld123/ai-api-bridge/actions/workflows/ci.yml)
[![Docker](https://github.com/Aniworld123/ai-api-bridge/actions/workflows/docker.yml/badge.svg)](https://github.com/Aniworld123/ai-api-bridge/actions/workflows/docker.yml)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-f97316?style=flat-square)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-zero-16a34a?style=flat-square)](#)
[![License](https://img.shields.io/badge/license-MIT-f97316?style=flat-square)](LICENSE)

**One local gateway for every AI coding tool.** AI API Bridge is a zero-dependency proxy that speaks Anthropic, OpenAI and Gemini — so you can point **Claude Code**, **Google Antigravity** and **OpenAI Codex** at a single endpoint, keep your keys on your own machine, and mix providers freely. Optional token authentication locks it down for shared networks.

Includes a bilingual (English / Tiếng Việt) web UI with an orange & white theme: setup guides, a live API tester and a config generator. Ships with a Dockerfile, Docker Compose, CI smoke tests and an image build published to GHCR.

> **Một gateway duy nhất cho mọi công cụ AI.** AI API Bridge là proxy không phụ thuộc, nói chuyện được với Anthropic, OpenAI và Gemini — để bạn trỏ **Claude Code**, **Google Antigravity** và **OpenAI Codex** vào cùng một endpoint, giữ key trên máy mình, và tự do trộn provider. Có xác thực bằng token tuỳ chọn để an toàn khi chia sẻ trong mạng nội bộ.

> Kèm giao diện web song ngữ (Anh / Việt) tone cam–trắng: hướng dẫn cài đặt, thử API trực tiếp và tạo cấu hình tự động. Đi kèm Dockerfile, Docker Compose, smoke test CI và image tự build đẩy lên GHCR.

---

## ✨ Features · Tính năng

| EN | Việt |
|---|---|
| Zero dependencies — plain Node.js ≥ 18, no `npm install` needed | Không phụ thuộc — Node.js ≥ 18 thuần, không cần `npm install` |
| 3 protocols in one server (Anthropic Messages, OpenAI Chat Completions, Gemini native) | 3 giao thức trong 1 server |
| Streaming (SSE) passes through untouched | Streaming (SSE) đi qua nguyên vẹn |
| Optional `BRIDGE_TOKEN` authentication + per-request `x-provider-key` | Xác thực `BRIDGE_TOKEN` tuỳ chọn + `x-provider-key` theo từng request |
| Docker image (Alpine, non-root, healthcheck) + Docker Compose | Image Docker (Alpine, chạy không quyền root, healthcheck) + Docker Compose |
| CI smoke tests on Node 18/20/22 + image auto-build to GHCR | Smoke test CI trên Node 18/20/22 + tự build image đẩy lên GHCR |
| Bilingual EN/VI web UI — tester + config generator | Giao diện web song ngữ Anh–Việt — thử API + tạo cấu hình |
| Works with any OpenAI-compatible service via `OPENAI_BASE_URL` | Dùng được với mọi dịch vụ tương thích OpenAI qua `OPENAI_BASE_URL` |

## 🚀 Quick start · Bắt đầu nhanh

```bash
git clone https://github.com/Aniworld123/ai-api-bridge.git
cd ai-api-bridge
cp .env.example .env    # add your keys / thêm key của bạn vào
npm start               # → http://localhost:3000
```

No `npm install` required — there are no dependencies. *(Không cần `npm install` — dự án không có phụ thuộc nào.)*

### ⚡ One-command setup · Cài đặt một lệnh

```bash
./setup.sh                        # interactive, bilingual / tương tác, song ngữ
./setup.sh --yes --port 3000 \    # non-interactive / không tương tác
  --anthropic-key your-anthropic-key \
  --openai-key your-openai-key \
  --gemini-key your-gemini-key
```

The script is **re-runnable (idempotent)** and will:

- Create/update `.env` and generate a random `BRIDGE_TOKEN` (`--no-auth` to skip)
- Write env exports to `~/.bashrc` / `~/.zshrc` (managed block, safe to re-run)
- Configure `~/.codex/config.toml` (provider + `ai-bridge` profile)
- Remind you about the Antigravity CLI setting (`{ "modelProvider": "gemini" }`)
- Start the bridge (Node, or `--docker` for Docker Compose) and wait for `/health`

Script **chạy lại được nhiều lần (idempotent)**, sẽ:

- Tạo/cập nhật `.env` + sinh `BRIDGE_TOKEN` ngẫu nhiên (`--no-auth` để bỏ qua)
- Ghi biến môi trường vào `~/.bashrc` / `~/.zshrc` (khối tự quản, chạy lại an toàn)
- Cấu hình `~/.codex/config.toml` (provider + profile `ai-bridge`)
- Nhắc cấu hình Antigravity CLI (`{ "modelProvider": "gemini" }`)
- Khởi động bridge (Node, hoặc `--docker` để dùng Docker Compose) và chờ `/health`

> Windows: run the script inside WSL or Git Bash. / Windows: chạy script trong WSL hoặc Git Bash.
> See all options / Xem đủ tùy chọn: `./setup.sh --help`

### 🐳 Docker

```bash
cp .env.example .env
docker compose up -d --build        # → http://localhost:3000
```

Or build/run manually:

```bash
docker build -t ai-api-bridge .
docker run -d --name ai-api-bridge -p 3000:3000 --env-file .env ai-api-bridge
```

Prebuilt image (published by the Docker workflow on `main` and `v*` tags):

```bash
docker pull ghcr.io/aniworld123/ai-api-bridge:latest
```

## 🔐 Authentication · Xác thực

Set `BRIDGE_TOKEN` in `.env` and the bridge rejects any API request that doesn't carry it (401). `GET /health` stays open for healthchecks.

Đặt `BRIDGE_TOKEN` trong `.env` và bridge sẽ từ chối (401) mọi request API không mang token. `GET /health` vẫn mở để healthcheck.

The token can travel in **any** of these carriers — so every tool works unmodified:
Token có thể đi qua **bất kỳ** cách nào dưới đây — vì vậy công cụ nào cũng dùng được không cần sửa:

| Carrier | Used by |
|---|---|
| `Authorization: Bearer <token>` | Claude Code (`ANTHROPIC_AUTH_TOKEN`), Codex (`BRIDGE_API_KEY`) |
| `x-api-key: <token>` | Claude Code (`ANTHROPIC_API_KEY`) |
| `x-goog-api-key: <token>` / `?key=<token>` | Antigravity CLI (`GEMINI_API_KEY`) |
| `x-bridge-token: <token>` | curl / custom scripts |

```bash
# No token → 401
curl http://localhost:3000/v1/models

# With token → 200
curl -H "x-bridge-token: my-secret-token" http://localhost:3000/v1/models
```

When `BRIDGE_TOKEN` is set, put the **real provider keys in the bridge's `.env`** — clients authenticate with the token only. Need per-client keys? Send them via the `x-provider-key` header.

Khi đã đặt `BRIDGE_TOKEN`, hãy để **key provider thật trong `.env` của bridge** — client chỉ cần gửi token. Muốn dùng key riêng từng người? Gửi qua header `x-provider-key`.

## 🔌 Connect your tools · Kết nối công cụ

### 1. Claude Code (Anthropic)

```bash
# terminal 1 — start the bridge (Anthropic key in .env)
npm start

# terminal 2 — point Claude Code at the bridge
export ANTHROPIC_BASE_URL=http://localhost:3000
export ANTHROPIC_AUTH_TOKEN=your-bridge-token   # if BRIDGE_TOKEN is set / nếu đã đặt BRIDGE_TOKEN
claude
```

Without the bridge, direct mode also works: `export ANTHROPIC_API_KEY=sk-ant-...`.

### 2. Google Antigravity (Gemini)

The Antigravity **CLI** (`agy`) supports Gemini API-key auth and a custom Gemini-compatible endpoint:

1. Set the model provider in the CLI settings:

   ```json
   { "modelProvider": "gemini" }
   ```

2. Export your key — get one free at [Google AI Studio](https://aistudio.google.com/apikey) — and optionally route through the bridge:

   ```bash
   export GEMINI_API_KEY="your-g…-key"   # or your BRIDGE_TOKEN if set / hoặc BRIDGE_TOKEN
   export GOOGLE_GEMINI_BASE_URL="http://localhost:3000"   # optional / tuỳ chọn
   agy
   ```

> ⚠️ The Antigravity **IDE** does not support bring-your-own-key/endpoint yet (as of late 2025). This guide applies to the CLI and SDK.
>
> ⚠️ Antigravity **IDE** hiện chưa hỗ trợ bring-your-own-key/endpoint (cuối 2025). Hướng dẫn này áp dụng cho CLI và SDK.

### 3. OpenAI Codex

Add a custom provider to `~/.codex/config.toml`:

```toml
model = "gpt-5-codex"
model_provider = "ai-bridge"

[model_providers.ai-bridge]
name = "AI Bridge"
base_url = "http://localhost:3000/v1"
env_key = "BRIDGE_API_KEY"
wire_api = "chat"
```

Then:

```bash
export BRIDGE_API_KEY="your-bridge-token"   # your BRIDGE_TOKEN if set / token bridge nếu đã đặt;
                               # otherwise a real OpenAI key / nếu không thì key OpenAI thật
codex
```

💡 The bridge also serves Gemini models in OpenAI format — set `model = "gemini-2.5-flash"` to mix providers.

## 📡 Endpoints · Các endpoint

| Route | Provider | Used by |
|---|---|---|
| `POST /v1/messages` | Anthropic Messages API | Claude Code |
| `POST /v1/chat/completions` | OpenAI · Gemini (OpenAI-compat) | Codex, any OpenAI SDK |
| `POST /v1beta/models/*:generateContent` · `:streamGenerateContent` | Gemini native | Antigravity CLI |
| `GET /v1/models` | Model list | — |
| `GET /health` | Health check (always open) | Docker / monitoring |

Special request headers: `x-bridge-token` (bridge token), `x-provider-key` (per-request provider key).

## ⚙️ Configuration · Cấu hình

Copy `.env.example` → `.env`:

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Serves Claude Code via `/v1/messages` |
| `OPENAI_API_KEY` | Serves Codex via `/v1/chat/completions` |
| `GEMINI_API_KEY` | Serves Antigravity CLI (native + OpenAI-compat) |
| `BRIDGE_TOKEN` | Requires clients to authenticate (unset = open access) |
| `PORT` | Bridge port (default `3000`) |
| `OPENAI_BASE_URL` | Custom OpenAI-compatible endpoint |
| `GEMINI_BASE_URL` | Custom Gemini endpoint |

**Provider key priority / Ưu tiên key provider:** server `.env` key → `x-provider-key` header → client credential (pass-through). When `BRIDGE_TOKEN` is set, a credential equal to the token is never treated as a provider key.

## ✅ Tests · Kiểm thử

```bash
npm test          # = node test/smoke.js — boots the server & checks auth, routes, statics
```

GitHub Actions runs the same smoke tests on Node 18, 20 and 22 for every push/PR to `main` (`.github/workflows/ci.yml`), and the Docker workflow builds the image (pushing to GHCR on `main` / `v*` tags).

## 🔒 Security notes · Lưu ý bảo mật

- Set `BRIDGE_TOKEN` before exposing the bridge beyond your machine — and still prefer a private network/TLS reverse proxy (the bridge itself doesn't terminate TLS).
- Đặt `BRIDGE_TOKEN` trước khi mở bridge ra ngoài máy bạn — và tốt nhất vẫn nên đứng sau reverse proxy có TLS.
- Never commit `.env` — it is git-ignored. / Không bao giờ commit `.env` — file đã được gitignore.
- CORS is open (`*`) by default for browser tester convenience; tighten it in `server.js` if you deploy publicly. / CORS đang mở mặc định cho tiện test; hãy siết lại trong `server.js` nếu deploy công khai.

## 📝 Notes · Ghi chú

- Model names in `server.js` (`MODELS`) and in the UI are examples — edit them for your account. / Tên model trong `server.js` và UI chỉ là ví dụ — hãy sửa theo tài khoản của bạn.
- Tool configurations may change with new releases of Claude Code / Codex / Antigravity. / Cấu hình công cụ có thể thay đổi theo phiên bản mới.

## 📄 License

[MIT](LICENSE) © 2026 Aniworld123