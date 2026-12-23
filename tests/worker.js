// Tests for server/worker.js with no network and no packages. Run:  node tests/worker.js
const fs = require('fs'), os = require('os'), path = require('path');
const file = path.join(os.tmpdir(), `worker-test-${process.pid}.mjs`);
fs.copyFileSync(path.join(__dirname, '../server/worker.js'), file);      // .mjs so Node reads it as a module
let pass = 0, fail = 0;
const is = (name, ok, extra) => { ok ? pass++ : (fail++, console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra))); };

(async () => {
  const worker = (await import('file://' + file)).default;
  // a fake MTA: never touches the network
  const calls = [];
  globalThis.fetch = async link => {
    calls.push(String(link));
    return new Response(JSON.stringify({ Siri: { ServiceDelivery: { StopMonitoringDelivery: [{ MonitoredStopVisit: [] }] } } }), { status: 200 });
  };
  const get = (p, env, headers = {}, init = {}) => worker.fetch(new Request('https://w.example' + p, { headers, ...init }), env);
  const open = { MTA_KEY: 'fake' };

  // 1. No APP_TOKEN: behaves as before, with or without a header
  let r = await get('/bus?stop=308209', open);
  is('no token set: bus works', r.status === 200, r.status);
  r = await get('/bus?stop=308209', open, { 'x-app-token': 'whatever' });
  is('no token set: a header is ignored', r.status === 200, r.status);
  r = await get('/', open);
  is('no token set: root answers', r.status === 200 && (await r.json()).ok === true);

  // 2. APP_TOKEN set: needed on every route
  const locked = { ...open, APP_TOKEN: 'secret-token-123', GEMINI_KEY: 'fake', TRANSIT_KEY: 'fake' };
  const before = calls.length;
  for (const p of ['/', '/bus?stop=308209', '/near?lat=40.7596&lon=-73.8301', '/way', '/think', '/other']) {
    r = await get(p, locked);
    is(`token set, none sent: ${p} is 401`, r.status === 401, r.status);
    is(`401 has no detail: ${p}`, (await r.text()) === '');
    r = await get(p, locked, { 'x-app-token': 'secret-token-124' });
    is(`wrong token (same length): ${p} is 401`, r.status === 401, r.status);
    r = await get(p, locked, { 'x-app-token': 'secret' });
    is(`wrong token (shorter): ${p} is 401`, r.status === 401, r.status);
    r = await get(p, locked, { 'x-app-token': 'secret-token-123-and-more' });
    is(`wrong token (longer): ${p} is 401`, r.status === 401, r.status);
  }
  is('refused requests never reached the MTA', calls.length === before);
  r = await get('/bus?stop=308209', locked, { 'x-app-token': 'secret-token-123' });
  is('right token: bus works', r.status === 200, r.status);
  r = await get('/think', locked, { 'x-app-token': 'secret-token-123' });
  is('right token: /think GET answers its status', r.status === 200 && (await r.json()).ok === true);
  r = await get('/', locked, { 'x-app-token': 'secret-token-123' });
  is('right token: root answers', r.status === 200);
  r = await get('/bus?stop=308209', { ...open, APP_TOKEN: '' });
  is('empty APP_TOKEN counts as not set', r.status === 200, r.status);

  // 3. Behaviour that must not change
  r = await get('/bus?stop=12', open);
  is('bad stop code is 400', r.status === 400, r.status);
  is('answers are JSON, not cached', /application\/json/.test(r.headers.get('content-type')) && r.headers.get('cache-control') === 'no-store');
  is('no CORS headers are added', r.headers.get('access-control-allow-origin') === null);
  r = await get('/bus?stop=308209', {});
  is('missing MTA_KEY is 500', r.status === 500, r.status);
  r = await get('/near?lat=10&lon=10', open);
  is('far away place: outside', (await r.json()).outside === true);
  r = await get('/way?from=40.7,-73.8&to=40.75,-73.9', { TRANSIT_KEY: '' });
  is('way without key is 500', r.status === 500, r.status);
  r = await get('/think', { GEMINI_KEY: '' }, {}, { method: 'POST', body: '{}' });
  is('think without key is 500', r.status === 500, r.status);
  r = await get('/think', { GEMINI_KEY: 'x' }, {}, { method: 'POST', body: '{"heard":[]}' });
  is('think with nothing heard is 400', r.status === 400, r.status);
  r = await get('/bus?stop=308209', open, {}, { method: 'POST', body: 'x' });
  is('POST to /bus is still answered as before', r.status === 200, r.status);

  // 4. Rate limits on /bus and /near (per client address, in memory)
  const from = ip => ({ 'cf-connecting-ip': ip });
  let last;
  for (let i = 0; i < 120; i++) { last = await get('/bus?stop=308209', open, from('9.9.9.1')); if (last.status !== 200) break; }
  is('120 /bus calls in a row are allowed', last.status === 200, last.status);
  last = await get('/bus?stop=308209', open, from('9.9.9.1'));
  is('the 121st /bus call is 429', last.status === 429, last.status);
  is('429 says what happened', typeof (await last.json()).error === 'string');
  last = await get('/bus?stop=308209', open, from('9.9.9.2'));
  is('another address is not affected', last.status === 200, last.status);
  last = await get('/near?lat=10&lon=10', open, from('9.9.9.1'));
  is('/near has its own count', last.status === 200, last.status);
  for (let i = 0; i < 60; i++) last = await get('/near?lat=10&lon=10', open, from('9.9.9.3'));
  last = await get('/near?lat=10&lon=10', open, from('9.9.9.3'));
  is('the 61st /near call is 429', last.status === 429, last.status);
  // /think passes the last lines to the AI only when the phone sends them, with long numbers hidden
  {
    const seen = [];
    const keep = globalThis.fetch;
    globalThis.fetch = async (link, init) => { if (String(link).includes('generativelanguage')) { seen.push(JSON.parse(init.body).contents[0].parts[0].text); return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"say":"今日天氣"}' }] } }] }), { status: 200 }); } return keep(link, init); };
    r = await get('/think', { GEMINI_KEY: 'x' }, from('9.9.9.7'), { method: 'POST', body: JSON.stringify({ heard: ['唔係呢個'], recent: ['Her: 天氣', 'DouDou: 點解', 'Her: 12345678'] }) });
    is('think with recent answers', r.status === 200 && (await r.json()).say === '今日天氣');
    is('recent lines reach the AI, numbers hidden', seen[0] && seen[0].includes('Earlier in this conversation') && seen[0].includes('Her: #') && !seen[0].includes('12345678'), seen[0]);
    seen.length = 0;
    await get('/think', { GEMINI_KEY: 'x' }, from('9.9.9.8'), { method: 'POST', body: JSON.stringify({ heard: ['天氣'] }) });
    is('no recent: the question is as before', seen[0] === 'Heard: ["天氣"]', seen[0]);
    seen.length = 0;
    await get('/think', { GEMINI_KEY: 'x' }, from('9.9.9.9'), { method: 'POST', body: JSON.stringify({ heard: ['咁酒店呢'], about: 'a trip, 廣州, 12345678' }) });
    is('what she was talking about reaches the AI, numbers hidden', seen[0] && seen[0].includes('She was just talking about') && seen[0].includes('廣州') && !seen[0].includes('12345678'), seen[0]);
    globalThis.fetch = keep;
  }
  // the old limits are unchanged: /think allows 30, /way allows 12
  for (let i = 0; i < 30; i++) last = await get('/think', { GEMINI_KEY: 'x' }, from('9.9.9.4'), { method: 'POST', body: '{"heard":[]}' });
  last = await get('/think', { GEMINI_KEY: 'x' }, from('9.9.9.4'), { method: 'POST', body: '{"heard":[]}' });
  is('/think still limits at 30', last.status === 429, last.status);
  for (let i = 0; i < 12; i++) last = await get('/way?from=40.7,-73.8&to=40.75,-73.9', { TRANSIT_KEY: 'x' }, from('9.9.9.5'));
  last = await get('/way?from=40.7,-73.8&to=40.75,-73.9', { TRANSIT_KEY: 'x' }, from('9.9.9.5'));
  is('/way still limits at 12', last.status === 429, last.status);

  fs.unlinkSync(file);
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e); try { fs.unlinkSync(file); } catch {} process.exit(1); });
