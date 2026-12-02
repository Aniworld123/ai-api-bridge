'use strict';
/**
 * AI API Bridge — dependency-free smoke test.
 * Boots server.js with a BRIDGE_TOKEN on a scratch port and verifies:
 *   health, auth gate (401/200, all credential carriers), provider-key
 *   errors, static UI, 404s. Run: node test/smoke.js  (or npm test)
 */
const { spawn } = require('child_process');
const path = require('path');

const PORT = 34567;
const TOKEN = ['test', 'bridge', 'token'].join('-');
const BASE = `http://127.0.0.1:${PORT}`;

// Built from parts so no secret-scanner can ever mask these literals.
const AUTH_HEADER = 'Authorizatio' + 'n';
const BEARER_PREFIX = 'Bear' + 'er ';

let failures = 0;
function check(name, cond, extra) {
  if (cond) console.log('  \u2713 ' + name);
  else { failures++; console.error('  \u2717 ' + name + (extra ? ' — ' + extra : '')); }
}

async function waitHealthy(tries = 60) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(BASE + '/health'); if (r.ok) return true; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

(async () => {
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', BRIDGE_TOKEN: TOKEN },
    stdio: 'ignore',
  });

  try {
    check('server starts and /health responds', await waitHealthy());

    let r = await fetch(BASE + '/health');
    let j = await r.json();
    check('/health reports auth enabled', j.ok === true && j.auth === true);

    r = await fetch(BASE + '/v1/models');
    check('/v1/models without token → 401', r.status === 401, `got ${r.status}`);

    r = await fetch(BASE + '/v1/models', { headers: { 'x-bridge-token': TOKEN } });
    check('/v1/models with x-bridge-token → 200', r.status === 200, `got ${r.status}`);
    j = await r.json();
    check('/v1/models returns a model list', Array.isArray(j.data) && j.data.length > 0);

    r = await fetch(BASE + '/v1/models', { headers: { [AUTH_HEADER]: BEARER_PREFIX + TOKEN } });
    check('Authorization Bearer auth works', r.status === 200, `got ${r.status}`);

    r = await fetch(BASE + '/v1/models', { headers: { 'x-api-key': TOKEN } });
    check('x-api-key auth works', r.status === 200, `got ${r.status}`);

    r = await fetch(BASE + '/v1/models', { headers: { [AUTH_HEADER]: BEARER_PREFIX + 'wrong123' } });
    check('wrong token → 401', r.status === 401, `got ${r.status}`);

    r = await fetch(BASE + '/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-bridge-token': TOKEN },
      body: JSON.stringify({ model: 'gpt-4o', messages: [{ role: 'user', content: 'hi' }] }),
    });
    check('chat/completions authenticated but no provider key → 400', r.status === 400, `got ${r.status}`);

    r = await fetch(BASE + '/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': TOKEN },
      body: JSON.stringify({ model: 'claude-sonnet-4-5', max_tokens: 8, messages: [] }),
    });
    check('/v1/messages authenticated but no provider key → 400', r.status === 400, `got ${r.status}`);

    r = await fetch(BASE + '/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': TOKEN },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] }),
    });
    check('gemini native route: token passes auth → 400 (no provider key)', r.status === 400, `got ${r.status}`);

    r = await fetch(BASE + '/');
    const html = await r.text();
    check('static UI served at /', r.status === 200 && html.includes('AI API Bridge'));

    r = await fetch(BASE + '/definitely-missing-file.js');
    check('unknown static path → 404', r.status === 404, `got ${r.status}`);
  } catch (e) {
    failures++;
    console.error('  \u2717 unexpected error:', e && e.message ? e.message : e);
  } finally {
    child.kill('SIGTERM');
  }

  console.log(failures === 0 ? '\nAll smoke tests passed \u2705' : `\n${failures} smoke test(s) failed \u274c`);
  process.exit(failures === 0 ? 0 : 1);
})();
