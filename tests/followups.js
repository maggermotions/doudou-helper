// Follow-ups: several sentences in a row, carrying his question (pending) and the note of the topic as the app does.
//   TZ=America/New_York node tests/followups.js
const { thinkJSON } = require('./load.js');
const start = new Date(2026, 11, 23, 10, 0).getTime();
const base = { now: start, pending: null, home: '100 Main St', alarms: [], tasks: [], people: [], maps: [], recents: [], howtos: [], busStop: true, busServer: true };
let pass = 0, fail = 0;
function talk(turns) {
  let c = { ...base }, r;
  for (const t of turns) {
    if (typeof t === 'number') { c.now += t * 60000; continue; }          // minutes go by
    if (t === '#back') { c.pending = null; continue; }                     // Back drops his question, not the note
    try { r = JSON.parse(thinkJSON(t, JSON.stringify(c))); } catch (e) { console.log("ERR", JSON.stringify(turns), t, e.message); r = { en: "ERR", say: "" }; }
    c.pending = r.pending;
    if (r.topic !== undefined) c.topic = r.topic;
  }
  return { r, c };
}
function t(name, turns, ok) {
  const { r, c } = talk(turns);
  let good = false; try { good = ok(r, c); } catch (e) {}
  good ? pass++ : (fail++, console.log('FAIL', name, JSON.stringify(turns), '\n   got:', r.en, '|', r.say, JSON.stringify(r.action || r.pending), JSON.stringify(c.topic)));
}
const a = r => r.action || {}, pa = r => (r.pending && r.pending.action) || {};
const url = x => decodeURIComponent(String(x.url || ''));
const trip = '三月去廣州嘅機票', exact = '幫我搵三月十號去廣州三十一號返嘅機票，兩個人';
// ----- trip -----
t('hotel reads back', [exact, '#back', '那酒店呢'], r => r.pending.kind === 'confirm' && /2027-03-10 to 2027-03-31/.test(r.en) && /酒店/.test(r.show));
t('hotel opens', [exact, '#back', '那酒店呢', '啱'], r => a(r).type === 'open' && /hotels in Guangzhou 2027-03-10 to 2027-03-31 2 adults/.test(url(a(r))));
t('month only', [trip, '#back', '那酒店呢'], r => /2027-03-10 to 2027-03-31/.test(r.en));
t('hotel with the card open', [trip, '那酒店呢'], r => r.pending.kind === 'confirm');
t('april', [trip, '#back', '四月呢'], r => a(r).type === 'flightPicker' && a(r).ym === '2027-04' && a(r).to === '廣州');
t('budget', [trip, '#back', '如果五百蚊呢'], r => a(r).price === 500 && a(r).ym === '2027-03');
t('correction', [trip, '#back', '唔係，係五月'], r => a(r).ym === '2027-05');
t('another city', ['三月去廣州嘅機票，兩個人', '#back', '咁香港呢'], r => a(r).to === '香港' && a(r).ym === '2027-03' && a(r).people === 2);
t('weather there', [trip, '#back', '嗰邊天氣點呀'], r => a(r).type === 'weather' && a(r).place === '廣州');
t('airport', [trip, '#back', '去機場點去'], r => r.pending.kind === 'mode' && /JFK/.test(r.pending.dest));
t('tickets or hotel', [trip, '#back', '那酒店呢', '#back', '幾錢呀'], r => r.buttons.length === 2);
t('tickets keeps the trip', [trip, '#back', '那酒店呢', '#back', '幾錢呀', '機票'], r => a(r).type === 'flightPicker' && a(r).to === '廣州');
t('dim sum asks where', [trip, '#back', '我想去飲茶'], r => r.buttons.length === 2 && !r.action);
t('dim sum there', [trip, '#back', '我想去飲茶', '廣州'], r => /飲茶 廣州/.test(url(a(r))));
t('dim sum nearby', [trip, '#back', '我想去飲茶', '附近'], r => /google\.com\/maps/.test(url(a(r))) && !/廣州/.test(url(a(r))));
t('no trip', ['那酒店呢'], r => !r.action && /哪里/.test(r.show));
t('no trip, then city and month', ['那酒店呢', '廣州', '三月'], r => r.pending.kind === 'confirm' && /Guangzhou/.test(r.en));
t('expired', [trip, '#back', 11, '那酒店呢'], r => !r.action && /哪里/.test(r.show));
t('still fresh', [trip, '#back', 9, '那酒店呢'], r => r.pending.kind === 'confirm');
t('never mind forgets', [trip, '#back', '算喇', '四月呢'], (r, c) => a(r).type !== 'flightPicker' && !c.topic);
t('alarm keeps the trip', [trip, '#back', '幫我較個鬧鐘七點', '#back', '那酒店呢'], r => r.pending.kind === 'confirm');
t('newest trip wins', [trip, '#back', '五月去香港嘅機票', '#back', '那酒店呢'], r => /Hong Kong/.test(r.en) && /2027-05/.test(r.en));
t('medicine as ever', [trip, '#back', '我啲藥幾點食'], r => !/廣州|Guangzhou/.test(r.say + r.en));
t('mandarin', [trip, '#back', '那住的地方呢'], r => r.pending.kind === 'confirm');
t('english', [trip, '#back', 'what about the hotel'], r => r.pending.kind === 'confirm');
t('long sentence', [trip, '#back', '哎呀我諗住呀，咁如果住酒店呢，大概幾錢呀'], r => r.pending.kind === 'confirm');
t('nearby hotel is not the trip', [trip, '#back', '附近酒店'], r => /google\.com\/maps/.test(url(a(r))));
// ----- cooking -----
const dish = '番茄炒蛋要買咩材料';
t('what to buy', ['我想煮番茄炒蛋', '#back', '要買咩呀'], r => a(r).type === 'shopping' && a(r).dish === '番茄炒蛋');
t('a video', [dish, '#back', '有冇片呢'], r => /youtube/.test(url(a(r))) && /番茄炒蛋/.test(url(a(r))));
t('where to buy', [dish, '#back', '邊度買到呀'], r => /supermarket/.test(url(a(r))));
t('remind to buy', [dish, '#back', '聽日提我買'], r => /番茄炒蛋/.test(JSON.stringify(r)) && a(r).type !== 'shopping');
t('another dish', [dish, '#back', '唔係，係蒸魚'], (r, c) => c.topic.dish !== '番茄炒蛋');
// ----- weather -----
t('tomorrow', ['今日天氣點呀', '聽日呢'], r => a(r).type === 'weather' && a(r).day === 1);
t('other city', ['香港天氣', '聽日呢'], r => a(r).place === '香港' && a(r).day === 1);
t('city follows', ['聽日天氣', '香港呢'], r => a(r).place === '香港' && a(r).day === 1);
t('umbrella', ['香港天氣', '要唔要帶遮'], r => a(r).place === '香港');
t('weather after recipe wins', [dish, '#back', '今日天氣點呀', '聽日呢'], r => a(r).type === 'weather');
// ----- place -----
t('hours', ['最近嘅 Costco 喺邊', '幾點關門'], r => /Costco 營業時間/.test(url(a(r))));
t('how to get there', ['最近嘅 Costco 喺邊', '點去呀'], r => /Costco/.test(JSON.stringify(r.pending || r.action)));
// ----- money -----
t('another amount', ['100美金換人民幣', '一百五十蚊呢'], r => a(r).type === 'money' && a(r).amount === 150 && a(r).to === 'CNY');
t('another currency', ['100美金換人民幣', '港紙呢'], r => a(r).to === 'HKD' && a(r).amount === 100);
// ----- must not -----
t('health is never noted', ['我有啲咳，邊隻咳藥水好呀'], (r, c) => !c.topic);
t('a new ask is not a follow-up', ['今日天氣點呀', '打電話俾我個女'], r => a(r).type !== 'weather');
t('time is not a follow-up', ['100美金換人民幣', '而家幾點呀'], r => a(r).type !== 'money');
console.log(pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
