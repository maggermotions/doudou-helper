// The contract between the rules (JS) and the app (Swift). Run:  TZ=America/New_York node tests/contract.js
// Brain.think in Brain.swift reads the reply JSON with `as?` and falls back to empty values, so a field with the wrong type
// would silently show nothing. This runs many sentences through thinkJSON and checks the fields Swift reads have the types it expects.
process.env.TZ = process.env.TZ || 'America/New_York';
const path = require('path');
global.toSimplified = x => x;
const { thinkJSON } = require('./load.js');
const now = new Date(2026, 11, 15, 11, 30).getTime();
const A = (id, label, h) => ({ id, label, at: new Date(2026, 11, 16, h, 0).getTime() });
const ctx = { now, meds: true, busStop: true, busServer: true, home: '100 Main St, Flushing, NY', dialect: 'cantonese', english: 'us', pending: null, alarms: [A('A', '起身', 7)], tasks: [{ id: 't1', title: '買牛奶' }] };

const sentences = new Set(['聽朝七點叫我起身', '今日天氣', '巴士幾時到', '附近餐廳', '返屋企', '十分鐘後叫我', '記低買雞蛋', '睇清單', '我有咩鬧鐘', '打電話俾阿媽', '我胸口痛', '你識做咩', '而家幾點', '八十四加二十', 'YouTube 搵粵曲', '用英文講我想要一杯水', '影相睇餐牌', '地鐵有冇事', '點樣連WiFi', 'blah blah qwerty', '']);
const folder = path.join(__dirname, '../evals');
for (const f of require('fs').readdirSync(folder).filter(f => /^phrases\d*\.js$/.test(f))) for (const row of require(path.join(folder, f))) sentences.add(row[0]);

let checked = 0; const problems = new Map();
const bad = (why, example) => { if (!problems.has(why)) problems.set(why, example); };
const isStr = x => typeof x === 'string', isNum = x => typeof x === 'number' && isFinite(x), isBool = x => typeof x === 'boolean', isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const strs = x => Array.isArray(x) && x.every(isStr);
// Fields of action that Brain.action reads, and the type Swift casts them to. Only checked when present.
const ACTION = { type: isStr, url: isStr, phone: isStr, name: isStr, body: isStr, text: isStr, title: isStr, place: isStr, placeEn: isStr, dish: isStr, address: isStr, mode: isStr, line: isStr, from: isStr, to: isStr, id: isStr, when: isStr, words: isStr, recent: isStr,
  ids: strs, items: strs, lines: strs, add: isBool, after: isBool, call: isBool, near: isBool, other: isBool, asked: isBool, hasTime: isBool, foreign: isBool, location: isBool, on: isBool, once: isBool,
  lat: isNum, lon: isNum, amount: isNum, day: isNum, month: isNum, year: isNum, by: isNum, due: isNum };
const PENDING = { kind: isStr, id: isStr, i: isNum, quiet: isBool, then: isStr, text: isStr, title: isStr, who: isStr, mode: isStr, dest: isStr, people: x => Array.isArray(x) && x.every(isObj) };

function check(say, r) {
  const here = why => bad(why, say);
  if (!isObj(r)) return here('reply is not an object');
  checked++;
  for (const k of ['say', 'show', 'en']) if (!isStr(r[k])) here(`${k} must be a string`);
  if (isStr(r.say) && isStr(r.en) && !r.say && !r.en && !r.action && !r.pending) here('empty reply with nothing to do');
  if (!Array.isArray(r.buttons)) here('buttons must be an array'); else r.buttons.forEach(b => {
    if (!isObj(b)) return here('a button is not an object');
    if (!isStr(b.label) || !b.label) here('button.label must be a non-empty string');
    if (!isStr(b.text)) here('button.text must be a string');
    if (!isStr(b.en)) here('button.en must be a string');
    if (!isStr(b.note)) here('button.note must be a string');
    if (!isStr(b.card)) here('button.card must be a string');
  });
  if ('pending' in r && r.pending !== null && r.pending !== undefined) {
    if (!isObj(r.pending)) here('pending must be an object or null'); else {
      if (!isStr(r.pending.kind) || !r.pending.kind) here('pending.kind must be a non-empty string');
      for (const [k, ok] of Object.entries(PENDING)) if (k in r.pending && r.pending[k] !== null && !ok(r.pending[k])) here(`pending.${k} has the wrong type`);
      if ('action' in r.pending && !isObj(r.pending.action)) here('pending.action must be an object');
    }
  }
  const actions = [r.action, r.pending && r.pending.action].filter(x => x !== undefined && x !== null);
  for (const a of actions) {
    if (!isObj(a)) { here('action must be an object'); continue; }
    if (!isStr(a.type) || !a.type) here('action.type must be a non-empty string');
    for (const [k, ok] of Object.entries(ACTION)) if (k in a && a[k] !== null && !ok(a[k])) here(`action.${k} has the wrong type`);
  }
  for (const [k, ok] of [['understood', isBool], ['lost', isBool], ['list', isBool], ['unsure', isBool]]) if (k in r && r[k] !== undefined && !ok(r[k])) here(`${k} must be a boolean`);
  if (!isStr(r.pose)) here('pose must be a string (thinkJSON always sets it)');
  if ('lost' in r && r.lost !== true && r.lost !== false) here('lost must be a boolean');
}

for (const s of sentences) {
  let r;
  try { r = JSON.parse(thinkJSON(s, JSON.stringify(ctx))); } catch (e) { bad('thinkJSON threw or gave invalid JSON: ' + e.message, s); continue; }
  check(s, r);
  // and the next turn, with her answer to the question he asked
  if (r.pending) { try { check(s + ' > 好', JSON.parse(thinkJSON('好', JSON.stringify({ ...ctx, pending: r.pending })))); } catch (e) { bad('answering a pending question threw: ' + e.message, s); } }
}
for (const [why, example] of problems) console.log('FAIL:', why, '  e.g.', JSON.stringify(example));
console.log(`${checked} replies checked, ${problems.size} kinds of problem`);
process.exit(problems.size ? 1 : 0);
