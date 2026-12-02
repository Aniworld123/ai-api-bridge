#!/usr/bin/env node
'use strict';
/**
 * AI API Bridge — a zero-dependency API gateway for AI coding tools.
 *
 * Bridges one local endpoint to three AI providers:
 *   POST /v1/messages                              -> Anthropic  (Claude Code)
 *   POST /v1/chat/completions                      -> OpenAI / Gemini OpenAI-compat (Codex)
 *   POST /v1beta/models/*:generateContent          -> Gemini native (Antigravity CLI)
 *   GET  /v1/models | GET /health                  -> metadata
 *
 * Keys are read from .env / environment variables. If no server key is set,
 * keys sent by the client (Authorization / x-api-key / x-goog-api-key) are
 * passed through instead.
 */
const http = require('http');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const { Readable } = require('stream');

/* ---------- tiny .env loader (no dependencies) ---------- */
function loadDotEnv() {
  try {
    const txt = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
    for (const line of txt.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
      }
    }
  } catch { /* no .env — fine */ }
}
loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

const ENV = {
  anthropicKey: (process.env.ANTHROPIC_API_KEY || '').trim(),
  openaiKey: (process.env.OPENAI_API_KEY || '').trim(),
  openaiBase: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
  geminiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiBase: (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/+$/, ''),
};

/** Example models shown by GET /v1/models — edit freely. */
const MODELS = [
  { id: 'claude-sonnet-4-5', owned_by: 'anthropic', via: 'anthropic' },
  { id: 'claude-opus-4-1', owned_by: 'anthropic', via: 'anthropic' },
  { id: 'claude-haiku-4-5', owned_by: 'anthropic', via: 'anthropic' },
  { id: 'gpt-4.1', owned_by: 'openai', via: 'openai' },
  { id: 'gpt-4o', owned_by: 'openai', via: 'openai' },
  { id: 'gpt-5-codex', owned_by: 'openai', via: 'openai' },
  { id: 'gemini-2.5-pro', owned_by: 'google', via: 'gemini' },
  { id: 'gemini-2.5-flash', owned_by: 'google', via: 'gemini' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

/* ---------- helpers ---------- */
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type,Authorization,x-api-key,anthropic-version,x-goog-api-key,anthropic-dangerous-direct-browser-access'
  );
}

function sendJSON(res, code, obj) {
  const body = JSON.stringify(obj);
  cors(res);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function bearer(req) {
  const m = String(req.headers['authorization'] || '').match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : '';
}

async function pipeUpstream(res, upstream) {
  const headers = { 'Content-Type': upstream.headers.get('content-type') || 'application/json' };
  const cc = upstream.headers.get('cache-control');
  if (cc) headers['Cache-Control'] = cc;
  cors(res);
  res.writeHead(upstream.status, headers);
  if (!upstream.body) return res.end();
  res.on('error', () => {}); // client gone — ignore
  Readable.fromWeb(upstream.body).pipe(res); // streams (SSE) pass through untouched
}

/* ---------- API routes ---------- */
async function handleApi(req, res, url) {
  const p = url.pathname;

  /* health */
  if (p === '/health' && req.method === 'GET') {
    return sendJSON(res, 200, {
      ok: true,
      name: 'ai-api-bridge',
      time: new Date().toISOString(),
      providers: {
        anthropic: Boolean(ENV.anthropicKey),
        openai: Boolean(ENV.openaiKey),
        gemini: Boolean(ENV.geminiKey),
      },
    });
  }

  /* model list */
  if (p === '/v1/models' && req.method === 'GET') {
    const configured = { anthropic: !!ENV.anthropicKey, openai: !!ENV.openaiKey, gemini: !!ENV.geminiKey };
    return sendJSON(res, 200, {
      object: 'list',
      data: MODELS.map((m) => ({
        id: m.id,
        object: 'model',
        created: Math.floor(Date.now() / 1000),
        owned_by: m.owned_by,
        configured: configured[m.via],
      })),
    });
  }

  /* Anthropic Messages API -> Claude Code */
  if (p === '/v1/messages' && req.method === 'POST') {
    const key = ENV.anthropicKey || req.headers['x-api-key'] || bearer(req);
    if (!key) {
      return sendJSON(res, 400, {
        type: 'error',
        error: {
          type: 'invalid_request_error',
          message: 'No Anthropic API key. Set ANTHROPIC_API_KEY on the bridge (in .env) or send an x-api-key header.',
        },
      });
    }
    const body = await readBody(req);
    const up = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': req.headers['anthropic-version'] || '2023-06-01',
      },
      body,
    });
    return pipeUpstream(res, up);
  }

  /* OpenAI-compatible Chat Completions -> Codex (and Gemini via its OpenAI-compat endpoint) */
  if (p === '/v1/chat/completions' && req.method === 'POST') {
    const bodyRaw = (await readBody(req)).toString('utf8');
    let model = '';
    try { model = String((JSON.parse(bodyRaw) || {}).model || ''); } catch { /* ignore */ }
    const reqKey = bearer(req);
    const isGemini = model.toLowerCase().startsWith('gemini');

    let target, key;
    if (ENV.openaiKey) {
      target = ENV.openaiBase + '/chat/completions';
      key = ENV.openaiKey;
    } else if (ENV.geminiKey && (isGemini || !reqKey)) {
      target = ENV.geminiBase + '/v1beta/openai/chat/completions';
      key = ENV.geminiKey;
    } else {
      target = ENV.openaiBase + '/chat/completions';
      key = reqKey;
    }
    if (!key) {
      return sendJSON(res, 400, {
        error: {
          type: 'invalid_request_error',
          message: 'No API key. Set OPENAI_API_KEY and/or GEMINI_API_KEY on the bridge, or send Authorization: Bearer <key>.',
        },
      });
    }
    const up = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: bodyRaw,
    });
    return pipeUpstream(res, up);
  }

  /* Gemini native API -> Antigravity CLI (GOOGLE_GEMINI_BASE_URL) */
  const g = p.match(/^\/v1beta\/models\/([^:/]+):(generateContent|streamGenerateContent)$/);
  if (g && req.method === 'POST') {
    const key = req.headers['x-goog-api-key'] || url.searchParams.get('key') || ENV.geminiKey;
    if (!key) {
      return sendJSON(res, 400, {
        error: { message: 'No Gemini API key. Send x-goog-api-key (or ?key=) or set GEMINI_API_KEY on the bridge.' },
      });
    }
    const body = await readBody(req);
    const up = await fetch(`${ENV.geminiBase}/v1beta/models/${g[1]}:${g[2]}${url.search}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body,
    });
    return pipeUpstream(res, up);
  }

  return sendJSON(res, 404, { error: `Not found: ${req.method} ${p}` });
}

/* ---------- static files ---------- */
async function serveStatic(res, url) {
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { p = '/'; }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, p));
  if (!file.startsWith(PUBLIC_DIR)) return sendJSON(res, 403, { error: 'Forbidden' });
  try {
    const data = await fsp.readFile(file);
    cors(res);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  } catch {
    sendJSON(res, 404, { error: 'Not found' });
  }
}

/* ---------- server ---------- */
const server = http.createServer(async (req, res) => {
  try {
    cors(res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/v1') || url.pathname.startsWith('/v1beta') || url.pathname === '/health') {
      return await handleApi(req, res, url);
    }
    return await serveStatic(res, url);
  } catch (e) {
    if (!res.headersSent) sendJSON(res, 502, { error: { message: `Bridge error: ${e && e.message ? e.message : e}` } });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  const flag = (b) => (b ? '\u2713' : '\u2717');
  console.log('');
  console.log(`  🌉  AI API Bridge  ->  http://localhost:${PORT}`);
  console.log(`      anthropic ${flag(!!ENV.anthropicKey)}   openai ${flag(!!ENV.openaiKey)}   gemini ${flag(!!ENV.geminiKey)}`);
  console.log('      (✗ = no key in .env — client keys will be passed through)');
  console.log('');
});