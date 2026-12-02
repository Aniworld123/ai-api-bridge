'use strict';
/* ═══════════ AI API Bridge — UI logic (bilingual EN/VI) ═══════════ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

/* ───────────────────────── i18n ───────────────────────── */
const I18N = {
  en: {
    'nav.providers': 'Providers',
    'nav.setup': 'Setup',
    'nav.tester': 'Tester',
    'nav.generator': 'Config generator',
    'hero.badge': 'Works with Claude Code · Antigravity · Codex',
    'hero.title': 'One bridge for <span class="grad">every AI coding tool</span>.',
    'hero.sub': 'Run a tiny local gateway that speaks Anthropic, OpenAI and Gemini — then point Claude Code, Antigravity and Codex at it. Zero dependencies, no build step.',
    'hero.cta1': 'Quick start',
    'hero.cta2': 'Try the tester',
    'hero.note': 'Your keys stay on your machine — the bridge runs 100% locally.',
    'steps.title': 'Up and running in 3 steps',
    's1.t': 'Add your keys',
    's1.d': 'Copy .env.example to .env and paste the API keys you have (any subset works).',
    's2.t': 'Start the bridge',
    's2.d': 'npm start → gateway live at http://localhost:3000.',
    's3.t': 'Point your tools',
    's3.d': 'Set one env var (or a config file) per tool — copy-paste snippets are below.',
    'prov.title': 'Connect your tool',
    'prov.sub': 'Click a card to reveal copy-paste setup steps.',
    'claude.desc': "Anthropic's terminal coding agent. Point ANTHROPIC_BASE_URL at the bridge and every request flows through your own keys.",
    'claude.s1': 'Start the bridge with your Anthropic key:',
    'claude.s2': 'Then run Claude Code against the bridge:',
    'claude.s3': 'No bridge? Use Anthropic directly:',
    'claude.note': '💡 Works on macOS, Linux and Windows (PowerShell: $env:ANTHROPIC_BASE_URL="http://localhost:3000").',
    'ag.desc': 'The Antigravity CLI can authenticate with a Gemini API key and a custom Gemini-compatible endpoint — ideal for routing through this bridge.',
    'ag.s1': 'Set the CLI model provider to Gemini:',
    'ag.s2': 'Export your key, optionally route via the bridge, then run:',
    'ag.s3': 'Get a free Gemini API key in Google AI Studio:',
    'ag.note': '⚠️ The Antigravity IDE does not support bring-your-own-key yet (as of late 2025) — this applies to the CLI and SDK.',
    'codex.desc': 'Codex CLI reads ~/.codex/config.toml. Register the bridge as a custom provider and it will speak Chat Completions through it.',
    'codex.s1': 'Add a provider to ~/.codex/config.toml:',
    'codex.s2': 'Export the key (only needed if the bridge has no OPENAI_API_KEY), then run:',
    'codex.s3': 'Or use Codex natively with OpenAI:',
    'codex.note': '💡 The bridge also serves Gemini models in OpenAI format — set model = "gemini-2.5-flash" to mix providers.',
    'setup.title': 'Run the bridge',
    'setup.envTitle': 'Environment variables',
    'setup.epTitle': 'Endpoints',
    'setup.use': 'Purpose',
    'setup.keyRule': '🔑 Key priority: server .env key wins; if none is set, the key sent by the client is passed through.',
    'env.anthropic': 'Serves Claude Code via /v1/messages',
    'env.openai': 'Serves Codex via /v1/chat/completions',
    'env.gemini': 'Serves Antigravity CLI (native + OpenAI-compat)',
    'env.port': 'Bridge port (default 3000)',
    'env.oaiBase': 'Custom OpenAI-compatible endpoint',
    'env.gemBase': 'Custom Gemini endpoint',
    'ep1': 'Anthropic Messages API — Claude Code',
    'ep2': 'OpenAI-compatible chat — Codex & Gemini',
    'ep3': 'Gemini native — Antigravity CLI',
    'ep4': 'List models available through the bridge',
    'ep5': 'Health check',
    'tester.title': 'Test your API',
    'tester.sub': 'Send a real request without leaving the browser.',
    'tester.provider': 'Provider',
    'tester.mode': 'Mode',
    'tester.modeBridge': 'Via bridge',
    'tester.modeDirect': 'Direct (browser)',
    'tester.bridgeUrl': 'Bridge URL',
    'tester.key': 'API key',
    'tester.keyHint': 'Leave empty if the bridge already has the key in .env.',
    'tester.model': 'Model',
    'tester.system': 'System prompt',
    'tester.optional': '(optional)',
    'tester.prompt': 'Prompt',
    'tester.run': 'Send request',
    'tester.result': 'Result',
    'tester.empty': "The model's answer will appear here.",
    'tester.raw': 'Raw JSON',
    'tester.noteOpenai': 'ℹ️ OpenAI blocks direct browser calls (CORS) — use "Via bridge" for OpenAI.',
    'gen.title': 'Config generator',
    'gen.sub': 'Fill in your bridge URL — get ready-to-paste configs for all three tools.',
    'gen.base': 'Bridge base URL',
    'gen.codexModel': 'Codex model',
    'gen.download': '⬇ Download setup file',
    'gen.note': 'One file with every snippet — keep it private!',
    'copy': 'Copy',
    'copied': 'Copied!',
    'footer.made': 'Built for Claude Code, Antigravity & Codex users.',
    'footer.privacy': 'API keys never leave your machine.',
    't.sending': 'Sending…',
    't.ok': 'OK',
    't.fail': 'FAILED',
    't.errOpenaiDirect': 'OpenAI does not allow direct browser calls (CORS). Switch to "Via bridge" mode.',
    't.errNetwork': 'Network error — is the bridge running? Details:',
    't.tokens': 'tokens',
    'nav.auth': 'Auth',
    'auth.title': 'Authentication',
    'auth.sub': 'Set BRIDGE_TOKEN in .env and the bridge only accepts requests that carry it.',
    'auth.howTitle': 'How it works',
    'auth.how': 'The token can travel in any of these carriers: Authorization: Bearer, x-api-key, x-goog-api-key, ?key= or x-bridge-token. Real provider keys stay in the bridge\u2019s .env — or travel per-request via the x-provider-key header.',
    'auth.toolTitle': 'Which value goes where',
    'auth.envCol': 'Env value',
    'auth.note': '🔒 With BRIDGE_TOKEN set, put the real provider keys in the bridge\u2019s .env — or send them per-request via x-provider-key.',
    'env.token': 'Requires clients to authenticate (see Auth)',
    'tester.bridgeToken': 'Bridge token',
    'tester.bridgeTokenHint': 'Sent as the x-bridge-token header (bridge mode only).',
    'gen.token': 'Bridge token',
    'gen.tokenOpt': '(optional)',
  },
  vi: {
    'nav.providers': 'Công cụ',
    'nav.setup': 'Cài đặt',
    'nav.tester': 'Thử nhanh',
    'nav.generator': 'Tạo cấu hình',
    'hero.badge': 'Hỗ trợ Claude Code · Antigravity · Codex',
    'hero.title': 'Một cầu nối cho <span class="grad">mọi công cụ AI</span>.',
    'hero.sub': 'Chạy một gateway nhỏ ngay trên máy bạn, nói chuyện được với Anthropic, OpenAI và Gemini — rồi trỏ Claude Code, Antigravity và Codex vào nó. Không phụ thuộc, không cần build.',
    'hero.cta1': 'Bắt đầu nhanh',
    'hero.cta2': 'Thử ngay',
    'hero.note': 'API key không rời khỏi máy bạn — bridge chạy 100% local.',
    'steps.title': 'Hoàn thành trong 3 bước',
    's1.t': 'Thêm API key',
    's1.d': 'Sao chép .env.example thành .env và dán các API key bạn có (chỉ cần một phần cũng được).',
    's2.t': 'Khởi động bridge',
    's2.d': 'npm start → gateway chạy tại http://localhost:3000.',
    's3.t': 'Trỏ công cụ vào',
    's3.d': 'Chỉ cần một biến môi trường (hoặc file cấu hình) cho mỗi công cụ — copy-paste bên dưới.',
    'prov.title': 'Kết nối công cụ của bạn',
    'prov.sub': 'Nhấn vào thẻ để xem hướng dẫn copy-paste.',
    'claude.desc': 'Trình tác nhân code trên terminal của Anthropic. Trỏ ANTHROPIC_BASE_URL vào bridge là mọi request đi qua key của bạn.',
    'claude.s1': 'Khởi động bridge với key Anthropic:',
    'claude.s2': 'Sau đó chạy Claude Code qua bridge:',
    'claude.s3': 'Không cần bridge? Dùng Anthropic trực tiếp:',
    'claude.note': '💡 Chạy được trên macOS, Linux và Windows (PowerShell: $env:ANTHROPIC_BASE_URL="http://localhost:3000").',
    'ag.desc': 'Antigravity CLI có thể xác thực bằng Gemini API key và endpoint Gemini tương thích tùy chỉnh — lý tưởng để đi qua bridge này.',
    'ag.s1': 'Đặt model provider của CLI là Gemini:',
    'ag.s2': 'Export key, (tuỳ chọn) đi qua bridge, rồi chạy:',
    'ag.s3': 'Lấy Gemini API key miễn phí trong Google AI Studio:',
    'ag.note': '⚠️ Antigravity IDE hiện chưa hỗ trợ bring-your-own-key (cuối 2025) — hướng dẫn này áp dụng cho CLI và SDK.',
    'codex.desc': 'Codex CLI đọc ~/.codex/config.toml. Đăng ký bridge làm provider tùy chỉnh và Codex sẽ gọi Chat Completions qua đó.',
    'codex.s1': 'Thêm provider vào ~/.codex/config.toml:',
    'codex.s2': 'Export key (chỉ cần nếu bridge chưa có OPENAI_API_KEY), rồi chạy:',
    'codex.s3': 'Hoặc dùng Codex trực tiếp với OpenAI:',
    'codex.note': '💡 Bridge cũng phục vụ model Gemini theo định dạng OpenAI — đặt model = "gemini-2.5-flash" để trộn provider.',
    'setup.title': 'Chạy bridge',
    'setup.envTitle': 'Biến môi trường',
    'setup.epTitle': 'Các endpoint',
    'setup.use': 'Mục đích',
    'setup.keyRule': '🔑 Ưu tiên key: key trong .env của server được ưu tiên; nếu không có, key do client gửi lên sẽ được chuyển tiếp.',
    'env.anthropic': 'Phục vụ Claude Code qua /v1/messages',
    'env.openai': 'Phục vụ Codex qua /v1/chat/completions',
    'env.gemini': 'Phục vụ Antigravity CLI (native + OpenAI-compat)',
    'env.port': 'Cổng bridge (mặc định 3000)',
    'env.oaiBase': 'Endpoint OpenAI tương thích tùy chỉnh',
    'env.gemBase': 'Endpoint Gemini tùy chỉnh',
    'ep1': 'Anthropic Messages API — Claude Code',
    'ep2': 'Chat chuẩn OpenAI — Codex & Gemini',
    'ep3': 'Gemini gốc — Antigravity CLI',
    'ep4': 'Liệt kê model có qua bridge',
    'ep5': 'Kiểm tra trạng thái',
    'tester.title': 'Thử API ngay',
    'tester.sub': 'Gửi request thật mà không cần rời khỏi trình duyệt.',
    'tester.provider': 'Provider',
    'tester.mode': 'Chế độ',
    'tester.modeBridge': 'Qua bridge',
    'tester.modeDirect': 'Trực tiếp (trình duyệt)',
    'tester.bridgeUrl': 'URL bridge',
    'tester.key': 'API key',
    'tester.keyHint': 'Để trống nếu bridge đã có key trong .env.',
    'tester.model': 'Model',
    'tester.system': 'System prompt',
    'tester.optional': '(tuỳ chọn)',
    'tester.prompt': 'Prompt',
    'tester.run': 'Gửi request',
    'tester.result': 'Kết quả',
    'tester.empty': 'Câu trả lời của model sẽ hiện ở đây.',
    'tester.raw': 'JSON gốc',
    'tester.noteOpenai': 'ℹ️ OpenAI chặn gọi trực tiếp từ trình duyệt (CORS) — hãy dùng chế độ "Qua bridge" cho OpenAI.',
    'gen.title': 'Tạo cấu hình',
    'gen.sub': 'Điền URL bridge — nhận cấu hình sẵn dùng cho cả ba công cụ.',
    'gen.base': 'URL gốc của bridge',
    'gen.codexModel': 'Model cho Codex',
    'gen.download': '⬇ Tải file cấu hình',
    'gen.note': 'Một file chứa tất cả snippet — hãy giữ riêng tư!',
    'copy': 'Copy',
    'copied': 'Đã copy!',
    'footer.made': 'Xây dựng cho người dùng Claude Code, Antigravity & Codex.',
    'footer.privacy': 'API key không bao giờ rời khỏi máy bạn.',
    't.sending': 'Đang gửi…',
    't.ok': 'OK',
    't.fail': 'LỖI',
    't.errOpenaiDirect': 'OpenAI không cho gọi trực tiếp từ trình duyệt (CORS). Hãy chuyển sang chế độ "Qua bridge".',
    't.errNetwork': 'Lỗi mạng — bridge đã chạy chưa? Chi tiết:',
    't.tokens': 'token',
    'nav.auth': 'Xác thực',
    'auth.title': 'Xác thực (Authentication)',
    'auth.sub': 'Đặt BRIDGE_TOKEN trong .env và bridge chỉ nhận các request mang theo token này.',
    'auth.howTitle': 'Hoạt động thế nào',
    'auth.how': 'Token có thể đi qua bất kỳ đâu: Authorization: Bearer, x-api-key, x-goog-api-key, ?key= hoặc x-bridge-token. Key provider thật nằm trong .env của bridge — hoặc gửi theo từng request qua header x-provider-key.',
    'auth.toolTitle': 'Điền giá trị nào vào đâu',
    'auth.envCol': 'Giá trị env',
    'auth.note': '🔒 Khi đã đặt BRIDGE_TOKEN, hãy để key provider thật trong .env của bridge — hoặc gửi theo từng request qua x-provider-key.',
    'env.token': 'Yêu cầu client xác thực (xem mục Auth)',
    'tester.bridgeToken': 'Bridge token',
    'tester.bridgeTokenHint': 'Gửi qua header x-bridge-token (chỉ ở chế độ qua bridge).',
    'gen.token': 'Bridge token',
    'gen.tokenOpt': '(tuỳ chọn)',
  },
};

let LANG = (navigator.language || 'en').toLowerCase().startsWith('vi') ? 'vi' : 'en';
const T = (k) => (I18N[LANG] && I18N[LANG][k]) || I18N.en[k] || k;

function applyLang() {
  document.documentElement.lang = LANG;
  $$('[data-i18n]').forEach((el) => { el.textContent = T(el.dataset.i18n); });
  $$('[data-i18n-html]').forEach((el) => { el.innerHTML = T(el.dataset.i18nHtml); });
  $$('.seg button').forEach((b) => b.classList.toggle('on', b.dataset.lang === LANG));
  localStorage.setItem('ab-lang', LANG);
  renderGen(); // regenerate snippets (labels are language-neutral, but keep consistent)
}

/* ───────────────────────── language toggle ───────────────────────── */
$$('.seg button').forEach((b) => {
  b.addEventListener('click', () => { LANG = b.dataset.lang; applyLang(); });
});

/* ───────────────────────── provider cards ───────────────────────── */
$$('.pcard-head').forEach((head) => {
  head.addEventListener('click', () => {
    const card = head.closest('.pcard');
    const open = card.classList.toggle('open');
    head.setAttribute('aria-expanded', String(open));
  });
});

/* ───────────────────────── copy buttons ───────────────────────── */
function flashCopied(btn) {
  const old = btn.textContent;
  btn.textContent = T('copied');
  btn.classList.add('done');
  setTimeout(() => { btn.textContent = old === T('copied') ? T('copy') : old; btn.classList.remove('done'); }, 1400);
}

$$('.copybtn[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const target = document.getElementById(btn.dataset.copy);
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.textContent);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = target.textContent; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    flashCopied(btn);
  });
});

/* ───────────────────────── tester ───────────────────────── */
const DEFAULT_MODEL = { anthropic: 'claude-sonnet-4-5', openai: 'gpt-4o', gemini: 'gemini-2.5-flash' };
const tProvider = $('#tProvider');
const tModel = $('#tModel');

tProvider.addEventListener('change', () => {
  const cur = tModel.value.trim();
  const isDefault = Object.values(DEFAULT_MODEL).includes(cur);
  if (!cur || isDefault) tModel.value = DEFAULT_MODEL[tProvider.value];
});

function bridgeBase() {
  const v = $('#tBridgeUrl').value.trim().replace(/\/+$/, '');
  return v || 'http://localhost:3000';
}

function extractAnswer(provider, data) {
  if (provider === 'anthropic') {
    const txt = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    return { txt, usage: data.usage ? `${data.usage.input_tokens} in / ${data.usage.output_tokens} out` : '' };
  }
  if (provider === 'openai') {
    const txt = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
    const u = data.usage;
    return { txt: txt || '', usage: u ? `${u.prompt_tokens} in / ${u.completion_tokens} out` : '' };
  }
  // gemini native
  const parts = data.candidates && data.candidates[0] && data.candidates[0].content
    ? data.candidates[0].content.parts || [] : [];
  const txt = parts.map((p) => p.text || '').join('');
  const m = data.usageMetadata;
  return { txt, usage: m ? `${m.promptTokenCount} in / ${m.candidatesTokenCount} out` : '' };
}

$('#testerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const provider = tProvider.value;
  const mode = ($('input[name="tMode"]:checked') || {}).value || 'bridge';
  const key = $('#tKey').value.trim();
  const bridgeToken = $('#tBridgeToken').value.trim();
  const model = tModel.value.trim() || DEFAULT_MODEL[provider];
  const system = $('#tSystem').value.trim();
  const prompt = $('#tPrompt').value.trim();
  const statusEl = $('#tStatus');
  const answerEl = $('#tAnswer');
  const rawEl = $('#tRaw');
  const rawWrap = $('#tRawWrap');
  const runBtn = $('#tRun');

  statusEl.className = 'chip';
  statusEl.textContent = T('t.sending');
  answerEl.classList.remove('err');
  answerEl.textContent = '…';
  rawWrap.hidden = true;
  runBtn.disabled = true;

  let url, headers = { 'content-type': 'application/json' }, payload;
  const msgs = [{ role: 'user', content: prompt }];

  try {
    if (provider === 'anthropic') {
      payload = { model, max_tokens: 1024, messages: msgs };
      if (system) payload.system = system;
      if (mode === 'bridge') {
        url = bridgeBase() + '/v1/messages';
        headers['anthropic-version'] = '2023-06-01';
        if (key) headers['x-api-key'] = key;
      } else {
        url = 'https://api.anthropic.com/v1/messages';
        headers['anthropic-version'] = '2023-06-01';
        headers['anthropic-dangerous-direct-browser-access'] = 'true';
        if (!key) throw new Error('API key required in direct mode / cần API key ở chế độ trực tiếp');
        headers['x-api-key'] = key;
      }
    } else if (provider === 'openai') {
      if (mode !== 'bridge') throw new Error(T('t.errOpenaiDirect'));
      payload = { model, messages: msgs };
      if (system) payload.messages.unshift({ role: 'system', content: system });
      url = bridgeBase() + '/v1/chat/completions';
      if (key) headers.authorization = 'Bearer ' + key;
    } else {
      if (mode === 'bridge') {
        payload = { model, messages: msgs };
        if (system) payload.messages.unshift({ role: 'system', content: system });
        url = bridgeBase() + '/v1/chat/completions';
        if (key) headers.authorization = 'Bearer ' + key;
      } else {
        if (!key) throw new Error('API key required in direct mode / cần API key ở chế độ trực tiếp');
        url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
        payload = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
        if (system) payload.systemInstruction = { parts: [{ text: system }] };
      }
    }

    if (mode === 'bridge' && bridgeToken) headers['x-bridge-token'] = bridgeToken;

    const t0 = performance.now();
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
    const ms = Math.round(performance.now() - t0);
    const data = await r.json().catch(() => ({}));

    if (!r.ok) {
      const msg = (data.error && (data.error.message || data.error)) || JSON.stringify(data);
      statusEl.className = 'chip err';
      statusEl.textContent = `${T('t.fail')} · ${r.status} · ${ms}ms`;
      answerEl.classList.add('err');
      answerEl.textContent = String(msg);
    } else {
      const { txt, usage } = extractAnswer(provider, data);
      statusEl.className = 'chip ok';
      statusEl.textContent = `${T('t.ok')} · ${ms}ms`;
      answerEl.classList.remove('err');
      answerEl.textContent = txt || JSON.stringify(data, null, 2);
      if (usage) {
        const u = document.createElement('div');
        u.className = 'usage';
        u.textContent = `💡 ${usage} ${T('t.tokens')}`;
        answerEl.appendChild(u);
      }
    }
    rawEl.textContent = JSON.stringify(data, null, 2);
    rawWrap.hidden = false;
  } catch (err) {
    statusEl.className = 'chip err';
    statusEl.textContent = T('t.fail');
    answerEl.classList.add('err');
    answerEl.textContent = String(err && err.message ? err.message : err);
  } finally {
    runBtn.disabled = false;
  }
});

/* ───────────────────────── config generator ───────────────────────── */
function genTexts() {
  const base = ($('#gBase').value.trim() || 'http://localhost:3000').replace(/\/+$/, '');
  const codexModel = $('#gCodexModel').value.trim() || 'gpt-5-codex';
  const tokenEl = $('#gToken');
  const token = tokenEl ? tokenEl.value.trim() : '';

  const authLine = token
    ? `BRIDGE_TOKEN=${token}`
    : '# BRIDGE_TOKEN=\n# (optional — set it to lock the bridge / đặt để khoá bridge)';

  const env = `# ─── AI API Bridge — .env ───
# Fill in the keys you have / Điền key bạn có vào đây:
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
GEMINI_API_KEY=

# ─── Authentication / Xác thực ───
${authLine}

# Optional / Tuỳ chọn:
# PORT=3000
# OPENAI_BASE_URL=https://api.openai.com/v1
# GEMINI_BASE_URL=https://generativelanguage.googleapis.com`;

  const claude = `# ─── Claude Code → AI Bridge ───
# 1) Start the bridge (keys live in its .env) / Khởi động bridge (key nằm trong .env):
npm start

# 2) Point Claude Code at the bridge / Trỏ Claude Code vào bridge:
export ANTHROPIC_BASE_URL=${base}
export ANTHROPIC_AUTH_TOKEN=${token || 'bridge'}${token ? '\n# ^ BRIDGE_TOKEN is set — the bridge authenticates you with this token\n# ^ đã đặt BRIDGE_TOKEN — bridge xác thực bạn bằng token này' : ''}
claude`;

  const ag = `# ─── Google Antigravity CLI → AI Bridge ───
# 1) Set the CLI model provider / Đặt provider cho CLI:
{
  "modelProvider": "gemini"
}

# 2) Get a key at https://aistudio.google.com/apikey
export GEMINI_API_KEY="${token || 'your-gemini-key'}"${token ? '\n# ^ BRIDGE_TOKEN is set — put the REAL Gemini key in the bridge .env\n# ^ đã đặt BRIDGE_TOKEN — key Gemini THẬT để trong .env của bridge' : ''}

# 3) Optional — route through the bridge / Tuỳ chọn — đi qua bridge:
export GOOGLE_GEMINI_BASE_URL="${base}"

# 4) Run / Chạy:
agy`;

  const codex = `# ─── OpenAI Codex → AI Bridge ───
# File / File: ~/.codex/config.toml
model = "${codexModel}"
model_provider = "ai-bridge"

[model_providers.ai-bridge]
name = "AI Bridge"
base_url = "${base}/v1"
env_key = "BRIDGE_API_KEY"
wire_api = "chat"

# Key for the bridge / Key cho bridge${token ? ' (= BRIDGE_TOKEN — the real OpenAI key stays in the bridge .env / key OpenAI thật nằm trong .env bridge)' : ' (only if the bridge has no OPENAI_API_KEY / chỉ cần nếu bridge chưa có OPENAI_API_KEY)'}:
export BRIDGE_API_KEY="${token || 'your-key'}"

# Run / Chạy: codex`;

  return { genEnv: env, genClaude: claude, genAg: ag, genCodex: codex };
}

function renderGen() {
  const texts = genTexts();
  Object.keys(texts).forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = texts[id]; });
}

$$('.gtab').forEach((tab) => {
  tab.addEventListener('click', () => {
    $$('.gtab').forEach((t) => t.classList.toggle('on', t === tab));
    $$('.gpane').forEach((p) => { p.hidden = p.id !== tab.dataset.tab; });
  });
});

$('#gBase').addEventListener('input', renderGen);
$('#gCodexModel').addEventListener('input', renderGen);
const gTokenEl = $('#gToken');
if (gTokenEl) gTokenEl.addEventListener('input', renderGen);

/* copy the currently visible generated pane */
$('.copybtn[data-copy-active]').addEventListener('click', async function () {
  const visible = $$('.gpane').find((p) => !p.hidden);
  if (!visible) return;
  try { await navigator.clipboard.writeText(visible.textContent); } catch { /* ignore */ }
  flashCopied(this);
});

/* download all snippets as one file */
$('#gDownload').addEventListener('click', () => {
  const texts = genTexts();
  const content =
`════════════════════════════════════════════
 AI API BRIDGE — SETUP / CẤU HÌNH
 ${new Date().toISOString().slice(0, 10)}
════════════════════════════════════════════

──── .env ────
${texts.genEnv}

──── Claude Code ────
${texts.genClaude}

──── Antigravity ────
${texts.genAg}

──── Codex ────
${texts.genCodex}
`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ai-bridge-setup.txt';
  a.click();
  URL.revokeObjectURL(a.href);
});

/* ───────────────────────── init ───────────────────────── */
const savedLang = localStorage.getItem('ab-lang');
if (savedLang === 'en' || savedLang === 'vi') LANG = savedLang;
applyLang();