# 🌉 AI API Bridge

[![Node](https://img.shields.io/badge/node-%E2%89%A518-f97316?style=flat-square)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-zero-16a34a?style=flat-square)](#)
[![License](https://img.shields.io/badge/license-MIT-f97316?style=flat-square)](LICENSE)

**One local gateway for every AI coding tool.** AI API Bridge is a zero-dependency proxy that speaks Anthropic, OpenAI and Gemini — so you can point **Claude Code**, **Google Antigravity** and **OpenAI Codex** at a single endpoint, keep your keys on your own machine, and mix providers freely.

Includes a bilingual (English / Tiếng Việt) web UI with an orange & white theme: setup guides, a live API tester and a config generator.

> **Một gateway duy nhất cho mọi công cụ AI.** AI API Bridge là proxy không phụ thuộc, nói chuyện được với Anthropic, OpenAI và Gemini — để bạn trỏ **Claude Code**, **Google Antigravity** và **OpenAI Codex** vào cùng một endpoint, giữ key trên máy mình, và tự do trộn provider.

> Kèm giao diện web song ngữ (Anh / Việt) tone cam–trắng: hướng dẫn cài đặt, thử API trực tiếp và tạo cấu hình tự động.

---

## ✨ Features · Tính năng

| EN | Việt |
|---|---|
| Zero dependencies — plain Node.js ≥ 18, no `npm install` needed | Không phụ thuộc — Node.js ≥ 18 thuần, không cần `npm install` |
| 3 protocols in one server (Anthropic Messages, OpenAI Chat Completions, Gemini native) | 3 giao thức trong 1 server |
| Streaming (SSE) passes through untouched | Streaming (SSE) đi qua nguyên vẹn |
| Server keys in `.env`, or pass-through of client keys | Key đặt trong `.env` trên server, hoặc chuyển tiếp key từ client |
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

## 🔌 Connect your tools · Kết nối công cụ

### 1. Claude Code (Anthropic)

Start the bridge with an Anthropic key, then point Claude Code at it:

```bash
# terminal 1 / cửa sổ 1
ANTHROPIC_API_KEY=*** npm start

# terminal 2 / cửa sổ 2
export ANTHROPIC_BASE_URL=http://localhost:3000
export ANTHROPIC_AUTH_TOKEN=*** any value — the bridge holds the real key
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
   export GEMINI_API_KEY="your-g…-key"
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
export BRIDGE_API_KEY="***"   # only if the bridge has no OPENAI_API_KEY in .env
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
| `GET /health` | Health check | — |

## ⚙️ Configuration · Cấu hình

Copy `.env.example` → `.env`:

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Serves Claude Code via `/v1/messages` |
| `OPENAI_API_KEY` | Serves Codex via `/v1/chat/completions` |
| `GEMINI_API_KEY` | Serves Antigravity CLI (native + OpenAI-compat) |
| `PORT` | Bridge port (default `3000`) |
| `OPENAI_BASE_URL` | Custom OpenAI-compatible endpoint |
| `GEMINI_BASE_URL` | Custom Gemini endpoint |

**Key priority / Ưu tiên key:** the server `.env` key wins; if none is set for a provider, the key sent by the client (`Authorization`, `x-api-key`, `x-goog-api-key`, `?key=`) is passed through instead.

## 🔒 Security notes · Lưu ý bảo mật

- The bridge is designed for **local / private** use. It allows CORS from any origin — do not expose it to the public internet without adding authentication.
- Bridge được thiết kế cho dùng **local / nội bộ**. CORS đang cho phép mọi origin — đừng mở ra internet công cộng nếu chưa thêm lớp xác thực.
- Never commit `.env` — it is git-ignored. / Không bao giờ commit `.env` — file đã được gitignore.

## 📝 Notes · Ghi chú

- Model names in `server.js` (`MODELS`) and in the UI are examples — edit them for your account. / Tên model trong `server.js` và UI chỉ là ví dụ — hãy sửa theo tài khoản của bạn.
- Tool configurations may change with new releases of Claude Code / Codex / Antigravity. / Cấu hình công cụ có thể thay đổi theo phiên bản mới.

## 📄 License

[MIT](LICENSE) © 2026 Aniworld123