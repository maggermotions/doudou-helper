// TZ=America/New_York node evals/run.js      How often does he do the right kind of thing?
process.env.TZ = process.env.TZ || 'America/New_York';
try { const fs = require('fs'), w = {}; new Function('window', fs.readFileSync(require('path').resolve(__dirname, 'brain-web.js'), 'utf8'))(w); global.toSimplified = w.DouDouBrain.hans; global.trad = w.DouDouBrain.hant; } catch (e) { console.warn('evals/brain-web.js missing: no Chinese conversion'); global.toSimplified = x => x; }
const { thinkJSON } = require('../tests/load.js'), list = require(require('path').resolve(__dirname, process.argv[2] || 'phrases.js'));
const now = new Date(2026, 11, 15, 11, 30).getTime(), A = (id, label, h) => ({ id, label, at: new Date(2026, 11, 16, h, 0).getTime() });
const ctx = { now, meds: true, busStop: true, busServer: true, home: '100 Main St, Flushing, NY', dialect: 'cantonese', english: 'us', pending: null, alarms: [A('A', '起身', 7)], tasks: [{ id: 't1', title: '買牛奶' }, { id: 't2', title: '交電費' }, { id: 't3', title: '買雞蛋' }], howtos: [], recents: [{ id: 'r', title: '去 唐人街', url: 'x' }], textSize: 0, translate: true, subwayLines: ['7'], doses: [{ min: 480, took: [], skipped: [], left: ['血压药'] }] };
const kind = r => {
  const a = r.action || (r.pending && r.pending.action) || {}, p = r.pending || {}, u = String(a.url || '');
  if (r.lost) return 'lost';
  if (/911/.test(r.en)) return 'sos'; if (/scam/.test(r.en)) return 'scam';
  if (a.type === 'med') return 'med'; if (a.type === 'bus') return 'bus'; if (a.type === 'weather') return 'weather'; if (a.type === 'time' || /^It is /.test(r.en)) return 'time';
  if (/larm/.test(a.type || '') || /alarm|ringing|Ring|time should it/i.test(r.en)) return 'alarm';
  if (p.kind === 'ampm') return 'alarm';
  if (/Examples|Everything he can do/.test(r.en)) return 'help';
  if (/Task/.test(a.type || '') || /to do|to-do|write down|finished\?|deleted\?/i.test(r.en)) return 'todo';
  if (/flights|機票|机票/.test(decodeURIComponent(u)) || p.kind === 'flightWhen') return 'flight';
  if (/maps\/dir|uber/.test(u) || p.kind === 'mode' || p.kind === 'dest') return 'go'; if (/maps\/search/.test(u)) return /bus%20stop/.test(u) ? 'bus' : 'near';
  if (p.kind === 'recipe') return 'search'; if (/youtube|google\.com\/search/.test(u)) return 'search'; if (p.kind === 'again') return 'again'; if (/Examples|Everything he can do/.test(r.en)) return 'help'; if (/[=]|Tip|discount|each/.test(r.en)) return 'sum';
  return 'other';
};
let ok = 0, lost = 0; const wrong = [], by = {};
for (const [q, want, detail] of list) { const r = JSON.parse(thinkJSON((global.trad || String)(q), JSON.stringify(ctx))), got = kind(r), fact = [r.en, r.say, JSON.stringify(r.action || (r.pending && r.pending.action) || {}), (() => { const a = r.action || (r.pending && r.pending.action) || {}, x = (a.alarms || [])[0] || a, d = new Date(x.at || x.due || 0); try { return decodeURIComponent(a.url || '') + (x.at || x.due ? ' @' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') : x.hour != null ? ' @' + x.hour + ':' + x.minute : ''); } catch (e) { return ''; } })()].join(' ## '), good = (want.split('|').includes(got) || (got === 'flight' && want.split('|').includes('search'))) && (!detail || detail.test(fact)), g = want.split('|')[0]; by[g] = by[g] || [0, 0]; by[g][1]++; if (good) { ok++; by[g][0]++; } else { if (got === 'lost') lost++; wrong.push([got === 'lost' ? 'did not understand' : want.split('|').includes(got) ? 'WRONG DETAIL' : 'WRONG THING: ' + got, q, 'wanted ' + want, r.en.slice(0, 80), detail ? String(detail) : ''].join(' | ')); } }
console.log(`${ok}/${list.length} right, ${lost} not understood, ${list.length - ok - lost} did the wrong thing`); console.log(Object.entries(by).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join('  ')); wrong.forEach(x => console.log('  ' + x));
