// Checks the first-time guide's steps (Features/Assistant+Tour.swift) against the rules. Run:  node tests/tour.js
// It cannot run the screens. It checks the words: every sentence the guide asks her to say is understood, what he says
// and what is written match on their quoted words, and the written text has no Cantonese-only characters.
const fs = require('fs'), path = require('path');
const { thinkJSON } = require('./load.js');
const src = fs.readFileSync(path.join(__dirname, '../MieDouDuc/Features/Assistant+Tour.swift'), 'utf8');
let pass = 0, fail = 0;
const is = (name, ok, extra) => { ok ? pass++ : (fail++, console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra))); };
const field = (block, name) => { const m = block.match(new RegExp(name + ': "((?:[^"\\\\]|\\\\.)*)"')); return m ? m[1].replace(/\\"/g, '"') : ''; };
const blocks = src.split('TourStep(say:').slice(1).map(b => 'say:' + b.split('\n        TourStep(')[0]);
const PHONE = { id: '00000000-0000-0000-0000-0000000000A1', title: '用都都', keywords: ['點用都都','點樣用都都','都都點用','都都點樣用','點用咩都得','咩都得點用','how to use doudou','use doudou','怎么用都都'], steps: ['按一下红色按钮，等他听，然后说出你想问的。','说完，再按一下红色按钮，或者说「唔该」。','想打字，按红色按钮旁边的键盘图案。','想看都都会做什么，按「看都都的本领」。','主页还有 Bus、天气、To-Dos 三个按钮，按一下就看到。','听不懂的时候，说「搵救兵」，请 AI 帮忙。不要说个人或敏感的资料。','想再看一次新手指南，说「教我点用都都」。'] };
const base = { howtos: [PHONE], now: new Date(2026, 11, 15, 11, 30).getTime(), pending: null, home: '100 Main St, Flushing, NY', canFind: true, askWhere: true };
const CANTO = /[嘅咗啱唔係喺嚟嘢冇咁哋嗰邊搵撳喇啲晝揸掣叻]|屋企|聽日|朝早|而家|夜晚/;
is('the guide has steps', blocks.length >= 5, blocks.length);
blocks.forEach((b, i) => {
  const say = field(b, 'say'), mand = field(b, 'sayMandarin'), show = field(b, 'show'), en = field(b, 'english'), btn = field(b, 'button');
  is(`step ${i}: has all four texts`, say && mand && show && en && btn);
  is(`step ${i}: written text has no Cantonese-only characters`, !CANTO.test(show.replace(/「[^」]*」/g, '')), show);
  is(`step ${i}: Mandarin voice has no Cantonese-only characters`, !CANTO.test(mand.replace(/「[^」]*」/g, '')), mand);
  // the words she must say or press, in 「」, are named in both
  const named = s => (s.match(/「([^」]*)」/g) || []).map(x => x.slice(1, -1).replace(/[,，.。 ]/g, ''));
  const t = x => x.replace(/[的]/g, '').replace(/該/g, '该').replace(/學/g, '学').replace(/本領|本领/, '本領').replace(/识|識/, '識').replace(/讲|講/, '講').replace(/说|說/, '說').replace(/话|話/, '話').replace(/做咩/, '做咩');
  const a = named(say).map(t), c = named(show).map(t);
  is(`step ${i}: the quoted words match what he says`, a.length === c.length && a.every((x, k) => x === c[k]), { say: a, show: c });
  // sentences she is asked to say ("问：…？" / "说「…」") are understood by the rules
  const asks = [];
  const q = say.match(/(?:問我|話我知)[:：]\s*([^?？]+)[?？]/); if (q) asks.push(q[1]);
  const quoted = say.match(/講「([^」]+)」/); if (quoted) asks.push(quoted[1]);
  for (const s of asks) { const r = JSON.parse(thinkJSON(s, JSON.stringify(base))); is(`step ${i}: "${s}" is understood`, !/^Not understood/.test(r.en) && !r.lost, r.en); }
});
// the gas station question, in the ways she might say it
for (const s of ['最近嘅加油站點去呀', '最近嘅加油站點去', '附近嘅加油站點去呀']) {
  const r = JSON.parse(thinkJSON(s, JSON.stringify(base))); is(`gas station "${s}"`, !/^Not understood/.test(r.en), r.en);
}
// the home-page button text is what the guide names
const welcome = fs.readFileSync(path.join(__dirname, '../MieDouDuc/Screens/HomeView+Welcome.swift'), 'utf8');
is('the glowing button says 看都都的本领', welcome.includes('看都都的本领'));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
