// Run on any computer with Node:  TZ=America/New_York node tests/run.js
// Pretends it is Tuesday 15 Dec 2026, 11:30 AM.
process.env.TZ = process.env.TZ || 'America/New_York';
// stand-in for the iPhone's own converter, with just the characters these tests need
const S = { 買: '买', 電: '电', 費: '费', 塵: '尘', 機: '机', 藥: '药', 掃: '扫', 樣: '样', 點: '点' };
global.toSimplified = x => x.replace(/./g, c => S[c] || c);
const { think, thinkJSON } = require('../MomHelper/brain.js');
const now = new Date(2026, 11, 15, 11, 30).getTime();
const at = (mo, d, h, m) => new Date(2026, mo - 1, d, h, m).getTime();
const base = {
  now, pending: null, home: '100 Main St, Flushing, NY',
  alarms: [{ id: 'A', label: '起身', at: at(12, 16, 7, 0) }, { id: 'B', label: '食藥', hour: 20, minute: 0, weekdays: [0, 1, 2, 3, 4, 5, 6] }],
  tasks: [{ id: 't1', title: '買牛奶' }, { id: 't2', title: '交電費' }],
  howtos: [{ id: 'h1', title: '吸塵機', keywords: ['掃地機', '機械人'], steps: ['撳中間個大掣', '等佢行完', '倒垃圾'] }]
};
let pass = 0, fail = 0;
// tests that set the 7:00 wake-up start from a phone that doesn't have it yet
const start = (turns, ctx) => ({ ...base, ...(!ctx && /^(聽朝七點叫我起身|明早七點叫我起床)$/.test([].concat(turns)[0]) ? { alarms: [base.alarms[1]] } : {}), ...(ctx || {}) });
// turns: string or [strings]; want: English reply pattern; check(last reply)
function t(turns, want, check, ctx) {
  let c = start(turns, ctx), r;
  for (const s of [].concat(turns)) { r = think(s, c); c = { ...c, pending: r.pending }; }
  let ok = want.test(r.en), why = '';
  if (ok && check) { try { ok = !!check(r); } catch (e) { ok = false; why = e.message; } }
  checkWritten(turns, ctx);
  ok ? pass++ : (fail++, console.log('FAIL', JSON.stringify(turns), '\n   got:', r.en, '|', r.say, JSON.stringify(r.action || r.pending), why));
  if (process.argv[2] === '-v' && ok) console.log([].concat(turns).join(' → '), '\n   ', r.say, '\n   ', r.en);
}
// In Cantonese mode the screen must still read as standard Chinese; only her own words may stay Cantonese.
const written = [];
function checkWritten(turns, ctx) {
  let c = { ...start(turns, ctx), dialect: 'cantonese' }, r;
  for (const s of [].concat(turns)) { r = JSON.parse(thinkJSON(s, JSON.stringify(c))); c = { ...c, pending: r.pending }; }
  written.push([turns, r]);
}
const one = r => (r.action || r.pending.action).alarms;
const solo = { alarms: [base.alarms[0]] }, none = { alarms: [] };

// setting alarms
t('聽朝七點叫我起身', /tomorrow 7:00 AM/, r => one(r)[0].at === at(12, 16, 7, 0));
t('聽朝7:30叫我起身', /tomorrow 7:30 AM/);
t('聽朝7點半叫醒我', /tomorrow 7:30 AM/);
t('幫我較個鬧鐘聽日朝早六點三', /tomorrow 6:15 AM/);
t('較鬧鐘下晝三點九', /today 3:45 PM/);
t('校鬧鐘下晝3.9', /today 3:45 PM/);
t('下晝三點搭四提我覆診', /today 3:20 PM \(覆診\)/);
t('下晝兩點兩個字提我食藥', /today 2:10 PM \(食藥\)/);
t('今晚八點十五分提我食藥', /today 8:15 PM \(食藥\)/);
t('今晚十二點叫我', /tomorrow 12:00 AM/);
t('今晚十點半提我熄爐', /today 10:30 PM \(熄爐\)/);
t('明天早上八點叫我起床', /tomorrow 8:00 AM/);
t('每日朝早八點提我食藥', /every day 8:00 AM \(食藥\)/, r => one(r)[0].weekdays.length === 7);
t('每日朝早八點同夜晚八點提我食藥', /8:00 AM \(食藥\) and every day 8:00 PM \(食藥\)/, r => one(r).length === 2);
t('每晚九點提我食藥', /every day 9:00 PM/);
t('逢星期一三五下晝兩點提我打太極', /Monday, Wednesday, Friday 2:00 PM \(打太極\)/);
t('逢星期一至五朝早七點叫我起身', /weekdays 7:00 AM/);
t('星期五下晝三點提我睇醫生', /Friday 12\/18 3:00 PM \(睇醫生\)|Friday.*3:00 PM/, r => one(r)[0].at === at(12, 18, 15, 0));
t('下個禮拜三朝早十點提我睇牙', /Wednesday 12\/23 10:00 AM/);
t('十二月二十號朝早九點提我覆診', /Sunday 12\/20 9:00 AM \(覆診\)/);
t('set鬧鐘7am', /tomorrow 7:00 AM/);
t('三點叫我', /today 3:00 PM/);
t('十點叫我', /today 10:00 PM/);
t('十二點叫我', /today 12:00 PM/);
t(['每日八點提我食藥'], /Morning or evening/);
t(['每日八點提我食藥', '夜晚'], /every day 8:00 PM \(食藥\)/);
t(['聽日八點提我買餸', '朝早'], /tomorrow 8:00 AM \(買餸\)/);
t(['幫我較鬧鐘'], /What time/);
t(['幫我較鬧鐘', '聽朝七點'], /tomorrow 7:00 AM/);
t(['提我食藥', '今晚八點'], /today 8:00 PM \(食藥\)/);
t(['聽朝七點叫我起身', '啱'], /Done. Rings tomorrow 7:00 AM/, r => r.action.type === 'setAlarms');
t(['聽朝七點叫我起身', '好呀'], /Done/);
t(['聽朝七點叫我起身', '係'], /Done/);
t(['聽朝七點叫我起身', '唔啱'], /nothing was changed/, r => !r.action);
t(['聽朝七點叫我起身', '唔係'], /nothing was changed/, r => !r.action);
t(['聽朝七點叫我起身', '唔啱 係八點'], /tomorrow 8:00 AM \(起身\)/);
t(['聽朝七點叫我起身', '唔係,八點半'], /tomorrow 8:30 AM/);
t(['每日朝早八點提我食藥', '唔啱,九點'], /every day 9:00 AM \(食藥\)/);
t(['今朝八點提我食藥'], /already passed/);

// timers
t('十分鐘後叫我', /today 11:40 AM/, r => r.action.alarms[0].at === now + 6e5);
t('計時二十分鐘', /11:50 AM/);
t('半個鐘後提我熄火', /12:00 PM \(熄火\)/);
t('個半鐘之後叫我', /1:00 PM/);
t('兩個鐘後提我收衫', /1:30 PM \(收衫\)/);
t('三個字後叫我', /11:45 AM/);
t('過5分鐘提我閂爐', /11:35 AM \(閂爐\)/);

// listing, changing, cancelling
t('我有咩鬧鐘', /2 alarm/);
t('有冇較鬧鐘', /2 alarm|no alarms/i);
t('我有咩鬧鐘', /no alarms/, null, none);
t('將七點嘅鬧鐘改做八點', /Change tomorrow 7:00 AM.* to tomorrow 8:00 AM/, r => r.pending.action.replace[0] === 'A');
t('鬧鐘改做八點半', /Change tomorrow 7:00 AM.* to tomorrow 8:30 AM/, null, solo);
t('將食藥個鬧鐘改到九點', /every day 8:00 PM \(食藥\) to every day 9:00 PM/);
t(['改鬧鐘'], /Which one/);
t(['改鬧鐘', '朝早七點', '六點半'], /to tomorrow 6:30 AM/);
t(['將七點嘅鬧鐘改做八點', '啱'], /Changed to tomorrow 8:00 AM/);
t(['將七點嘅鬧鐘改做八點', '唔啱 九點'], /tomorrow 9:00 AM/, r => r.pending.action.replace[0] === 'A');
t('取消七點嘅鬧鐘', /Cancel alarm: tomorrow 7:00 AM/, r => r.pending.action.ids.join() === 'A');
t('取消食藥嘅鬧鐘', /Cancel alarm: every day 8:00 PM/);
t('取消所有鬧鐘', /Cancel alarm.*;/);
t('取消鬧鐘', /Which one/);
t(['取消鬧鐘', '夜晚八點'], /Cancel alarm: every day 8:00 PM/);
t('取消鬧鐘', /Cancel alarm: tomorrow/, null, solo);
t('取消五點嘅鬧鐘', /No alarm at that time/);

// to-do list
t('記低買雞蛋', /Saved to Reminders: 買雞蛋\./, r => r.action.due === null);
t('幫我寫低要打電話俾醫生', /打電話俾醫生/);
t('提我聽日交電費', /交電費 \(tomorrow\)/, r => r.action.hasTime === false);
t('記低聽日三點開會', /開會 \(tomorrow 3:00 PM\)/);
t('提我買餸', /Reminders: 買餸/);
t(['記低', '買橙'], /Reminders: 買橙/);
t('今日有咩要做', /2 to do/);
t('讀我嘅清單', /2 to do/);
t('買咗牛奶', /Checked off: 買牛奶/);
t('交電費搞掂咗', /Checked off: 交電費/);
t(['做完喇', '交電費'], /Checked off: 交電費/);

// getting around
t('點去唐人街', /transit or driving/);
t(['點去唐人街', '搭車'], /唐人街 by transit/, r => /travelmode=transit/.test(r.action.url) && decodeURIComponent(r.action.url).includes('destination=唐人街&'));
t(['點去唐人街', '揸車'], /唐人街 by car/, r => /dir_action=navigate/.test(r.action.url));
t('搭巴士去法拉盛', /法拉盛 by transit/);
t('搭地鐵去時代廣場', /時代廣場 by transit/);
t('去唐人街搭咩車', /唐人街 by transit/);
t('去唐人街點搭車', /唐人街 by transit/);
t('揸車去Costco', /Costco by car/);
t('我想去圖書館', /圖書館: transit/);
t('帶我去機場', /機場/);
t('由屋企搭車去機場', /機場 by transit/);
t('由法拉盛去唐人街點搭車', /唐人街 by transit/, r => decodeURIComponent(r.action.url).includes('origin=法拉盛'));
t(['返屋企', '搭車'], /屋企 by transit/, r => /100%20Main/.test(r.action.url));
t('返屋企', /Home address is not set/, null, { home: '' });
t('附近有咩超市', /nearby: 超市/);
t('邊度有藥房', /nearby: 藥房/);
t('搵附近嘅銀行', /nearby: 銀行/);

// how-tos
t('點樣用吸塵機', /Step 1 of 3: 撳中間個大掣/);
t('部掃地機點用', /Step 1 of 3/);
t(['點樣用吸塵機', '下一步'], /Step 2 of 3/);
t(['點樣用吸塵機', '下一步', '再講'], /Step 2 of 3/);
t(['點樣用吸塵機', '下一步', '下一步', '搞掂'], /Well done/);
t('點樣整蒸水蛋', /YouTube for: 點樣整蒸水蛋/);
t('教我煲湯', /YouTube/);
t('蘿蔔糕點整', /YouTube/);

// everything else
t('而家幾點', /Tuesday, 11:30 AM/);
t('今日星期幾', /Tuesday/);
t('你識做咩', /Examples/);
t('救命', /911/);
t('今日天氣好好', /Not understood/);
t('', /Heard nothing/);
t(['聽朝七點叫我起身', '而家幾點'], /It is Tuesday/, r => !r.action);   // changing her mind never sets the alarm
t(['點去唐人街', '算啦'], /never mind/);

// trickier sentences
t('七點十五叫我', /7:15 PM/);
t('聽朝七點零五分叫我起身', /7:05 AM/);
t('聽朝七點踏正叫我起身', /7:00 AM/);
t('聽朝九點三個字叫我', /9:15 AM/);
t('提我三點去接孫', /3:00 PM \(接孫\)/);
t('記得聽日帶遮', /帶遮 \(tomorrow\)/);
t('唔該聽朝六點叫我起身', /tomorrow 6:00 AM/);
t('我想聽朝六點起身', /tomorrow 6:00 AM/);
t('聽晚七點提我打俾阿妹', /tomorrow 7:00 PM \(打俾阿妹\)/);
t('星期二朝早九點提我倒垃圾', /12\/22 9:00 AM/);
t('逢星期二四六下晝五點提我淋花', /Tuesday, Thursday, Saturday 5:00 PM \(淋花\)/);
t('每個星期日朝早十點提我打電話俾阿媽', /every Sunday 10:00 AM/);
t('逢星期一三點提我倒垃圾', /Morning or evening|every Monday/, r => !/Wednesday/.test(r.en));
t('平日朝早六點半叫醒我', /weekdays 6:30 AM/);
t('每日十二點提我食藥', /Morning or evening|12:00 PM/);
t('每日中午十二點提我食藥', /every day 12:00 PM/);
t('每日朝早八點、下晝兩點同夜晚八點提我食藥', /8:00 AM.*2:00 PM.*8:00 PM/, r => one(r).length === 3);
t('十五分鐘後提我飲水', /11:45 AM \(飲水\)/);
t('一個鐘之後叫我', /12:30 PM/);
t('兩個半鐘後叫我', /2:00 PM/);
t('較鬧鐘 18:30', /today 6:30 PM/);
t('唔要七點嗰個鬧鐘', /Cancel alarm: tomorrow 7:00 AM/);
t('熄咗聽朝個鬧鐘', /Which one|Cancel/);
t('聽朝個鬧鐘改做六點', /Which one|tomorrow 6:00 AM/);
t('七點個鬧鐘改去下晝三點', /3:00 PM/);
t('點樣去法拉盛圖書館呀', /法拉盛圖書館/);
t('我要去睇醫生', /醫生/);
t('搭咩巴士去皇后區醫院', /皇后區醫院 by transit/);
t('點搭地鐵去布碌崙八大道', /布碌崙八大道 by transit/);
t('行路去郵局', /郵局 on foot/);
t('最近嘅廁所喺邊度', /nearby: 廁所/);
t('我想返屋企', /屋企/);
t('洗衣機點開', /YouTube/);
t('點樣較細電話字', /YouTube/);
t('點煮飯', /YouTube/);
t('搵片教我打太極', /YouTube/);
t('聽日有咩要做', /to do/);
t('剔走買牛奶', /Checked off: 買牛奶/);
t('食咗藥喇', /Which one/);
t('幾點呀', /11:30/);
t(['聽朝七點叫我起身', '啱啱好'], /Done/);
t(['聽朝七點叫我起身', '得喇'], /Done/);
t(['聽朝七點叫我起身', '冇問題'], /Done/);
t(['聽朝七點叫我起身', '唔好較住'], /nothing was changed/);
t(['聽朝七點叫我起身', '唔啱 要聽晚七點'], /tomorrow 7:00 PM/);
t(['聽朝七點叫我起身', '係八點'], /tomorrow 8:00 AM/);
t(['點去唐人街', '坐車'], /by transit/);
t(['點去唐人街', '坐地鐵'], /by transit/);
t(['點去唐人街', '自己揸車'], /by car/);

t(['聽朝七點叫我起身', '吓咩呀', '啱'], /Done. Rings tomorrow 7:00 AM/);
t(['聽朝七點叫我起身', '吓咩呀'], /Did not catch that.*Is that right/, r => r.buttons.length === 2);
t(['點去唐人街', '嗯嗯呀呀', '搭車'], /by transit/);

// lists and how-tos saved in simplified still match her speech
const hans = { tasks: [{ id: 't1', title: '买牛奶' }, { id: 't2', title: '交电费' }], howtos: [{ id: 'h1', title: '吸尘机', keywords: ['扫地机'], steps: ['撳掣', '倒垃圾'] }], alarms: [{ id: 'B', label: '食药', hour: 20, minute: 0, weekdays: [0, 1, 2, 3, 4, 5, 6] }, base.alarms[0]] };
t('買咗牛奶', /Checked off: 买牛奶/, null, hans);
t('交電費搞掂咗', /Checked off: 交电费/, null, hans);
t(['做完喇', '交電費'], /Checked off: 交电费/, null, hans);
t('點樣用吸塵機', /Step 1 of 2/, null, hans);
t('部掃地機點用', /Step 1 of 2/, null, hans);
t('取消食藥嘅鬧鐘', /Cancel alarm: every day 8:00 PM/, null, hans);

// yes and no typed in simplified
t(['聽朝七點叫我起身', '系'], /Done/);
t(['聽朝七點叫我起身', '唔系'], /nothing was changed/);

// the EN toggle: no Chinese left in the English for everyday requests
function e(s, want) {
  const r = JSON.parse(thinkJSON(s, JSON.stringify(start(s)))), all = [r.en].concat(r.buttons.map(b => b.en));
  const ok = want.test(all.join(' | ')) && !/[\u4e00-\u9fff]/.test(all.join('')) && all.every(Boolean);
  ok ? pass++ : (fail++, console.log('FAIL english', s, all));
}
e('聽朝七點叫我起身', /tomorrow 7:00 AM \(wake up\).* \| Yes \| No/);
e('每日八點提我食藥', /Morning \| Afternoon/);
e('點去唐人街', /Chinatown: transit or driving\? \| Transit \| Drive \| Uber/);
e('取消鬧鐘', /7:00 AM \| 8:00 PM/);
e('取消食藥嘅鬧鐘', /take medicine/);
e('記低買牛奶', /buy milk/);

// pausing, hesitating and correcting herself mid-sentence
t('聽朝 七點 叫我起身', /tomorrow 7:00 AM \(起身\)/);
t('嗯聽朝呃七點叫我起身', /tomorrow 7:00 AM \(起身\)/);
t('聽朝七點唔係八點叫我起身', /tomorrow 8:00 AM \(起身\)/, r => one(r).length === 1);
t('聽朝七點半 唔係 八點半叫我起身', /tomorrow 8:30 AM/, r => one(r).length === 1);
t('每日朝早八點錯咗九點提我食藥', /every day 9:00 AM \(食藥\)/, r => one(r).length === 1);
t('記低 買牛奶', /Reminders: 買牛奶/);
t('搭車 去 唐人街', /唐人街 by transit/);
t(['聽朝七點叫我起身', '嗯'], /Done/);
t(['聽朝七點叫我起身', '嗯 唔啱'], /nothing was changed/);

// Mandarin mode: understands Mandarin, and no Cantonese leaks into the replies
const CANTO = /[嘅咗啱唔係喺嚟嘢冇咁哋嗰邊搵撳喇啲晝揸掣叻]|屋企|聽日|朝早|而家|夜晚/;
function m(turns, want, check, ctx) {
  let c = { ...start(turns, ctx), dialect: 'mandarin' }, r;
  for (const s of [].concat(turns)) { r = JSON.parse(thinkJSON(s, JSON.stringify(c))); c = { ...c, pending: r.pending }; }
  const shown = [r.say].concat(r.buttons.map(b => b.label)).join(' | ');
  const ok = want.test(r.en) && !CANTO.test(shown) && (!check || check(r));
  ok ? pass++ : (fail++, console.log('FAIL mandarin', JSON.stringify(turns), '\n   got:', r.en, '|', shown));
  if (process.argv[2] === '-m') console.log([].concat(turns).join(' → '), '\n   ', shown);
}
m('明早七點叫我起床', /tomorrow 7:00 AM \(wake up\)/, r => /明天早上七點整/.test(r.say));
m('明天早上七點半叫我起床', /tomorrow 7:30 AM/);
m('設個鬧鐘下午三點', /today 3:00 PM/);
m('今天晚上八點十五分提醒我吃藥', /today 8:15 PM \(take medicine\)/);
m('每天早上八點和晚上八點提醒我吃藥', /8:00 AM.*8:00 PM/, r => r.pending.action.alarms.length === 2);
m('每周一三五下午兩點提醒我打太極', /Monday, Wednesday, Friday 2:00 PM/);
m('下周三早上十點提醒我看醫生', /12\/23 10:00 AM/);
m('每天八點提醒我吃藥', /Morning or evening/);
m(['每天八點提醒我吃藥', '晚上'], /every day 8:00 PM/);
m(['明早七點叫我起床', '對'], /Done/);
m(['明早七點叫我起床', '是的'], /Done/);
m(['明早七點叫我起床', '不對'], /nothing was changed/, r => !r.action);
m(['明早七點叫我起床', '不對，是八點'], /tomorrow 8:00 AM/);
m('明早七點不對八點叫我起床', /tomorrow 8:00 AM/, r => r.pending.action.alarms.length === 1);
m('十分鐘後叫我', /11:40 AM/);
m('半小時後提醒我關火', /12:00 PM/);
m('一個半小時後叫我', /1:00 PM/);
m('我有什麼鬧鐘', /2 alarm/);
m('把七點的鬧鐘改成八點', /Change tomorrow 7:00 AM/);
m('取消鬧鐘', /Which one/);
m('取消所有鬧鐘', /Cancel alarm/);
m('記下買雞蛋', /buy|買雞蛋/, r => r.action.title === '買雞蛋');
m('提醒我明天交電費', /交電費 \(tomorrow\)/);
m('今天有什麼事要做', /2 to do/);
m('買了牛奶', /Checked off/);
m('交了電費', /Checked off/);
m('怎麼去唐人街', /transit or driving/);
m(['怎麼去唐人街', '開車'], /by car/);
m('坐地鐵去時代廣場', /時代廣場 by transit/);
m('走路去郵局', /郵局 on foot/);
m('去圖書館怎麼走', /圖書館: transit/);
m(['我要回家', '坐車'], /home by transit/);
m('我要回家', /Home address is not set/, null, { home: '' });
m('附近有什麼藥店', /nearby: 藥店/);
m('最近的廁所在哪裡', /nearby: 廁所\./);
m('怎麼用吸塵器', /Step 1 of 1/, null, { howtos: [{ id: 'h1', title: '吸塵機', keywords: [], steps: ['按中間的按鈕'] }] });
m(['怎麼用吸塵器', '下一步', '再說一遍'], /Step 2 of 3/);
m('怎麼做蒸水蛋', /YouTube/);
m('現在幾點', /Tuesday, 11:30 AM/);
m('你會做什麼', /Examples/);
m('今天天氣很好', /Not understood/);
m(['明早七點叫我起床', '啊什麼'], /Did not catch/);
m(['怎麼去唐人街', '算了'], /never mind/);
t('交咗電費', /Checked off: 交電費/);

// mixing the two in one sentence, whichever DouDou answers in
[
  ['聽朝早上七點叫我起床', /tomorrow 7:00 AM/], ['明天朝早七點半叫我起身', /tomorrow 7:30 AM/],
  ['每天朝早八點提我吃藥', /every day 8:00 AM \(take medicine\)/], ['每日早上八點同晚上八點提醒我食藥', /8:00 AM.*8:00 PM/],
  ['今晚八點提醒我吃藥', /today 8:00 PM \(take medicine\)/], ['較個鬧鐘明早六點', /tomorrow 6:00 AM/],
  ['將七點的鬧鐘改成八點', /Change tomorrow 7:00 AM/], ['我有什麼鬧鐘呀', /2 alarm/], ['幫我記下買餸', /buy groceries/],
  ['提醒我聽日交電費', /交電費 \(tomorrow\)/], ['買了牛奶喇', /Checked off/], ['點樣坐地鐵去時代廣場', /時代廣場 by transit/],
  ['怎麼去唐人街呀', /transit or driving/], ['附近有冇藥店', /nearby: 藥店/], ['怎麼煲湯', /YouTube/], ['而家幾點了', /11:30 AM/]
].forEach(([words, want]) => ['cantonese', 'mandarin'].forEach(dialect => {
  const r = JSON.parse(thinkJSON(words, JSON.stringify({ ...base, dialect })));
  want.test(r.en) ? pass++ : (fail++, console.log('FAIL mixed', dialect, words, r.en));
}));
t(['聽朝七點叫我起身', '對'], /Done/); t(['聽朝七點叫我起身', '是'], /Done/); t(['聽朝七點叫我起身', '好的'], /Done/);
t(['聽朝七點叫我起身', '不對'], /nothing was changed/); t(['聽朝七點叫我起身', '不是，八點'], /tomorrow 8:00 AM/);

// gas stations and web searches
['最近嘅油站喺邊度', '附近有冇油站', '我要入油', '架車冇油喇', '最近的加油站在哪裡', '我要加油', '幫我找加油站'].forEach(s => t(s, /nearby: gas station/));
t('番茄炒蛋要咩材料', /Google for: 番茄炒蛋 材料/);
t('番茄炒蛋需要什麼材料', /Google for: 番茄炒蛋 材料/);
t('上網搵番茄炒蛋', /Google for: 番茄炒蛋\./);
t(['上網搵', '番茄炒蛋'], /Google for: 番茄炒蛋/);
m('上網找番茄炒蛋', /Google for: 番茄炒蛋/);
t('搵片教我整番茄炒蛋', /YouTube/);

// English words in the middle of Chinese, the way she really talks
[
  ['搭bus去Flushing', /to Flushing by transit/], ['搭 bus 去 Flushing', /to Flushing by transit/], ['坐 subway 去 Times Square', /Times Square by transit/],
  ['drive 去 Costco', /to Costco by car/], ['walk 去 library', /library on foot/], ['附近有冇 gas station', /nearby: gas station/], ['架車冇 gas 喇', /nearby: gas station/],
  ['入 gas', /nearby: gas station/], ['我要入gas', /nearby: gas station/], ['set alarm 聽朝七點', /tomorrow 7:00 AM/], ['set 個 alarm 7am', /7:00 AM/],
  ['cancel 個 alarm', /Which one/], ['cancel 七點個 alarm', /Cancel alarm: tomorrow 7:00 AM/], ['將七點個 alarm change 做八點', /Change tomorrow 7:00 AM/],
  ['google 番茄炒蛋', /Google for: 番茄炒蛋\./], ['上 Google 搵番茄炒蛋', /Google for: 番茄炒蛋\./], ['YouTube 搵鄧麗君', /YouTube for: 鄧麗君/],
  ['開 YouTube', /Opening YouTube/], ['開 WeChat', /Opening WeChat/], ['打開微信', /Opening WeChat/], ['open Google Maps', /Opening Google Maps\./],
  ['加落 shopping list 買雞蛋', /Reminders: 買雞蛋/], ['讀我個 list', /2 to do/], ['今日有咩 to do', /2 to do/], ['remind 我聽日交電費', /交電費 \(tomorrow\)/],
  ['幫我 note 低買 milk', /Reminders: 買 milk/], ['去 Port Authority Bus Terminal', /Port Authority Bus Terminal: transit/],
  ['搭 bus 去 Port Authority Bus Terminal', /Port Authority Bus Terminal by transit/], ['附近有冇 Walgreens', /nearby: Walgreens/],
  ['點去 Elmhurst Hospital', /Elmhurst Hospital: transit/], ['返 home', /transit or driving/], ['timer 十分鐘', /11:40 AM/], ['我有咩 alarm', /2 alarm/]
].forEach(([s, want]) => t(s, want));
t(['聽朝七點叫我起身', 'OK'], /Done/); t(['聽朝七點叫我起身', 'yes'], /Done/); t(['聽朝七點叫我起身', 'no'], /nothing was changed/);
t(['點去唐人街', 'bus'], /by transit/); t(['點去唐人街', 'drive'], /by car/); t(['點樣用吸塵機', 'next'], /Step 2/);
t('點去唐人街', /transit or driving/, r => /bus、subway/.test(r.say) && r.buttons[0].label === '🚌 Bus / subway');

// doing a recent one again
const past = { recents: [{ id: 'r1', title: '去 Flushing (bus / subway)', url: 'https://maps/flushing' }, { id: 'r2', title: 'YouTube: 蒸水蛋', url: 'https://yt/egg' }, { id: 'r3', title: '附近 gas station', url: 'https://maps/gas' }] };
t('再嚟一次', /Which one again/, r => r.buttons.length === 3, past);
t('再嚟一次', /Nothing recent/);
t(['再嚟一次', '去 Flushing (bus / subway)'], /Opening again/, r => r.action.url === 'https://maps/flushing', past);
t(['再嚟一次', 'YouTube: 蒸水蛋'], /Opening again/, r => r.action.url === 'https://yt/egg', past);
t(['再嚟一次', '附近 gas station'], /Opening again/, r => r.action.url === 'https://maps/gas', past);
t(['再嚟一次', 'Flushing'], /Opening again/, r => r.action.url === 'https://maps/flushing', past);
t(['再嚟一次', '蒸水蛋'], /Opening again/, r => r.action.url === 'https://yt/egg', past);
t(['再嚟一次', '算啦'], /never mind/, null, past);
t('頭先嗰個', /Which one again/, null, past);
m('再來一次', /Which one again/, null, past);
m('上次那個', /Which one again/, null, past);
t('搭bus去Flushing', /Flushing/, r => r.action.recent === '去 Flushing (bus / subway)');
t(['返屋企', 'drive'], /by car/, r => r.action.recent === '返屋企 (揸車)' && !/Main/.test(r.action.recent));
t('今日天氣好好', /Not understood/, r => r.lost === true);

// British English
function uk(s, want) { const r = JSON.parse(thinkJSON(s, JSON.stringify({ ...base, english: 'uk' }))), x = [r.en].concat(r.buttons.map(b => b.en)).join(' | '); want.test(x) ? pass++ : (fail++, console.log('FAIL uk', s, x)); }
uk('十二月二十號朝早九點提我覆診', /Sunday 20\/12 9:00 am/);
uk('點去唐人街', /public transport or driving\? \| Public transport \| Drive/);
uk('買咗牛奶', /Ticked off/);

// asking for an alarm she already has
const seven = (() => { const d = new Date(base.now); d.setDate(d.getDate() + 1); d.setHours(7, 0, 0, 0); return d.getTime(); })();
const have = { alarms: [{ id: 'a', label: '起身', at: seven }, { id: 'b', label: '食藥', hour: 20, minute: 0, weekdays: [0, 1, 2, 3, 4, 5, 6] }] };
t('聽朝七點叫我起身', /already set/, r => !r.action && !r.pending, have);
t('每日夜晚八點提我食藥', /already set/, r => !r.action, have);
t('聽朝八點叫我起身', /Set alarm/, null, have);
t('每日朝早八點提我食藥', /Set alarm/, null, have);
m('明早七點叫我起床', /already set/, null, have);

// lost, going home, and Uber
const uber = r => /^https:\/\/m\.uber\.com\/ul\/\?action=setPickup&pickup=my_location&dropoff\[formatted_address\]=100%20Main/.test(r.action.url);
t('我蕩失路呀', /Don't worry. To 屋企: transit or driving/, r => r.buttons.length === 3);
t(['我蕩失路', '搭車'], /to 屋企 by transit/);
t('唔知自己喺邊', /Don't worry/);
t("I'm lost", /Don't worry/);
t('take me home', /To 屋企: transit/);
t('I want to go home', /To 屋企: transit/);
t('how do I get home', /To 屋企: transit/);
m('我迷路了', /Don't worry/);
t(['返屋企', 'Uber'], /Opening Uber to 屋企/, uber);
t('叫 Uber 返屋企', /Opening Uber/, uber);
t('叫的士返屋企', /Opening Uber/, uber);
t('call taxi 返屋企', /Opening Uber/, uber);
t('叫車去唐人街', /Opening Uber to 唐人街/, r => r.action.recent === '去 唐人街 (Uber)');
t('搭的士去 Costco', /Opening Uber to Costco/);
t(['幫我叫 Uber', '唐人街'], /Opening Uber to 唐人街/);
m('打車回家', /Opening Uber/);
m('叫 Uber 去唐人街', /Opening Uber/);
t('記低俾錢的士', /Reminders|記低|Written|Saved/);
t('提我叫的士', /Reminders|Saved|Added|提/, r => r.action.type === 'addTask');
t('行路返屋企', /on foot/);

// general questions go to Google; the rest offers it
const google = q => r => r.action && decodeURIComponent(r.action.url).includes('google.com/search?q=' + q);
t('Costco 幾點閂門', /Searching Google/, google('Costco 幾點閂門'));
t('美國總統係邊個', /Searching Google/);
t('google 下今日 Costco 幾點閂門', /Searching Google/, google('今日 Costco'));
t('點解貓咪唔食嘢', /Searching Google/);
t('感冒點算', /Searching Google/);
// but never when it's urgent, or someone is after her money
for (const q of ['心口好痛點算', '我跌倒咗起唔到身點算', '唞唔到氣', '食錯藥點算', '屋企着火', 'chest pain', '救命']) t(q, /911/, r => !r.action);
m('我胸口痛怎麼辦', /911/); m('我呼吸不到', /911/);
for (const q of ['有人打電話叫我過錢點算', '有人話我要買 gift card', '佢叫我俾密碼佢']) t(q, /scam/, r => !r.action);
t('提我過錢俾阿妹', /Reminders|Saved|Added|Write/i, r => r.action.type === 'addTask');
t('買火燭鐘', /./, r => !/911/.test(r.en));
t('今日好靚仔', /Not understood/, r => r.lost && /Google/.test(r.buttons[0].label) && /^上網搵/.test(r.buttons[0].text));
t('你識教我咩', /I can teach you these/, r => r.buttons[0].text === '點樣吸塵機');
t(['有咩教學', '點樣吸塵機'], /Step 1 of 3/);
t('你識做咩', /Examples|Here|what/i);

// sums
for (const [q, want] of [['八十四加二十', /84 \+ 20 = 104$/], ['84 加 20 等於幾多', /= 104$/], ['一百二十減三十五點五', /120 - 35.5 = 84.5$/], ['三乘四加二', /= 14$/], ['二加三乘四', /= 14$/], ['一千二百除以四', /= 300$/], ['12.5 x 3', /= 37.5$/],
  ['84 蚊俾 20% 貼士', /Tip 16.8, total 100.8/], ['六十蚊加百分之十五貼士', /Tip 9, total 69/], ['一百二十蚊八折', /96. Saves 24/], ['200 蚊七五折', /: 150\./], ['96 蚊三個人分', /= 32 each/], ['200 的 15%', /= 30\./], ['一百二加三十', /120 \+ 30 = 150$/], ['一百零二加三', /102 \+ 3 = 105$/], ['兩萬三千加五百', /23000 \+ 500 = 23500$/], ['五除以零', /divide by zero/], ['幫我計下十五加六十七', /= 82$/], ['$1,250 + 300', /= 1550$/], ['開計數機', /Just tell me the sum/]]) t(q, want, r => !r.action);
m('八十四減二十是多少', /= 64$/); m('84塊錢給20%小費', /total 100.8/);
// sentences with numbers that aren't sums
t('聽朝八點叫我起身', /Set alarm/); t('記低買三個蘋果', /Reminders|Saved/); t('加多個鬧鐘聽朝九點', /tomorrow 9:00/); t('十分鐘後叫我', /ringing/i);

// calling the goat by name
t('都都,聽朝七點叫我起身', /tomorrow 7:00 AM \(起身\)/);
t('都都呀 搭車去唐人街', /唐人街 by transit/);
t('都都記低買牛奶', /Reminders: 買牛奶/);

const leaks = written.filter(([turns, r]) => {
  if (r.pending && r.pending.kind === 'steps') return false;          // the family's own how-to wording
  const own = [].concat(turns).join(' '), shown = [r.show].concat(r.buttons.map(b => b.label)).join(' ').replace(/[「『][^」』]*[」』]/g, '');
  const bad = [...shown].filter((c, i) => CANTO.test(c) && !own.includes(c));
  return bad.length || /聽日|朝早|而家|夜晚/.test(shown);
});
if (leaks.length) { fail += leaks.length; [...new Map(leaks.map(l => [l[1].show, l])).values()].forEach(l => console.log('CANTONESE ON SCREEN', JSON.stringify(l[0]), l[1].show, l[1].buttons.map(b => b.label).join(' / '))); }
else pass++;
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
