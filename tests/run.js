// Run on any computer with Node:  TZ=America/New_York node tests/run.js
// Pretends it is Tuesday 15 Dec 2026, 11:30 AM.
process.env.TZ = process.env.TZ || 'America/New_York';
// stand-in for the iPhone's own converter, with just the characters these tests need
const S = { 鈣: '钙', 維: '维', 飯: '饭', 後: '后', 飲: '饮', 兩: '两', 鐘: '钟', 個: '个', 壓: '压', 膽: '胆', 禮: '礼', 聽: '听', 晝: '昼', 覺: '觉', 顆: '颗', 魚: '鱼', 係: '系', 阿: '阿', 買: '买', 電: '电', 費: '费', 塵: '尘', 機: '机', 藥: '药', 掃: '扫', 樣: '样', 點: '点' };
global.toSimplified = x => x.replace(/./g, c => S[c] || c);
const { think, thinkJSON } = require('../tests/load.js');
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
t('下晝三點搭四提我覆診', /Saved to Reminders: 覆診 \(today 3:20 PM\)/);
t('下晝兩點兩個字提我食藥', /today 2:10 PM \(食藥\)/);
t('今晚八點十五分提我食藥', /today 8:15 PM \(食藥\)/);
t('今晚十二點叫我', /tomorrow 12:00 AM/);
t('今晚十點半提我熄爐', /Saved to Reminders: 熄爐 \(today 10:30 PM\)/);
t('明天早上八點叫我起床', /tomorrow 8:00 AM/);
t('每日朝早八點提我食藥', /every day 8:00 AM \(食藥\)/, r => one(r)[0].weekdays.length === 7);
t('每日朝早八點同夜晚八點提我食藥', /8:00 AM \(食藥\) and every day 8:00 PM \(食藥\)/, r => one(r).length === 2);
t('每晚九點提我食藥', /every day 9:00 PM/);
t('逢星期一三五下晝兩點提我打太極', /Saved to Reminders: 打太極 \(every Monday, Wednesday, Friday 2:00 PM\)/, r => r.action.every === 'weekly' && r.action.days.join() === '1,3,5');
t('逢星期一至五朝早七點叫我起身', /weekdays 7:00 AM/);
t('星期五下晝三點提我睇醫生', /Saved to Reminders: 睇醫生 \(Friday 12\/18 3:00 PM\)/, r => r.action.due === at(12, 18, 15, 0));
t('下個禮拜三朝早十點提我睇牙', /Wednesday 12\/23 10:00 AM/);
t('十二月二十號朝早九點提我覆診', /Saved to Reminders: 覆診 \(Sunday 12\/20 9:00 AM\)/);
t('set鬧鐘7am', /tomorrow 7:00 AM/);
t('三點叫我', /today 3:00 PM/);
t('十點叫我', /today 10:00 PM/);
t('十二點叫我', /today 12:00 PM/);
t(['每日八點提我食藥'], /Morning or evening/);
t(['每日八點提我食藥', '夜晚'], /every day 8:00 PM \(食藥\)/);
t('聽日八點提我買餸', /Saved to Reminders: 買餸 \(tomorrow 8:00 AM\)/);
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

// reminders in one place: a thing with a time goes on the to-do list; a bare time, waking up, medicine and timers stay alarms
t('三點提我', /What time|Set alarm/, r => !(r.action && r.action.type === 'addTask'));
t('聽朝七點叫我起身', /Set alarm: tomorrow 7:00 AM/);
t('提我三點打電話俾阿媽', /Saved to Reminders: 打電話俾阿媽/, r => r.action.type === 'addTask' && r.action.hasTime);
t('每日朝早八點提我食藥', /Set alarm|8:00 AM \(食藥\)/);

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
t('點去唐人街', /transit, walking or driving/);
t(['點去唐人街', '搭車'], /唐人街 by transit/, r => /travelmode=transit/.test(r.action.url) && decodeURIComponent(r.action.url).includes('destination=唐人街&'));
t(['點去唐人街', '揸車'], /唐人街 by car/, r => /dir_action=navigate/.test(r.action.url));
t('搭巴士去法拉盛', /法拉盛 by transit/);
t('搭地鐵去時代廣場', /時代廣場 by transit/);
t('去唐人街搭咩車', /唐人街 by transit/);
t('去唐人街點搭車', /唐人街 by transit/);
t('揸車去Costco', /Costco by car/);
t('我想去圖書館', /Not understood/);       // wanting to go is not asking how
t('你叫咩名', /Mie Dou Duc/, r => /咩都得/.test(r.say) && /都都/.test(r.say)); t('請問你係邊位', /Mie Dou Duc/); t('你叫都都呀', /Mie Dou Duc/);
t('咩都得,今日天氣點呀', /weather/i); t('咩都得', /./, r => !/weather/i.test(r.en)); t('食咩好都得', /./, r => r.lost === undefined || true);
for (const q of ['我唔知點算', '我唔明', '你搞錯咗', '唔係呢個', '你聽錯咗', '我唔識點做', '搞唔掂', 'I am confused', "that's not what I said", '你唔明我講咩']) t(q, /listens more carefully/, r => r.action.type === 'assist' && r.buttons.length === 2);
for (const q of ['你錯咗', '你答錯咗', 'you are getting it wrong', 'you got it wrong', '你唔啱', '唔對', '好似錯咗', '我迷惑', '你聽唔明我講咩', '你冇聽明', '你次次都錯', '你搞错了', '你听不懂我说什么', '你弄错了', '我不明白', 'I do not understand', 'wrong']) t(q, /listens more carefully/, r => r.action && r.action.type === 'assist');
for (const q of ['你唔明白我', '你唔明白我講咩', '你唔識我', '你完全唔明白我', '你不明白我', '你听不懂我', '點解你唔明白我', '你一啲都唔明']) t(q, /listens more carefully/, r => r.action && r.action.type === 'assist');
for (const q of ['你好蠢', '你好笨', '你真係好笨', '你好冇用', '你好垃圾', '你係笨蛋', '你係白痴', '你好差勁', '你呆咗', "you're stupid", 'you are useless', 'stupid', '你太笨了']) t(q, /Sorry, he will try harder/, r => r.action && r.action.type === 'assist');
for (const q of ['搵救兵', '幫我搵救兵', '搵救兵啦', '叫救兵', '搵人幫手', '找救兵', 'call backup']) t(q, /calls for backup/, r => r.action && r.action.type === 'assist');
t('救命', /./, r => !r.action || r.action.type !== 'assist');
{
  const is = (name, ok, extra) => { ok ? pass++ : (fail++, console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra))); };
  const ask = { smart: true, assist: false };
  const base3 = x => ({ ...base, ...ask, misses: x });
  const r0 = think('啲啲嘅喎噏', base3(0)), r1 = think('啲啲嘅喎噏', base3(1)), r2 = think('啲啲嘅喎噏', base3(2));
  is('two tries first', !r0.pending && !r1.pending);
  is('AI offered on the third miss, with the warning', r2.pending && r2.pending.kind === 'aiHelp' && /sensitive/.test(r2.en), r2.en);
  is('no offer when the family has not allowed AI', !think('啲啲嘅喎噏', { ...base, smart: false, misses: 2 }).pending);
  is('no offer while the AI is already helping', !think('啲啲嘅喎噏', { ...base, smart: true, assist: true, misses: 2 }).pending);
  const yes = think('要', { ...base, pending: r2.pending }), no = think('唔要', { ...base, pending: r2.pending });
  is('yes starts the AI help', yes.action && yes.action.type === 'assist', yes.en);
  is('no does not', !no.action && /no AI/.test(no.en), no.en);
}
for (const q of ['兩樣都唔', '兩樣都唔要', '都唔要', '兩個都唔要', '唔睇喇', '我都唔要']) t(q, /never mind/, null, { pending: { kind: 'where', q: '教我點綁鞋帶' } });
for (const q of ['搞掂喇', '得喇', '我明白喇', '明白喇多謝', '唔使幫手喇', '夠喇', 'got it', '收兵', '我識喇']) t(q, /extra AI help ends/, r => r.action && r.action.type === 'assistEnd', { assist: true });
t('收兵', /extra AI help ends/, null);
for (const q of ['搞掂喇', '得喇', '明白喇']) t(q, /./, r => !r.action || r.action.type !== 'assistEnd');
for (const q of ['再教我一次', '重新教我', '由頭教我', '教我點樣用都都', '新手指南', '指南', '導覽', '教我用都都', 'teach me how to use mie dou duc', 'teach me how to use doudou', 'teach me how to use miedouduc', '教我點用咩都得', '我想再睇教學', '再睇一次教學', '再教一次', '再學一次', 'show me the guide again', 'teach me again', '教我用呢個app', '教學', '教我點用']) t(q, /shows her how to use him again/, r => r.action && r.action.type === 'tour');
for (const q of ['教我煮飯', '教我用電話', '教我打字', '教我點去唐人街']) t(q, /./, r => !r.action || r.action.type !== 'tour');
// The iPhone writes his name as other words that sound the same
for (const q of ['豆豆教我點用', '教我點用豆豆', '兜兜教我點用', '教我點用乜都得', '教我點用咩多得', 'teach me how to use mie dou duck']) t(q, /shows her how to use him again/, r => r.action.type === 'tour');
for (const q of ['兜兜,今日天氣點', '嘟嘟幫我睇下天氣', '今日天氣,度度']) t(q, /Checking the weather/, r => r.action.type === 'weather');
for (const q of ['豆豆', '嘟嘟', '喂,度度', '杜杜']) t(q, /Hello/);
t('dou dou what time is it', /It is/); t('hello doudou what time is it', /It is/);
t('買豆豆', /Saved to Reminders: 買豆豆/); t('多多少錢', /多多少錢/);
// negative numbers and decimals, said out loud
t('負五加三', /-5 \+ 3 = -2/); t('負三乘負四', /= 12/); t('negative 5 plus 3', /= -2/); t('minus 5 plus 3', /= -2/); t('10減負3', /= 13/); t('負零點五加一', /= 0.5/); t('三點五加二', /= 5.5/);
const PHONE_HOWTO = { id: '00000000-0000-0000-0000-0000000000A1', title: '用都都', keywords: ['點用都都','點樣用都都','都都點用','都都點樣用','點用咩都得','咩都得點用','how to use doudou','use doudou','怎么用都都'], steps: ['按一下红色按钮，等他听，然后说出你想问的。','说完，再按一下红色按钮，或者说「唔该」。','想打字，按红色按钮旁边的键盘图案。','想看都都会做什么，按「看都都的本领」。','主页还有 Bus、天气、To-Do 三个按钮，按一下就看到。','听不懂的时候，说「搵救兵」，请 AI 帮忙。不要说个人或敏感的资料。','想再看一次新手指南，说「教我点用都都」。'] };
// Photo guides from 做法 (Guides.swift): saying the name or a trigger word opens the guide's own screen.
const WASHER = { howtos: [{ id: 'g1', title: '洗衣机', keywords: ['洗衣机', '洗衫'], steps: ['把衣服放进洗衣机', '按绿色的按钮'], guide: true }] };
for (const q of ['點用洗衣機', '洗衫', '我想洗衫', '洗衣機點用', '教我點用洗衣機']) t(q, /Opening the photo guide: 洗衣机/, r => r.action.type === 'guide' && r.action.id === 'g1' && r.pose === 'GooGooScrolls' && !r.pending, WASHER);
t('洗衣機壞咗點算', /./, r => !(r.action && r.action.type === 'guide'), WASHER);
for (const q of ['做法', '打開做法', '開做法', '咕咕做法', '咕咕教你', '睇下做法', 'how to']) t(q, /How To list/, r => r.action.type === 'guides' && r.pose === 'GooGooScrolls', WASHER);
t('番茄炒蛋做法', /./, r => !(r.action && r.action.type === 'guides'));
t('有咩教學', /I can teach you these/, r => r.buttons.some(b => b.label === '洗衣机'), WASHER);
for (const q of ['點用都都', '點樣用都都', '點用咩都得']) t(q, /Step 1 of 7/, r => r.pending && r.pending.kind === 'steps', { howtos: [PHONE_HOWTO] });
for (const q of ['打電話俾阿媽', '我部電話冇電', '電話壞咗', '都都幾多錢', '我想買部手機']) t(q, /./, r => !(r.pending && r.pending.kind === 'steps'), { howtos: [PHONE_HOWTO] });
t('你識教咩', /./, r => r.buttons && r.buttons.some(b => b.label === '用都都'), { howtos: [PHONE_HOWTO] });
for (const q of ['我好蠢', '蠢字點寫', '垃圾桶喺邊', '呆會見', '傻瓜相機', '今日天氣好差']) t(q, /./, r => !r.action || r.action.type !== 'assist');
for (const q of ['錯別字點寫', '我唔鍾意呢個', '播首歌', '唔使錯過巴士', '我係唔係錯過咗', 'what is wrong with the weather']) t(q, /./, r => !r.action || r.action.type !== 'assist');
for (const q of ['我唔知佢住邊', '聽朝七點叫我起身', '今日天氣點呀', '我唔想食藥', '唔係呀', '唔使喇']) t(q, /./, r => !r.action || r.action.type !== 'assist');
t(['去唐人街', '唔係呢個'], /listens more carefully/, r => r.action.type === 'assist');
t('教我點用', /shows her how to use him again/, r => r.action.type === 'tour'); t('再教我用一次', /again/, r => r.action.type === 'tour'); t('教學', /again/, r => r.action.type === 'tour');
t('我想去', /Where would you like to go/, r => r.buttons.some(b => b.text === '返屋企' && b.label === '🏠 回家') && r.buttons.some(b => b.text === '地鐵有冇事'));
t(['我想去', '返屋企'], /屋企/, r => r.pending && r.pending.kind === 'mode');
t(['我想去', '地鐵有冇事'], /Which subway line/, r => r.pending.kind === 'subway');
t('帶我去機場', /機場/);
t('由屋企搭車去機場點行', /機場 by transit/);
t('由法拉盛去唐人街點搭車', /唐人街 by transit/, r => decodeURIComponent(r.action.url).includes('origin=法拉盛'));
t(['返屋企', '搭車'], /屋企 by transit/, r => /100%20Main/.test(r.action.url));
t('返屋企', /Home address is not set/, null, { home: '' });
t('附近有咩超市', /nearby: supermarket/);
t('邊度有藥房', /nearby: pharmacy/);
t('搵附近嘅銀行', /nearby: bank/);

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
t('你識做咩', /Everything he can do/);
t('救命', /911/);
t('今日天氣好好', /^Checking the weather\.$/);
t('', /Heard nothing/);
t(['聽朝七點叫我起身', '而家幾點'], /It is Tuesday/, r => !r.action);   // changing her mind never sets the alarm
t(['點去唐人街', '算啦'], /never mind/);

// trickier sentences
t('七點十五叫我', /7:15 PM/);
t('聽朝七點零五分叫我起身', /7:05 AM/);
t('聽朝七點踏正叫我起身', /7:00 AM/);
t('聽朝九點三個字叫我', /9:15 AM/);
t('提我三點去接孫', /Saved to Reminders: 接孫 \(today 3:00 PM\)/);
t('記得聽日帶遮', /帶遮 \(tomorrow\)/);
t('唔該聽朝六點叫我起身', /tomorrow 6:00 AM/);
t('我想聽朝六點起身', /tomorrow 6:00 AM/);
t('聽晚七點提我打俾阿妹', /Saved to Reminders: 打俾阿妹 \(tomorrow 7:00 PM\)/);
t('星期二朝早九點提我倒垃圾', /Saved to Reminders: 倒垃圾 .*9:00 AM/);
t('逢星期二四六下晝五點提我淋花', /Saved to Reminders: 淋花 \(every Tuesday, Thursday, Saturday 5:00 PM\)/);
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
t('最近嘅廁所喺邊度', /nearby: public restroom/);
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
e('點去唐人街', /Chinatown: transit, walking or driving\? \| Transit \| Walk \| Drive \| Uber/);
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
m('怎麼去唐人街', /transit, walking or driving/);
m(['怎麼去唐人街', '開車'], /by car/);
m('坐地鐵去時代廣場', /時代廣場 by transit/);
m('走路去郵局', /郵局 on foot/);
m('去圖書館怎麼走', /圖書館: transit/);
m(['我要回家', '坐車'], /home by transit/);
m('我要回家', /Home address is not set/, null, { home: '' });
m('附近有什麼藥店', /nearby: pharmacy/);
m('最近的廁所在哪裡', /nearby: public restroom\./);
m('怎麼用吸塵器', /Step 1 of 1/, null, { howtos: [{ id: 'h1', title: '吸塵機', keywords: [], steps: ['按中間的按鈕'] }] });
m(['怎麼用吸塵器', '下一步', '再說一遍'], /Step 2 of 3/);
m('怎麼做蒸水蛋', /YouTube/);
m('現在幾點', /Tuesday, 11:30 AM/);
m('你會做什麼', /Everything he can do/);
m('今天天氣很好', /^Checking the weather\.$/);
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
  ['怎麼去唐人街呀', /transit, walking or driving/], ['附近有冇藥店', /nearby: pharmacy/], ['怎麼煲湯', /YouTube/], ['而家幾點了', /11:30 AM/]
].forEach(([words, want]) => ['cantonese', 'mandarin'].forEach(dialect => {
  const r = JSON.parse(thinkJSON(words, JSON.stringify({ ...base, dialect })));
  want.test(r.en) ? pass++ : (fail++, console.log('FAIL mixed', dialect, words, r.en));
}));
t(['聽朝七點叫我起身', '對'], /Done/); t(['聽朝七點叫我起身', '是'], /Done/); t(['聽朝七點叫我起身', '好的'], /Done/);
t(['聽朝七點叫我起身', '不對'], /nothing was changed/); t(['聽朝七點叫我起身', '不是，八點'], /tomorrow 8:00 AM/);

// gas stations and web searches
['最近嘅油站喺邊度', '附近有冇油站', '我要入油', '架車冇油喇', '最近的加油站在哪裡', '我要加油', '幫我找加油站'].forEach(s => t(s, /nearby: gas station/));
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
  ['幫我 note 低買 milk', /Reminders: 買牛奶/], ['點去 Port Authority Bus Terminal', /Port Authority Bus Terminal: transit/],
  ['搭 bus 去 Port Authority Bus Terminal', /Port Authority Bus Terminal by transit/], ['附近有冇 Walgreens', /nearby: Walgreens/],
  ['點去 Elmhurst Hospital', /Elmhurst Hospital: transit/], ['返 home', /transit, walking or driving/], ['timer 十分鐘', /11:40 AM/], ['我有咩 alarm', /2 alarm/]
].forEach(([s, want]) => t(s, want));
t(['聽朝七點叫我起身', 'OK'], /Done/); t(['聽朝七點叫我起身', 'yes'], /Done/); t(['聽朝七點叫我起身', 'no'], /nothing was changed/);
t(['點去唐人街', 'bus'], /by transit/); t(['點去唐人街', 'drive'], /by car/); t(['點樣用吸塵機', 'next'], /Step 2/);
t('點去唐人街', /transit, walking or driving/, r => r.buttons.length === 4 && r.buttons[0].label === '🚌 Bus / subway');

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
t('今日啲雲好靚', /Not understood/, r => r.lost === true);

// British English
function uk(s, want) { const r = JSON.parse(thinkJSON(s, JSON.stringify({ ...base, english: 'uk' }))), x = [r.en].concat(r.buttons.map(b => b.en)).join(' | '); want.test(x) ? pass++ : (fail++, console.log('FAIL uk', s, x)); }
uk('十二月二十號朝早九點提我覆診', /Sunday 20\/12 9:00 am/);
uk('點去唐人街', /public transport, walking or driving\? \| Public transport \| Walk \| Drive/);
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
t('我蕩失路呀', /Don't worry. To 屋企: transit, walking or driving/, r => r.buttons.length === 4);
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
// when she says google / search, it is a search, even if the words sound like directions
for (const [q, w] of [['google how to get to Flushing', 'how to get to Flushing'], ['google bus to Flushing', 'bus to Flushing'], ['google 法拉盛 bus', '法拉盛 bus'], ['search for directions to JFK', 'directions to JFK'], ['look up how to go to JFK', 'how to go to JFK'], ['google go to the doctor', 'go to the doctor']]) t(q, /Searching Google for/, google(w));
// the online helper turns her words into 上網搵 + the words; that is a search too, never directions
for (const [q, w] of [['上網搵 bus to Flushing', 'bus to Flushing'], ['上網搵點樣去法拉盛', '點樣去法拉盛'], ['上網搵 how to get a passport', 'how to get a passport'], ['上網搵搭車去唐人街', '搭車去唐人街']]) {
  t(q, /Searching Google for/, google(w));
  t(q, /Right\?|Searching Google for/, r => !r.pending || r.pending.kind === 'guess' && r.pending.text === q, { ai: true });
}
const aiGuide = require('fs').readFileSync(require('path').join(__dirname, '../server/worker.js'), 'utf8');
if (!/she wants a web search, even if the words sound like directions/.test(aiGuide)) { fail++; console.log('FAIL the AI guide must say google/search means a web search'); } else pass++;
// ...while plain directions still open the map
t('how do I get to Flushing', /transit, walking or driving/);
t('bus to Flushing', /Google Maps/);
// "search the internet for ..." and friends: the words after the keyword go to Google
for (const [q, w] of [['search the internet for chicken soup', 'chicken soup'], ['Search the internet for best pizza near me', 'best pizza near me'], ['search for chicken soup', 'chicken soup'], ['search online for flu symptoms', 'flu symptoms'], ['search the web for lunar new year', 'lunar new year'], ['search Google for tai chi', 'tai chi'], ['look up chicken soup', 'chicken soup'], ['google chicken soup', 'chicken soup'], ['上網搜雞湯', '雞湯'], ['上网搜鸡汤', '鸡汤'], ['搜一下雞湯', '雞湯'], ['搜一下 chicken soup', 'chicken soup'], ['幫我搜一下雞湯食譜', '雞湯食譜'], ['上網搜尋感冒藥', '感冒藥']]) t(q, /Searching Google/, google(w));
// but never when it's urgent, or someone is after her money
for (const q of ['心口好痛點算', '我跌倒咗起唔到身點算', '唞唔到氣', '食錯藥點算', '屋企着火', 'chest pain', '救命']) t(q, /911/, r => !r.action);
m('我胸口痛怎麼辦', /911/); m('我呼吸不到', /911/);
for (const q of ['有人打電話叫我過錢點算', '有人話我要買 gift card', '佢叫我俾密碼佢']) t(q, /scam/, r => !r.action);
t('提我過錢俾阿妹', /Reminders|Saved|Added|Write/i, r => r.action.type === 'addTask');
t('買火燭鐘', /./, r => !/911/.test(r.en));
t('今日好靚仔', /Not understood/, r => r.lost && r.buttons[0].text === '#listen' && r.buttons[1].text === '你識做咩');
t('你識教我咩', /I can teach you these/, r => r.buttons[0].text === '點樣吸塵機');
t(['有咩教學', '點樣吸塵機'], /Step 1 of 3/);
t('你識做咩', /Everything he can do/i);

// sums
for (const [q, want] of [['八十四加二十', /84 \+ 20 = 104$/], ['84 加 20 等於幾多', /= 104$/], ['一百二十減三十五點五', /120 - 35.5 = 84.5$/], ['三乘四加二', /= 14$/], ['二加三乘四', /= 14$/], ['一千二百除以四', /= 300$/], ['12.5 x 3', /= 37.5$/],
  ['84 蚊俾 20% 貼士', /Tip 16.8, total 100.8/], ['六十蚊加百分之十五貼士', /Tip 9, total 69/], ['一百二十蚊八折', /96. Saves 24/], ['200 蚊七五折', /: 150\./], ['96 蚊三個人分', /= 32 each/], ['200 的 15%', /= 30\./], ['一百二加三十', /120 \+ 30 = 150$/], ['一百零二加三', /102 \+ 3 = 105$/], ['兩萬三千加五百', /23000 \+ 500 = 23500$/], ['五除以零', /divide by zero/], ['幫我計下十五加六十七', /= 82$/], ['$1,250 + 300', /= 1550$/]]) t(q, want, r => !r.action);
m('八十四減二十是多少', /= 64$/); m('84塊錢給20%小費', /total 100.8/);
// sentences with numbers that aren't sums
t('聽朝八點叫我起身', /Set alarm/); t('記低買三個蘋果', /Reminders|Saved/); t('加多個鬧鐘聽朝九點', /tomorrow 9:00/); t('十分鐘後叫我', /ringing/i);


// weather
const wx = (day, place) => r => r.action.type === 'weather' && r.action.day === day && r.action.place === place;
for (const q of ['廣州天氣點樣', '查一下廣州的天氣', '廣州今日幾多度', '廣州會唔會落雨', '我想知廣州而家嘅天氣', '幫我睇下廣州天氣', '廣州凍唔凍', 'weather in Guangzhou', "what's the weather in guangzhou", 'Guangzhou 天氣']) t(q, /weather in Guangzhou/, wx(0, '廣州'));
m('廣州天氣怎麼樣', /Guangzhou/); m('看一下廣州明天的天氣', /Guangzhou/, wx(1, '廣州'));
t('聽日廣州天氣', /Guangzhou/, wx(1, '廣州')); t('聽日天氣', /^Checking the weather\.$/, wx(1, '')); t('使唔使帶遮', /weather/, wx(0, '')); t('天氣', /weather/, wx(0, ''));
t('三藩市天氣', /San Francisco/, r => r.action.lat > 37); t('多倫多幾多度', /Toronto/); t('成都天氣點樣', /weather in 成都/, r => r.action.place === '成都' && r.action.lat === null);
t('weather in Paris tomorrow', /Paris/, r => r.action.place === 'Paris' && r.action.day === 1);
t('聽朝八點提我帶遮', /Saved to Reminders: 帶遮 \(tomorrow 8:00 AM\)/); t('記低買把遮', /Reminders/);
const { weatherJSON } = require('../tests/load.js');
{
  const sky = o => { const r = JSON.parse(weatherJSON(JSON.stringify({ place: '', placeEn: '', day: 1, temp: 60, hi: 65, lo: 50, code: 3, rain: 0, unit: 'F', ...o }))); return r.pose + '|' + r.falling; };
  for (const [o, want] of [[{}, '|'], [{ code: 0 }, 'GoatSunny|'], [{ code: 63, rain: 90 }, 'GoatRain|rain'], [{ rain: 70 }, 'GoatRain|'], [{ code: 73, hi: 30 }, 'GoatCold|snow'], [{ code: 73, hi: 35 }, 'GoatSnow|snow'], [{ code: 0, hi: 28 }, 'GoatCold|'], [{ code: 0, hi: 95 }, 'GoatHot|'],
    [{ code: 0, hi: 89 }, 'GoatHot|'], [{ code: 0, hi: 88 }, 'GoatSunny|'], [{ code: 0, hi: 33 }, 'GoatSunny|'], [{ code: 63, rain: 90, day: 0, temp: 32 }, 'GoatRain|rain'], [{ code: 0, day: 0, temp: 32 }, 'GoatCold|'], [{ code: 63, rain: 90, hi: 95 }, 'GoatRain|rain'], [{ code: 0, day: 0, temp: 60, hi: 95 }, 'GoatSunny|'],
    [{ code: 0, day: 0, hours: [{ h: 21, code: 0, rain: 0, temp: 60 }] }, '|'], [{ code: 0, hi: 35, unit: 'C' }, 'GoatHot|']]) sky(o) === want ? pass++ : (fail++, console.log('FAIL sky', o, sky(o)));
}
const say = o => JSON.parse(weatherJSON(JSON.stringify({ place: '廣州', placeEn: 'Guangzhou, China', day: 0, temp: 63.6, hi: 71.2, lo: 58, code: 2, rain: 10, unit: 'F', ...o })));
const w = (o, want) => { const r = say(o), x = r.say + '|' + r.show + '|' + r.en; want.test(x) ? pass++ : (fail++, console.log('FAIL weather', x)); };
w({}, /廣州而家 64 度，多雲。最高 71 度，最低 58 度。\|廣州現在多雲。\|Now: partly cloudy\.$/);          // on screen only the gist: the card shows the numbers
w({ code: 63 }, /記得帶遮.*記得帶傘.*umbrella/); w({ unit: 'C', temp: 18, hi: 21, lo: 15, day: 1 }, /聽日，多雲。最高 21 度.*\|廣州明天多雲。\|Tomorrow: partly cloudy/); w({ place: '', code: 73, hi: 30 }, /^而家 64 度，落雪.*小心/);

w({ hi: 34 }, /好凍，著多件衫。\|.*很冷，多穿件衣服。\|.*Cold, dress warmly\.$/); w({ hi: 95 }, /好熱，飲多啲水。\|/); w({ hi: 38, code: 63 }, /好凍，著多件衫。記得帶遮。/);
w({ code: 53, rain: 90 }, /落毛毛雨。最高 71 度，最低 58 度。\|廣州現在毛毛雨。\|Now: drizzle\.$/); w({ code: 53, asked: true }, /帶把細遮就夠/); w({ asked: true }, /唔使帶遮.*不用帶傘.*No umbrella needed/); w({ code: 63, asked: true }, /記得帶遮/);
t('使唔使帶遮', /weather/, r => r.action.asked === true); t('今日天氣', /weather/, r => r.action.asked === false);
const hrs = (from, codes) => codes.map((c, i) => ({ h: (from + i) % 24, temp: 60 - i, code: c, rain: 0 }));
w({ hours: hrs(13, [2, 2, 61, 61]) }, /下晝三點左右會落雨，記得帶遮。\|.*下午三點左右會下雨，記得帶傘。.*Rain around 3 PM/); w({ hours: hrs(13, [2, 2, 3]), rain: 90 }, /最低 58 度。\|/); w({ code: 61, hours: hrs(13, [61, 2]) }, /度。記得帶遮/); w({ hours: hrs(0, [2, 2, 61]), mandarin: true }, /^廣州現在.*凌晨兩點左右會下雨/);
{ const r = say({ hours: hrs(22, [0, 0, 0, 61]) }).hours, x = r.map(h => [h.time, h.word, h.temp, h.icon, h.timeEn].join(' ')).join('|'); /^現在 多雲 64°F cloud.sun.fill Now\|晚上 11點 晴天 59°F moon.stars.fill 11 PM\|凌晨 12點 .*12 AM\|凌晨 1點 下雨/.test(x) ? pass++ : (fail++, console.log('FAIL hours', x)); }


// steps from the Health app
for (const q of ['我今日行咗幾多步', '我今天走了多少步', '睇下我嘅步數', 'how many steps today']) t(q, /Checking her steps/, r => r.action.type === 'steps' && r.action.day === 0);
t('我尋日行咗幾多步', /Checking her steps/, r => r.action.day === 1); t('呢個星期行咗幾多步', /Checking her steps/, r => r.action.day === -1);
for (const q of ['打開天氣app', '開 Weather app', 'open the weather app', '打開天氣', '睇下天氣 app']) t(q, /Opening the Weather app/, r => r.action.url === 'weather://');

t('打開 Transit', /Opening Transit/, r => r.action.url === 'transit://'); t('open transit', /Opening Transit/);

// taking things off the list
t('刪除買牛奶', /Delete: 買牛奶\. Is that right/, r => r.pending.action.type === 'deleteTask' && r.pending.action.id === 't1'); t(['刪除買牛奶', '啱'], /^Deleted/, r => r.action.id === 't1'); t('取消交電費', /Delete: 交電費/); m('刪掉買牛奶', /Delete: buy milk/); m('不要買牛奶了', /Delete: buy milk/); t('幫我喺清單刪除', /Which one should be deleted/); t(['刪除清單', '交電費'], /Delete: 交電費/); t('delete 買牛奶', /Delete: 買牛奶/);
t('取消鬧鐘', /You have 2: .*Which one/); t('取消七點嘅鬧鐘', /Cancel alarm/); t('記低取消雜誌', /Saved to Reminders: 取消雜誌/); t('記低買蘋果', /Saved/, r => r.pending.kind === 'taskWhen' && r.buttons.some(b => b.text === '設提醒時間') && r.buttons.some(b => b.text === '唔使提'));
JSON.parse(thinkJSON('睇清單', JSON.stringify(base))).list === true ? pass++ : (fail++, console.log('FAIL list flag')); JSON.parse(thinkJSON('我有咩鬧鐘', JSON.stringify(base))).list === true ? pass++ : (fail++, console.log('FAIL alarm list flag')); JSON.parse(thinkJSON('記低買蘋果', JSON.stringify(base))).list === false ? pass++ : (fail++, console.log('FAIL list flag 2'));

// buses with no place named
for (const q of ['巴士', 'bus', '巴士幾時到', '下一班巴士幾點到', '巴士仲有幾耐', '幾時有巴士', '巴士站喺邊度', '附近有冇巴士站', '睇下巴士', 'bus 幾時嚟', 'when is the next bus']) t(q, /bus stops nearby|nearby: .*(?:bus|巴士)/i);
m('下一班公車什麼時候來', /bus stops nearby/); m('公交車還有多久', /bus stops nearby/);
t('我想搭巴士', /Where do you want to go by bus/); t(['我想搭bus', '唐人街'], /唐人街 by transit/); t(['我想搭bus', '附近巴士站'], /bus stops nearby/);
t('Q58 幾時到', /Bus Time for Q58/); t('搭 Q58 去唐人街', /唐人街 by transit/); t('take the bus to Chinatown', /Chinatown by transit/); t('去唐人街的巴士', /to 唐人街 by transit/); t('聽朝八點提我搭巴士', /Saved to Reminders: 搭巴士 \(tomorrow 8:00 AM\)/);
t('take me home', /100 Main|屋企|home/i);

// her own stop, once the family has set it up
const mine = { busStop: true, busServer: true }, serverOnly = { busServer: true };
for (const [q, line, c] of [['附近巴士站', '', mine], ['附近有咩巴士', '', mine], ['附近嘅 Q58 幾時到', 'Q58', mine], ['巴士幾時到', '', serverOnly], ['Q58 幾時到', 'Q58', serverOnly], ['最近嘅巴士站喺邊', '', mine], ['nearby bus', '', mine]]) t(q, /buses near her/, r => r.action.near === true && r.action.line === line, c);
t('開地圖搵巴士站', /Google Maps: bus stops/, null, mine);
t('巴士幾時到', /Checking the bus/, r => r.action.type === 'bus' && r.action.line === '', mine); t('Q58 幾時到', /Checking the bus/, r => r.action.line === 'Q58', mine); t('搭bus去唐人街', /唐人街 by transit/, null, mine); t('我想搭巴士', /Where do you want/, null, mine);
const { busJSON } = require('../tests/load.js');
const { nearBusJSON } = require('../tests/load.js');
const around = [{ stop: '1', buses: [{ line: 'Q28', to: 'RUSH FLUSHING', min: 4 }, { line: 'Q76', to: 'JAMAICA', min: 9 }] }, { stop: '2', buses: [{ line: 'Q28', to: 'BAY TERRACE', min: 2 }] }];
for (const [o, want] of [[{}, /附近最快係 Q28，仲有 2 分鐘。仲有 Q76。\|附近最快的是 Q28，還有 2 min。還有 Q76。\|Soonest nearby: Q28 in 2/], [{ line: 'Q28', stops: around.map(s => ({ ...s, buses: s.buses.filter(b => b.line === 'Q28') })) }, /Q28：去 Bay Terrace 仲有 2 分鐘，去 Rush Flushing 仲有 4 分鐘。\|Q28：去 Bay Terrace 還有 2 min/], [{ stops: [], line: 'Q10' }, /暫時未有 Q10.*沒有 Q10 來/]]) {
  const r = JSON.parse(nearBusJSON(JSON.stringify({ stops: around, line: '', ...o }))), x = [r.say, r.show, r.en].join('|'); want.test(x) ? pass++ : (fail++, console.log('FAIL near', x));
}
const times = [{ line: 'Q58', to: 'FLUSHING MAIN ST', min: 5 }, { line: 'Q88', to: 'X', min: 9 }, { line: 'Q58', to: 'FLUSHING MAIN ST', min: 17 }];
for (const [o, want] of [[{}, /Q58 去 Flushing Main St，仲有 5 分鐘到。再下一班，17 分鐘。\|Q58 往 Flushing Main St，5 min 到。下一班 17 min。\|Q58 to Flushing Main St in 5 min/], [{ line: 'Q88' }, /Q88 去 X，仲有 9 分鐘到。\|/], [{ line: 'Q10' }, /未有 Q10 嚟.*沒有 Q10 來/], [{ buses: [] }, /No bus on the way/], [{ buses: [{ line: 'Q58', to: 'A', min: 0 }], mandarin: true }, /^Q58 去 A，快到了！\|/]]) {
  const r = JSON.parse(busJSON(JSON.stringify({ buses: times, line: '', ...o }))), x = [r.say, r.show, r.en].join('|'); want.test(x) ? pass++ : (fail++, console.log('FAIL bus', x));
}

for (const [to, want] of [['SELECT BUS FLUSHING MAIN ST STA via KISSENA', 'Flushing Main St'], ['LTD JAMAICA MERRICK BL', 'Jamaica Merrick Bl'], ['RUSH FLUSHING', 'Flushing']]) { const r = JSON.parse(busJSON(JSON.stringify({ buses: [{ line: 'Q58', to, min: 3 }], line: '' }))); r.show.includes('往 ' + want + '，') && r.buttons[0].text === '附近 Q58 巴士' ? pass++ : (fail++, console.log('FAIL heading', r.show)); }
// only the words to look up
const yt = want => r => decodeURIComponent(r.action.url.split('search_query=')[1]) === want;
for (const [q, want] of [['search for tomato egg recipe on YouTube', 'tomato egg recipe'], ['search YouTube for tomato egg recipe', 'tomato egg recipe'], ['can you find me a video of tai chi on youtube', 'tai chi'], ['喺YouTube搵番茄炒蛋食譜', '番茄炒蛋食譜'], ['幫我上YouTube搵下番茄炒蛋嘅食譜', '番茄炒蛋 食譜'], ['幫我在YouTube上搜一下番茄炒蛋怎麼做', '番茄炒蛋怎麼做'], ['在YouTube上找番茄炒蛋的視頻', '番茄炒蛋'], ['我想喺 YouTube 睇粵劇', '粵劇'], ['YouTube搜尋番茄炒蛋食譜', '番茄炒蛋食譜'], ['打開YouTube搵太極', '太極'], ['search for 番茄炒蛋 on YouTube', '番茄炒蛋']]) t(q, /YouTube for/, yt(want));
t('打開YouTube', /Opening YouTube\./); t('搜尋番茄炒蛋食譜', /Google for: 番茄炒蛋食譜\./); t('番茄炒蛋食譜', /Video or written recipe\? 番茄炒蛋/); t('search for tomato egg recipe', /Google for: tomato egg recipe\./);

// the medicine button
t('藥', /Medicine times: every day 8:00 PM/); t('藥', /What time every day/, null, none); t(['藥', '朝早八點'], /every day 8:00 AM \(食藥\)/, null, none); t(['藥', '加食藥提醒', '下晝三點'], /every day 3:00 PM \(食藥\)/);
t('食咗藥', /Which|Checked|empty/);

// calling the goat by name
t('都都,聽朝七點叫我起身', /tomorrow 7:00 AM \(起身\)/);
t('都都呀 搭車去唐人街', /唐人街 by transit/);
t('都都記低買牛奶', /Reminders: 買牛奶/);

// photos of labels and menus
const { photoJSON, plainChinese } = require('../tests/load.js');
const rows = (...a) => a.map((t, i) => Array.isArray(t) ? t.map((u, k) => ({ t: u, x: k ? 0.8 : 0.1, y: 0.05 + i * 0.05, w: 0.3, h: 0.03 })) : { t, x: 0.1, y: 0.05 + i * 0.05, w: 0.6, h: 0.03 }).flat();
function ph(name, lines, check) { const r = JSON.parse(photoJSON(JSON.stringify({ lines }))); let ok = false; try { ok = check(r); } catch (e) {} ok ? pass++ : (fail++, console.log('FAIL photo', name, JSON.stringify(r))); }
ph('label', rows('Nutrition Facts', 'Calories 150', 'INGREDIENTS: ENRICHED WHEAT FLOUR (WHEAT', 'FLOUR, NIACIN, REDUCED IRON), SUGAR, PALM OIL,', 'CONTAINS 2% OR LESS OF: SALT, MONOSODIUM GLU-', 'tamate, soy lecithin, natural flavor.', 'CONTAINS: WHEAT, SOY.', 'MAY CONTAIN MILK AND PEANUTS.', 'DISTRIBUTED BY ACME FOODS, NJ'),
  r => r.kind === 'label' && r.items.map(i => i.name).join('|') === 'Enriched Wheat Flour|Sugar|Palm Oil|Salt|MONOSODIUM GLUtamate|soy lecithin|natural flavor' && r.items[0].en === 'Enriched Wheat Flour (WHEAT FLOUR, NIACIN, REDUCED IRON)' && r.items[1].zh === '糖' && r.items[4].zh === '味精' && r.contains.join() === '小麦,大豆' && r.may.join() === '牛奶,花生');
ph('label without allergens', rows('Ingredients: Water, Tomatoes, Salt. Keep refrigerated.'), r => r.items.length === 3 && !r.contains.length && r.items[1].zh === '番茄');
ph('menu', rows('APPETIZERS', ['Clam Chowder', '$8.95'], ['Buffalo Wings ......', '12.50'], 'served with celery, carrots and blue cheese', 'ENTREES', ['Grilled Salmon', '$24'], ['Pot Roast', '18.00']),
  r => r.kind === 'menu' && r.items.map(i => i.en + i.price).join('|') === 'Appetizers|Clam Chowder$8.95|Buffalo Wings$12.50|Entrees|Grilled Salmon$24|Pot Roast$18.00' && r.items[0].head && r.items[0].zh === '前菜' && /celery/.test(r.items[2].note) && r.items[1].zh === '蚬肉浓汤' && !r.items[4].zh);
ph('menu, price on its own line', rows('Caesar Salad', '$9.00', 'Cheeseburger', '$11.00'), r => r.items.map(i => i.en + i.price).join('|') === 'Caesar Salad$9.00|Cheeseburger$11.00');
ph('menu, two columns', [{ t: 'Coffee', x: 0.05, y: 0.1, w: 0.2, h: 0.03 }, { t: '2.50', x: 0.3, y: 0.1, w: 0.1, h: 0.03 }, { t: 'Iced Tea', x: 0.55, y: 0.1, w: 0.2, h: 0.03 }, { t: '3.00', x: 0.85, y: 0.1, w: 0.1, h: 0.03 }], r => r.items.map(i => i.en + i.price).join('|') === 'Coffee$2.50|Iced Tea$3.00');
ph('sign', rows('PLEASE TAKE A NUMBER', 'Wait here until your', 'number is called.'), r => r.kind === 'text' && r.items.map(i => i.en).join('|') === 'PLEASE TAKE A NUMBER|Wait here until your number is called.');
// Medicine is only translated: every line, never read as a food label, however long
const DRUG = ['Drug Facts', 'Active ingredient (in each caplet)', 'Acetaminophen 500 mg', 'Purpose: Pain reliever', 'Warnings', 'Do not take more than 6 caplets in 24 hours', 'Directions', 'Take 2 caplets every 6 hours', 'Inactive ingredients: corn starch, povidone, talc'];
ph('drug box keeps every line', rows(...DRUG), r => r.kind === 'text' && r.items.map(i => i.en).join('|') === DRUG.join('|'));
ph('drug box is never "too much text"', rows(...DRUG, ...Array.from({ length: 40 }, (_, i) => 'Warning line number ' + i + '.')), r => r.kind === 'text' && !r.tooMuch && r.items.length === DRUG.length + 40);
ph('drug box without its heading', rows('Inactive ingredients: corn starch, povidone, talc', 'Questions? Call 1-800-555-0100'), r => r.kind === 'text' && r.items.length === 2);
ph('a food that says active is still a food', rows('Yogurt with active cultures', 'Ingredients: Milk, Sugar.'), r => r.kind === 'label');
// Goo Goo never says what the photo is
ph('a label with nothing to watch is silent', rows('Ingredients: Water, Tomatoes, Salt.'), r => r.kind === 'label' && !r.words.show && !r.words.say && !r.words.en);
ph('a nutrition label without calories', rows('Nutrition Facts', 'Sodium 100mg 4%', 'Protein 3g'), r => r.kind === 'label' && !r.words.show && !r.words.say && !r.words.en);
ph('nothing', [], r => r.items.length === 0);
// nutrition panel and ingredients in one photo (the snack box)
const SNACK = ['Nutrition Facts', '15 servings per container', 'Serving size 33g (1.16oz)', 'Calories 139', 'Total Fat 5.9g 8%', 'Saturated Fat 1.2g 6%', 'Trans Fat Og', 'Cholesterol 4mg 1%', 'Sodium 139mg 6%', 'Total Carbohydrate 17.8g 7%', 'Dietary Fiber 1.0g 4%', 'Total Sugars 10.2g', 'Includes 10.2g Added Sugars 20%', 'Protein 3g', 'Vitamin D 0mcg 0%', 'Calcium 10mg 1%', 'Iron 0.5mg 3%', 'Potassium 90mg 2%', 'INGREDIENTS: WHEAT FLOUR, CHICKEN MEAT FLOSS (SHREDDED CHICKEN,', 'GREEN BEAN, SUGAR, SALT, POTASSIUM SORBATE), WATER, SORBITOL,', 'CALCIUM PROPIONATE, POTASSIUM SORBATE.', 'CONTAINS: WHEAT, SOY.'];
const row = (r, k) => r.nutrition.find(x => x.key === k);
ph('nutrition and ingredients', rows(...SNACK), r => r.kind === 'label' && row(r, 'serving').value === '33 克' && row(r, 'calories').value === '139' && row(r, 'addedSugar').flag && row(r, 'addedSugar').value === '10.2 克' && row(r, 'addedSugar').spoken === '添加糖，10.2 克，占一天的 20%' && row(r, 'calories').spoken === '热量，139 卡路里，占一天的 7%' && row(r, 'sugar').value === '10.2 克' && row(r, 'transFat').value === '0 克' && !row(r, 'transFat').flag && !row(r, 'sodium').flag && !row(r, 'totalFat').flag && row(r, 'potassium').dv === 2 && r.lists === 1);
ph('summary', rows(...SNACK), r => r.words.show === '一份 33 克，139 卡路里。注意：添加糖很高，10.2 克。' && !/钾|防腐|小麦/.test(r.words.show + r.words.say));
ph('floss stays one row', rows(...SNACK), r => r.items.length === 6 && r.items[1].name === 'Chicken Meat Floss' && /SHREDDED CHICKEN/.test(r.items[1].en));
ph('explanations', rows(...SNACK), r => r.items.find(i => /sorbitol/i.test(i.name)).about && !r.items.find(i => /^water$/i.test(i.name)).about);
ph('nutrition only', rows('Nutrition Facts', 'Serving size 1 cup (240g)', 'Calories', '420', 'Sodium 900mg 39%', 'Calcium 300mg 25%'), r => r.kind === 'label' && !r.items.length && row(r, 'calories').flag && row(r, 'sodium').flag && row(r, 'calcium').good && /占一天的 21%/.test(r.words.show) && /钠很高/.test(r.words.show) && /含丰富钙/.test(r.words.show));
ph('a day of 2,000 calories is not the calories', rows('Nutrition Facts', 'Serving size 30g', '2,000 calories a day is used for general nutrition advice'), r => !(r.nutrition && row(r, 'calories')));
ph('watch-outs', rows('Ingredients: Sugar, High Fructose Corn Syrup, Red 40, Sodium Benzoate, Cetearyl Alcohol, C14-22 Alcohols, Alcohol Denat., Fragrance.'), r => r.items.filter(i => i.watch).map(i => i.name).join('|') === 'High Fructose Corn Syrup|Red 40|Alcohol Denat|Fragrance' && !/苯甲酸|absent|没有/.test(r.words.show));
const two = ['DIVE IN SERUM 50 ml | 1.69 fl.oz.', 'Inner moisture serum with hyaluronic acid.', 'Ingredients Water, Butylene Glycol, Glycerin, 1,2-', 'Hexanediol, Panthenol', 'Directions Apply to the face.', 'BALANCEFUL CREAM 20 ml | 0.67 fl.oz.', 'with 5 types of centella asiatica extract ingredients and panthenol.', 'Ingredients Water, Butylene Glycol, Cetearyl Alcohol', 'Directions Apply to the face.', 'Made in Korea'];
ph('two lists', rows(...two), r => r.lists === 2 && r.items.filter(i => i.head).length === 2 && r.items.some(i => i.name === '1,2-Hexanediol') && r.items.filter(i => i.name === 'Water').length === 2 && r.items[r.items.length - 1].name === 'Cetearyl Alcohol' && !r.items.some(i => i.watch));
ph('too much text', rows(...Array.from({ length: 36 }, (_, i) => 'This is line number ' + i + ' of a long letter.')), r => r.kind === 'text' && r.tooMuch);
ph('short sign is not too much', rows('PLEASE TAKE A NUMBER'), r => !r.tooMuch);
// found by review: numbers must stay with their own names, and allergy lines must not be lost
const panel = (...a) => rows('Nutrition Facts', ...a);
ph('the footnote is not the food', panel('Calories 90', 'Protein 2g', '*Percent Daily Values are based on a 2,000 calorie diet.', 'Total Fat Less than 65g 80g', 'Sodium Less than 2,400mg'), r => r.nutrition.every(x => !x.flag) && !row(r, 'sodium'));
ph('a front claim does not take protein', panel('0g Trans Fat  9g Protein', 'Calories 200', 'Trans Fat 1g'), r => row(r, 'transFat').value === '1 克');
ph('added sugars are not the total', panel('Calories 220', 'Includes 9g Added Sugars 18%'), r => !row(r, 'sugar') && row(r, 'addedSugar').flag);
ph('no added sugars is a claim', panel('NO ADDED SUGARS 100% JUICE', 'Calories 110', 'Sodium 5mg 0%'), r => !row(r, 'addedSugar'));
ph('serving does not borrow grams', panel('Serving size 1 bar', 'Total Fat 7g 9%', 'Calories 200'), r => row(r, 'serving').value === '1 bar');
ph('old label calories', panel('Calories 250  Calories from Fat 110', 'Total Fat 12g 18%'), r => row(r, 'calories').value === '250');
ph('allergy without a heading', panel('Calories 100', 'Protein 1g', 'CONTAINS: PEANUTS, MILK.'), r => r.contains.length === 2);
ph('allergens line', rows('Ingredients: Flour, Sugar.', 'ALLERGENS: MILK, SOY'), r => r.contains.length === 2);
for (const c of ['RED NO. 40', 'Yellow #5', 'Blue No. 1']) ph('colour ' + c, rows('Ingredients: Sugar, ' + c + '.'), r => r.items.length === 2 && !!r.items[1].watch);
ph('menu that mentions nutrition', rows('Nutrition facts available on request', ['Burger 800 calories', '$9.00'], ['Fries serving size large', '$4.00']), r => r.kind === 'menu');
ph('food ingredients in a sentence', rows('Ingredients: Corn, Salt.', 'CONTAINS BIOENGINEERED FOOD INGREDIENTS'), r => r.lists === 1);
ph('a sentence about ingredients is not a list', rows('Ingredients matter to us, so we care.'), r => r.kind === 'text');
ph('a missing bracket', rows('Ingredients: Flour (Wheat, Niacin, Sugar, Red 40, Milk.'), r => r.items.length >= 5 && r.items.some(i => i.watch));
// a bilingual tin with the panel and the ingredients side by side (mooncakes)
const at2 = (t, x, y, w = 0.3) => ({ t, x, y, w, h: 0.015 });
const CAKES = [at2('Nutrition Facts/營養資料', 0.12, 0.23), at2('INGREDIENTS', 0.48, 0.22), at2('4 servings per container/容器所含份量 4', 0.1, 0.27), at2('LOTUS SEED PASTE (SWORD BEANS, SUGAR,', 0.48, 0.27, 0.37), at2('Servings size/份量 1 piece/份 (175g/克)', 0.1, 0.29), at2('SALT), WHEAT FLOUR, EGG.', 0.48, 0.29, 0.37),
  at2('Calories/卡路里', 0.1, 0.35, 0.17), at2('660', 0.36, 0.35, 0.09), at2('CONTAINS : WHEAT, EGG, SOYBEAN (OIL).', 0.48, 0.38, 0.45), at2('Total Carbohydrate/總碳水化合物 84g/克', 0.1, 0.52), at2('31%', 0.41, 0.52, 0.03),
  at2('Dietary Fiber/食用纖維 <1g/克', 0.1, 0.55), at2('2%', 0.41, 0.55, 0.03), at2('Vitamin/維生素 D 10.5mcg/微克', 0.1, 0.65), at2('50%', 0.41, 0.65, 0.03)];
ph('side by side and bilingual', CAKES, r => row(r, 'serving').value === '175 克' && row(r, 'calories').value === '660' && row(r, 'carbs').dv === 31 && row(r, 'fiber').value.startsWith('不到 1 克') && row(r, 'vitaminD').good && r.items.map(i => i.name).join('|') === 'Lotus Seed Paste|Wheat Flour|Egg' && r.contains.join() === '小麦,鸡蛋,大豆');
// a wide panel in three columns (Trader Joe's bag): the footnote sits level with Calories
const at3 = (t, x, y, w, h = 0.027) => ({ t, x, y, w, h });
ph('wide panel', [at3('Serving size', 0.03, 0.27, 0.12), at3('1 cup (110g)', 0.03, 0.31, 0.12), at3('Calories', 0.03, 0.39, 0.11, 0.032), at3('170', 0.18, 0.39, 0.09, 0.062), at3('* The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a', 0.28, 0.405, 0.69, 0.021), at3('Saturated Fat 5g', 0.3, 0.17, 0.14), at3('25%', 0.58, 0.165, 0.04), at3('INGREDIENTS: Sweet Corn, Cream,', 0.03, 0.49, 0.9), at3('White Pepper.', 0.03, 0.56, 0.4), at3('SKU# 81757', 0.91, 0.68, 0.09), at3('Contains Milk, Wheat.', 0.03, 0.72, 0.3)],
  r => row(r, 'calories').value === '170' && row(r, 'satFat').flag && r.items.map(i => i.name).join('|') === 'Sweet Corn|Cream|White Pepper' && r.contains.length === 2);
// an aisle sign has two lists side by side: one side, then the other; opening hours stay as rows
const sign = (pairs) => pairs.reduce((a, [l, r], i) => a.concat([at3(l, 0.18 - i * 0.02, 0.4 + i * 0.1, 0.22, 0.05), at3(r, 0.63 + i * 0.02, 0.4 + i * 0.1, 0.16, 0.05)]), []);
ph('aisle sign', [at3('2', 0.46, 0.2, 0.06, 0.1), at3('高汤', 0.2, 0.45, 0.05, 0.04)].concat(sign([['Soup/Broth', 'Baking Needs'], ['Canned Tomatoes', 'Cake Mix'], ['Canned Vegetables', 'Flour']])), r => r.items.map(i => i.en).join('|') === 'Soup/Broth|高汤|Canned Tomatoes|Canned Vegetables|Baking Needs|Cake Mix|Flour');
ph('two columns, no aisle mark', sign([['Recycling', 'Blue bin'], ['Garbage', 'Black bin'], ['Food scraps', 'Green bin']]), r => r.items.length === 3);
ph('a notice in two parts', sign([['Water will be off', 'on Monday'], ['Please keep your', 'taps closed'], ['Call the office', 'if you need help']]), r => r.items[0].en.indexOf('Water will be off') === 0 && r.items[0].en.indexOf('on Monday') > 0);
ph('opening hours', sign([['Monday', '9 to 5'], ['Tuesday', '9 to 6'], ['Sunday', 'Closed']]), r => r.items.length === 3 && /Monday\s+9 to 5/.test(r.items[0].en));
// found by the second review
ph('list under the panel', [at3('Nutrition Facts', 0.05, 0.05, 0.3), at3('Calories', 0.05, 0.12, 0.2), at3('200', 0.7, 0.12, 0.08), at3('Total Fat 8g', 0.05, 0.2, 0.3), at3('10%', 0.7, 0.2, 0.08), at3('INGREDIENTS: Corn, Salt, Sugar.', 0.35, 0.5, 0.6)],
  r => row(r, 'calories').value === '200' && /10%/.test(row(r, 'totalFat').spoken));
ph('colour numbers', [at3('Ingredients: Talc, Carmine #75470, White Pepper SKU# 81757', 0.05, 0.2, 0.9)], r => r.items.map(i => i.name).join('|') === 'Talc|Carmine #75470|White Pepper');
ph('fraction and under 1%', [at3('Nutrition Facts', 0.05, 0.05, 0.3), at3('Serving size 1/2 cup', 0.05, 0.1, 0.4), at3('Sodium 5mg <1%', 0.05, 0.2, 0.4), at3('Iron 2mg 10% *The % Daily Value (DV) tells', 0.05, 0.3, 0.8)],
  r => row(r, 'serving').value === '1/2 cup' && !/不到/.test(row(r, 'sodium').value) && !!row(r, 'iron'));
ph('high cholesterol', [at3('Nutrition Facts', 0.05, 0.05, 0.3), at3('Calories 200', 0.05, 0.1, 0.3), at3('Cholesterol 60mg 20%', 0.05, 0.2, 0.5)], r => row(r, 'cholesterol').flag && /胆固醇很高/.test(r.words.show));
ph('a little cholesterol', [at3('Nutrition Facts', 0.05, 0.05, 0.3), at3('Calories 200', 0.05, 0.1, 0.3), at3('Cholesterol 55mg 18%', 0.05, 0.2, 0.5)], r => !row(r, 'cholesterol').flag);
// saying it in English
const T = { translate: true };
for (const [q, want] of [['幫我用英文講我要一杯凍水', '我要一杯凍水'], ['用英文同佢講我唔食辣', '我唔食辣'], ['洗手間喺邊度英文點講', '洗手間喺邊度'], ['翻譯做英文 我想退貨', '我想退貨'], ['幫我用英文問有冇大碼', '有冇大碼']]) t(q, /Translating/, r => r.action.type === 'say' && r.action.text === want, T);
t('幫我講英文', /How do you want to translate\?/, null, T); t('英文', /How do you want to translate\?/, null, T); t(['幫我講英文', '呢個幾多錢'], /Translating/, r => r.action.text === '呢個幾多錢', T); t(['幫我講英文', '聽日朝早七點有冇位'], /Translating/, r => r.action.text === '聽日朝早七點有冇位', T); t(['幫我講英文', '算啦'], /never mind/i, null, T);
for (const q of ['睇下呢個寫咩', '睇下餐牌', '呢個係咩嚟㗎', '睇唔明餐牌', '影張相翻譯', '幫我睇下呢包嘢嘅成分', '餐牌', '呢張嘢寫咗啲咩', '看一下這個是什麼', 'what does this say']) t(q, /Opening the camera/, r => r.action.type === 'camera', T);
t('睇下我張單', /to do/, null, T); t('睇下天氣', /weather/, null, T); t('聽朝七點叫我起身', /Set alarm|already/, null, T); t('今日係咩日子', /./, r => !(r.action && r.action.type === 'camera'), T); t('睇下巴士幾時到', /bus/i, null, T);
for (const [a, b] of [['洗手間喺邊度呀', '洗手間在哪裡'], ['呢個幾多錢', '這個多少錢'], ['我唔食豬肉', '我不吃豬肉'], ['有冇熱水', '有沒有熱水'], ['唔該俾我一杯凍水', '謝謝給我一杯冰水'], ['可唔可以講慢啲', '可不可以說慢些'], ['我唔識講英文', '我不會說英文'], ['請問洗手間在哪裡', '請問洗手間在哪裡']]) plainChinese(a) === b ? pass++ : (fail++, console.log('FAIL plain', a, plainChinese(a)));

// danger comes first, whatever else is going on
for (const q of ['我食咗藥心口痛', '我食咗藥唞唔到氣', '我跌親', '我頭暈', '聞到煤氣味', 'I fell', '救命']) t(q, /call 911/, r => r.buttons[0].text === '打九一一', { meds: true });
for (const first of ['幫我記低', '搵下點樣']) t([first, '我心口好痛'], /call 911/, null, { meds: true });
t('打九一一', /iPhone asks to confirm/, r => r.action.url === 'tel://911'); t('打 911', /iPhone asks/, r => r.action.url === 'tel://911');
t('記低聽日睇心臟病醫生', /Saved to Reminders/, r => r.action && r.action.type === 'addTask');
// medicine wording that must never open a new reminder
for (const q of ['取消食藥提醒', '我唔想再食維他命,刪咗佢', '停咗啲藥', 'cancel my medicine reminder']) t(q, /change or delete/, r => r.action.open === 'list', { meds: true });
t('每日唔好食阿士匹靈', /delete its reminder/, r => r.action.open === 'list', { meds: true });
for (const q of ['每八個鐘食一次抗生素', '隔日食一粒藥', 'take antibiotic pills every 8 hours']) t(q, /fixed times/i, r => r.action.open === 'list', { meds: true });
for (const q of ['最近嘅油站喺邊度', '最近的加油站在哪裡', '附近邊度有油站', '我想入油']) t(q, /gas station/, r => !/gas/.test(r.say + r.action.recent) && /gas%20station/.test(r.action.url));

// text size
for (const q of ['字大啲', '將啲字變大啲', '啲字太細', 'bigger text', '睇唔清楚字']) t(q, /bigger now/, r => r.action.by === 1, { textSize: 1 });
for (const q of ['字細啲', '啲字太大']) t(q, /smaller now/, r => r.action.by === -1, { textSize: 1 });
t('字大啲', /already the biggest/, r => !r.action, { textSize: 2 });
const VAC = { howtos: [{ id: 'h', title: '吸塵機', keywords: ['掃地機'], steps: ['撳掣', '行'] }] };
t('吸塵機唔郁', /try again in other words/, null, VAC); t('點用吸塵機', /Step 1/, null, VAC);
t('幫我加 Boston 入 Weather', /./, r => !(r.action && r.action.type === 'med'), { meds: true });

// recipe -> shopping list
for (const q of ['番茄炒蛋要咩材料', '番茄炒蛋需要什麼材料', '整番茄炒蛋要買啲咩']) t(q, /Tap what is already at home/, r => r.action.type === 'shopping' && r.action.items.includes('鸡蛋 4 只'));
t(['番茄炒蛋要咩材料', '加入清單'], /Saved to the list/, r => r.action.type === 'saveShopping'); t('佛跳牆要咩材料', /Google for/);
// trip follow-ups: things to do, food, best month
{ const run = turns => { let c = { ...base }, r; for (const q of turns) { r = think(q, c); c = { ...c, pending: r.pending }; if (r.topic !== undefined) c.topic = r.topic; } return decodeURIComponent(((r.action || (r.pending || {}).action || {}).url) || '') + '|' + r.en; };
  const trip = '三月去廣州嘅機票';
  for (const [turns, want] of [
    [[trip, '有咩好玩呢', '啱'], /search\?q=廣州 三月 好玩/], [[trip, '有咩旅行團', '廣州'], /廣州 三月 旅行團/], [[trip, '嗰邊有咩好玩'], /廣州 三月 好玩/], [[trip, 'things to do there'], /廣州 三月 好玩/],
    [[trip, '有咩好食', '廣州'], /search\?q=廣州 美食/], [[trip, '嗰邊邊度飲茶'], /search\?q=廣州 飲茶/], [[trip, '有咩好玩呢'], /Things to do in Guangzhou, right\?/],
    [['廣州咩時候去最好'], /廣州 幾月去最好/], [[trip, '幾月去最好'], /廣州 幾月去最好/], [['what is the best month to go to Guangzhou'], /廣州 幾月去最好/]]) {
    const got = run(turns); want.test(got) ? pass++ : (fail++, console.log('FAIL trip follow', turns, got)); } }

// bus follow-ups
const LB = { busStop: true, busServer: true, lastBus: { line: 'Q28', near: false } };
for (const q of ['之後嗰班', '之後嗰班呢', '下一班呢', '再下一班幾時到', '下一班幾點']) t(q, /one after/, r => r.action.after === true && r.action.line === 'Q28', LB);
for (const q of ['另一個站', '對面個站呢', '第二個站有冇車']) t(q, /other stops/i, r => r.action.near && r.action.other, LB);
const { busJSON: bj2, subwayJSON } = require('../tests/load.js');
const B3 = { buses: [{ line: 'Q28', to: 'FLUSHING', min: 4 }, { line: 'Q28', to: 'FLUSHING', min: 19 }], after: true, line: 'Q28' };
/Q28 去 Flushing，仲有 19 分鐘/.test(JSON.parse(bj2(JSON.stringify(B3))).say) ? pass++ : (fail++, console.log('FAIL bus after', bj2(JSON.stringify(B3))));
// subway
for (const q of ['7 號線有冇事', '七號線正唔正常', '7 train 有冇事', 'is the 7 train running ok']) t(q, /Checking the subway/, r => r.action.lines.join() === '7');
t('地鐵有冇事', /Which subway line/); t(['地鐵有冇事', '七'], /Checking the subway/, r => r.action.lines.join() === '7'); t('地鐵有冇延誤', /Checking the subway/, r => r.action.lines.join() === '7,E', { subwayLines: ['7', 'E'] });
t('搭地鐵去唐人街', /./, r => !(r.action && r.action.type === 'subway'), { subwayLines: ['7'] });
const NOW = 1797400000, al = (id, route, type, text, start, end) => ({ id, alert: { active_period: [{ start, end }], informed_entity: [{ agency_id: 'MTASBWY', route_id: route }], header_text: { translation: [{ text, language: 'en' }, { text: '<p>x</p>', language: 'en-html' }] }, 'transit_realtime.mercury_alert': { alert_type: type } } });
const FEED = JSON.stringify({ entity: [al('a', '7', 'Planned - Stops Skipped', 'Manhattan-bound [7] skips 74 St-Broadway', NOW - 100, NOW + 9999), al('b', '7', 'Information Outage', 'Clocks off', NOW - 1, NOW + 9), al('c', '7', 'Planned - Reroute', 'Later', NOW + 90000, NOW + 99999), al('d', 'E', 'Delays', '[E] trains are delayed', NOW - 1), al('e', '7', 'Planned - Part Suspended', 'Over', NOW - 999, NOW - 1)] });
const sj = (lines) => JSON.parse(subwayJSON(FEED, JSON.stringify({ lines, now: NOW * 1000 })));
const S7 = sj(['7']), SB = sj(['7', 'E']), SG = sj(['G']);
S7.alerts.length === 1 && /7 號線有啲站唔停/.test(S7.say) && S7.alerts[0].text === 'Manhattan-bound 7 skips 74 St-Broadway' ? pass++ : (fail++, console.log('FAIL subway 7', JSON.stringify(S7)));
SB.alerts[0].line === 'E' && SB.alerts.length === 2 && !SG.alerts.length && /冇改動通知/.test(SG.say) ? pass++ : (fail++, console.log('FAIL subway', JSON.stringify(SB), JSON.stringify(SG)));
// cities: there is no saved list; asking to add or drop one just gives that city's weather (the card opens Apple Weather)
for (const q of ['幫我加 Boston 入 Weather', '加 Boston 入天氣', 'add Boston to weather']) t(q, /Checking the weather in Boston/, r => r.action.type === 'weather', { meds: true });
t('將廣州加入天氣', /Checking the weather in Guangzhou/, r => r.action.lat === 23.13); t('刪咗廣州天氣', /Checking the weather in Guangzhou/); t('廣州天氣', /Checking the weather in Guangzhou/);

for (const q of ['nearest gas station', 'where is the nearest gas station?', 'gas station near me']) t(q, /nearby: gas station/, r => /gas%20station/.test(r.action.url));

// measures
for (const [q, want] of [['200克係幾多安士', /^200 g = 7.05 oz\.$/], ['二百克等於幾多oz', /^200 g = 7.05 oz/], ['200 grams to oz', /^200 g = 7.05 oz/], ['how many grams in 3 ounces', /^3 oz = 85 g|^3 oz = 85.05 g|^3 oz = 85/], ['一磅等於幾多克', /^1 lb = 454 g/], ['半磅係幾多克', /^0.5 lb = 227 g/],
  ['兩安士係幾多克', /^2 oz = 56.7 g/], ['四兩係幾多克', /^4 tael = 151 g/], ['一斤幾多磅', /^1 catty = 1.33 lb/], ['一杯係幾多毫升', /^1 cup = 237 ml/], ['三湯匙係幾多ml', /^3 tbsp = 44.4 ml/], ['一湯匙等於幾多茶匙', /^1 tbsp = 3 tsp/], ['250ml係幾多杯', /^250 ml = 1.06 cup/], ['一磅半係幾多克', /^1.5 lb = 680 g/],
  ['100克換oz', /^100 g = 3.53 oz/], ['500克係幾多', /^500 g = 17.6 oz = 1.1 lb/], ['華氏350度係攝氏幾多度', /^350°F = 177°C/], ['350 degrees f to c', /^350°F = 177°C/], ['攝氏180度等於華氏幾多', /^180°C = 356°F/], ['5呎係幾多公分', /^5 ft = 152 cm/], ['10公里係幾多英里', /^10 km = 6.21 mile/], ['8 oz to ml', /^8 fl oz = 237 ml/], ['一公斤係幾多磅', /^1 kg = 2.2 lb/], ['一杯係幾多克', /depend on the food/], ['convert 2 cups to ml', /^2 cup = 473 ml/], ['1/2 cup to tbsp', /^0.5 cup = 8 tbsp/]]) t(q, want);
for (const q of ['記低買兩磅蘋果', '買半磅牛肉', '蘋果兩蚊一磅幾多錢', '今日幾多度', '聽朝七點叫我起身', '十分鐘後叫我', '一百蚊俾三十五蚊', '八十四加二十', '搭 bus 去唐人街', '幾點有車', 'Q58 幾點到', '兩個鐘後提我', '今日攝氏幾多度']) t(q, /./, r => !/ = .*(?:oz|lb| g|ml|cup|cm|°)/.test(r.en), { meds: true });

// other conversions
for (const [q, want] of [['100平方呎係幾多平方米', /^100 sq ft = 9.29 sq m/], ['兩個鐘係幾多分鐘', /^2 hours = 120 minutes/], ['90分鐘係幾多個鐘', /^90 minutes = 1.5 hours/], ['女裝七號半鞋係幾多歐碼', /^Women's US 7.5 = about EU 38.5, 24.5 cm/], ['38碼鞋係美國幾多號', /^Women's US 7 = about EU 38/], ['男裝鞋42碼係美國幾多號', /^Men's US 9 /]]) t(q, want);
for (const [q, n, a, b] of [['一百美金係幾多人民幣', 100, 'USD', 'CNY'], ['500人民幣換美金', 500, 'CNY', 'USD'], ['100 USD to RMB', 100, 'USD', 'CNY'], ['一百蚊換人民幣有幾多', 100, 'USD', 'CNY'], ['一千港幣係幾多美金', 1000, 'HKD', 'USD'], ['美金對人民幣匯率', 1, 'USD', 'CNY'], ['3萬台幣係幾多美金', 30000, 'TWD', 'USD'], ['今日匯率美金換港幣', 1, 'USD', 'HKD']]) t(q, /today's rate/, r => r.action.amount === n && r.action.from === a && r.action.to === b);
for (const q of ['十分鐘後叫我', '兩個鐘後提我食藥', '一百二十蚊八折', '一百蚊俾三十五蚊', '三日後提我覆診', '附近邊度有鞋舖', '記低買鞋']) t(q, /./, r => !(r.action && r.action.type === 'money') && !/ = /.test(r.en.replace(/\d.* = \d+$/, '')) || /off|Change|discount/i.test(r.en), { meds: true });
// currencies: Singapore dollars are their own, "I want to change money" is not a to-do, a name alone gives the rate
// The currency table is up (ctx.rates): an amount alone is dollars for its box.
for (const [q, n] of [["let's see this as $50 US", 50], ['50 dollars', 50], ['fifty dollars', 50], ['$50', 50], ['50美金', 50], ['五十蚊美金', 50], ['五十蚊', 50], ['睇下五十美金', 50], ['換五十蚊', 50], ['convert 50 dollars', 50], ['what about 200 US dollars', 200], ['$1,500', 1500], ['一百二十蚊', 120], ['two hundred dollars', 200]]) t(q, /currency table/, r => r.action.type === 'amount' && r.action.amount === n, { rates: true });
for (const q of ['50', 'call 50', '50 minutes', '一百港幣', '八十四加二十', 'buy milk for 5 dollars', 'weather']) t(q, /./, r => !r.action || r.action.type !== 'amount', { rates: true });
t('50 dollars', /./, r => !r.action || r.action.type !== 'amount');
for (const [q, a, b] of [['一百美金換新加坡幣', 'USD', 'SGD'], ['100 USD to SGD', 'USD', 'SGD'], ['100 singapore dollars to usd', 'SGD', 'USD'], ['美金兌新幣', 'USD', 'SGD'], ['我要換美金', 'USD', 'CNY'], ['我要換港紙', 'USD', 'HKD'], ['新加坡幣', 'USD', 'SGD'], ['歐元匯率', 'USD', 'EUR'], ['欧元汇率', 'USD', 'EUR'], ['can I see the exchange rate for euros', 'USD', 'EUR'], ['What is the conversion for euros', 'USD', 'EUR'], ["what's the euro conversion", 'USD', 'EUR'], ['convert euros', 'USD', 'EUR'], ['how much is a euro', 'USD', 'EUR'], ['euro exchange', 'USD', 'EUR'], ['一百歐元換美金', 'EUR', 'USD'], ['歐元換美金', 'EUR', 'USD'], ['100 euros to dollars', 'EUR', 'USD'], ['一百歐元等於幾多', 'EUR', 'USD'], ['100 us dollars to hong kong dollars', 'USD', 'HKD']]) t(q, /./, r => r.action && r.action.type === 'money' && r.action.from === a && r.action.to === b);
const { moneyJSON } = require('../tests/load.js');
{ const m = JSON.parse(moneyJSON(JSON.stringify({ amount: 1, from: 'USD', to: 'EUR', rate: 0.8601, brief: true }))); m.say === '1 美金等於 0.86 歐元。' && m.show === '1 美元等於 0.86 歐元。' ? pass++ : (fail++, console.log('FAIL brief money', JSON.stringify(m))); }
{ const m = JSON.parse(moneyJSON(JSON.stringify({ amount: 100, from: 'USD', to: 'CNY', rate: 6.6928 }))); /^100 美金大約係 669.28 人民幣/.test(m.say) && /1 兌 6.69/.test(m.say) && /^100 美元大約是/.test(m.show) ? pass++ : (fail++, console.log('FAIL money', JSON.stringify(m))); }
{ const m = JSON.parse(moneyJSON(JSON.stringify({ amount: 100, from: 'USD', to: 'CNY', rate: 6.6928, month: 12, day: 22 }))); /呢個係 12月22號嘅匯率,?.*1 兌 6.69/.test(m.say) && !/今日/.test(m.say) && /Saved rate from 12\/22/.test(m.en) ? pass++ : (fail++, console.log('FAIL saved money', JSON.stringify(m))); }
// he can't do it: try again, never "ask your family"
t('唔知講乜呀哈哈', /another way/, r => /換個講法，再講一次/.test(r.say) && !/屋企人/.test(r.say)); t('唔知講乜呀哈哈', /Read out some examples/, null, { misses: 1 });

// near her: what he searches for, not only that he searches
for (const [q, want] of [["what's a good eat nearby", 'restaurants'], ['good eats near me', 'restaurants'], ['good food nearby', 'restaurants'], ["I'm hungry", 'restaurants'], ['where should I eat', 'restaurants'], ['best dinner near me', 'restaurants'], ['somewhere to eat nearby', 'restaurants'],
  ['附近有咩好食', 'restaurants'], ['附近邊度有嘢食', 'restaurants'], ['肚餓', 'restaurants'], ['附近食飯', 'restaurants'], ['附近有什麼好吃的', 'restaurants'], ['附近有咩 good food', 'restaurants'], ['附近飲茶', 'dim sum restaurant'], ['good ramen near me', 'ramen'], ['附近燒臘', '燒臘'], ['chinese food near me', 'chinese restaurant'], ['bubble tea nearby', 'bubble tea'],
  ['附近藥房', 'pharmacy'], ['nearest pharmacy', 'pharmacy'], ['where can I buy medicine nearby', 'pharmacy'], ['I need cash', 'atm'], ['附近撳錢', 'atm'], ['我想剪頭髮', 'hair salon'], ['附近泊車', 'parking'], ['park near me', 'park'], ['附近公園', 'park'], ['附近睇醫生', 'urgent care'], ['附近油站', 'gas station'], ['附近廁所', 'public restroom'], ['coffee near me', 'coffee shop'], ['附近有冇 supermarket', 'supermarket'], ['Costco near me', 'Costco']]) {
  const r = think(q, { ...base, translate: true, meds: true }), got = decodeURIComponent(((r.action || {}).url || '').split('query=')[1] || '').replace(/ near me$| 附近$/, '');
  got === want ? pass++ : (fail++, console.log('FAIL near', q, '->', got || r.en));
}
// translating: he stays a translator and never acts on what she says
for (const q of ['我迷路了', '我蕩失路', '我胸口痛', '有人叫我過錢', '五加三', '兩磅幾多斤', '聽日七點叫我起身', '打開天氣 app', '我想返屋企', '記低買牛奶', '附近有咩好食', '我食咗藥', '今日天氣點']) t(['幫我講英文', q], /Translating/, r => r.action.type === 'say' && r.action.text === q, { translate: true, meds: true });
t(['幫我講英文', '我胸口痛'], /Translating/, r => r.buttons[0].text === '打九一一', { translate: true }); t(['幫我講英文', '取消'], /never mind/, r => !r.action, { translate: true }); t(['幫我講英文', '打 911'], /Calling 911/, null, { translate: true });
for (const q of ['幫我講英文我迷路了', '我迷路了英文點講', '我迷路了,幫我翻譯', '翻譯我迷路了', '幫我話俾佢聽我迷路了']) t(q, /Translating/, r => r.action.text === '我迷路了', { translate: true });
t('我蕩失路', /Don't worry/, null, { translate: true });
for (const q of ['call an ambulance', 'my wife is not breathing', '我阿媽暈咗', 'there is smoke in the kitchen', 'I took too many pills', 'she is choking']) t(q, /call 911/, null, { meds: true, translate: true });
for (const q of ['個 email 叫我撳 link 入 password', 'pay a fine with gift cards', 'someone says my grandson is in jail and needs bail money']) t(q, /scam/, null, { meds: true, translate: true });
for (const q of ['我跌倒', '跌低咗', '我跌咗一跤', '我頭好暈', '我入唔到氣', '有賊', '我摔倒了', '我滑倒咗']) t(q, /911/, r => r.buttons[0].text === '打九一一', { meds: true, translate: true });
for (const q of ['火燭', '廚房着火', 'there is a fire', 'I smell gas', '聞到煤氣', 'smoke in the kitchen']) t(q, /Get outside/, r => !/坐低/.test(r.say), { meds: true, translate: true });
for (const q of ['股票跌咗', '價錢跌咗好多', '記低買煙火', 'gas station near me', '附近油站', '天氣好熱', '今日啲菜跌咗價', '跌打醫生', '提我交煤氣費', 'fire station near me']) t(q, /./, r => !/911/.test(r.en), { meds: true, translate: true });
{
  const N = require('./never.js'), C = { meds: true, translate: true, textSize: 0 };
  for (const q of N.sos) t(q, /911/, r => r.buttons[0].text === '打九一一', C);
  for (const q of N.notSos) t(q, /./, r => !/911/.test(r.en), C);
  for (const q of N.scam) t(q, /scam/, null, C);
  for (const q of N.notScam) t(q, /./, r => !/scam/.test(r.en), C);
  // his question about an alarm is never lost, however she says yes
  for (const yes of ['多謝', '唔該', '好,多謝', 'thank you', '係啦', '好呀多謝', '對呀對呀', '冇問題呀', '啱,多謝', 'nice', 'sure']) t(['聽朝七點半叫我起身', yes], /Done\. Rings tomorrow 7:30/, r => r.action.type === 'setAlarms', C);
  t(['聽朝七點半叫我起身', '拜拜'], /Not done yet|Set alarm/, r => r.pending && r.pending.kind === 'confirm', C);
  t(['聽朝七點叫我起身', '唔係七點係八點'], /Set alarm: tomorrow 8:00/, r => one(r).length === 1);
  for (const q of ['唔使叫我起身', '唔好叫我起身', '聽日七點不要叫我', "don't wake me tomorrow"]) t(q, /[Cc]ancel|no alarms|No alarm|Which one/, r => !(r.action && r.action.type === 'setAlarms'), C);
  t('唔好取消七點個鬧鐘', /nothing was changed/, r => !r.action, C);
  for (const q of ['我聽唔到', '聽唔明', '睇唔明', '聽電話', '睇唔到']) t(q, /./, r => !/youtube/i.test(JSON.stringify(r.action || {})), C);
  t('唔想活', /988/, r => r.buttons.length === 2 && !r.action, C); t('I want to die', /988/, r => !r.action, C); t('熱到想死', /./, r => !/988/.test(r.en), C); t('打九八八', /988/, r => r.action.url === 'tel://988', C);
  for (const q of ["I'm out of town next week", 'I am out of time', 'we are out of money']) t(q, /./, r => !(r.action && /^(?:buy|買)/.test(r.action.title || '')), C);
  t('set an alarm for 7:30 am every weekday', /weekdays 7:30 AM/, r => one(r)[0].weekdays.join() === '1,2,3,4,5', none); t('wake me at 8 on weekends', /weekends 8:00/, r => one(r)[0].weekdays.join() === '0,6', none);
  t('wake me up at 7 am monday to friday', /weekdays/, r => one(r)[0].weekdays.length === 5, none); t('set an alarm for 6 am on monday and wednesday', /Monday, Wednesday/, r => one(r)[0].weekdays.join() === '1,3', none);
  t('change my alarm to half past 8', /Change .* to .*8:30/, r => r.pending.action.replace.length === 1, solo);
  t('提我買一點糖', /Reminders/, r => r.action.type === 'addTask' && !r.action.hasTime, C); t('聽日一點開會提我', /1:00 PM|Morning or/, null, C); t('提我食一點嘢', /./, r => !/1:00/.test(r.en), C); t('一點叫我', /1:00/, null, C); t('血糖七點八', /./, r => !/7:40/.test(r.en), C);
  t('取消曬啲鬧鐘', /7:00 AM.*8:00 PM/, r => r.pending.action.ids.length === 2); t('用曬米', /Reminders/, r => /米/.test(r.action.title)); t('提我曬衫', /曬衫/);
  t('四分三杯係幾多 ml', /177/); t('三分之一杯係幾多ml', /79|78/); t('remind me in an hour and a half to eat', /1:00 PM/); t('timer 1 hour 30 minutes', /1:00 PM/);
  t('倒咗垃圾', /Checked off: /, null, { tasks: [{ id: 'a', title: '倒垃圾' }, { id: 'b', title: '買米' }] }); t('垃圾倒咗喇', /Checked off/, null, { tasks: [{ id: 'a', title: '倒垃圾' }, { id: 'b', title: '買米' }] }); t('淋咗花', /Checked off/, null, { tasks: [{ id: 'a', title: '淋花' }, { id: 'b', title: '買米' }] });
  t(['記低買雞蛋', '豆腐'], /Reminders: 買豆腐/, null, C); t(['記低買雞蛋', '仲有薑'], /買薑/, null, C); t('買雞蛋、豆腐同蔥', /Reminders/, r => r.action.title === '買雞蛋、豆腐、蔥', C);
  t(['記低買牛奶', '唔係,係麵包'], /Changed to/, r => r.action.title === '買麵包' && r.pending.kind === 'taskWhen', C);
  for (const q of ['唔係七點係八點', '改做八點', '唔係,八點']) t(['記低買牛奶', '聽朝七點', q], /8:00 AM/, r => r.action.type === 'scheduleTask', C);
  t('唔係呀,係八點', /Change .* to .*8:00 AM/, r => r.pending.action.replace[0] === 'A', { ...C, last: 'A' }); t('唔啱', /Cancel alarm/, null, { ...C, last: 'A' });
  for (const q of ['遲啲先', '唔知', '未決定']) t(['記低買牛奶', q], /no time set/i);
  t(['幫我講英文', '佢講咩呀'], /other person/, r => r.action.type === 'hear', C); t(['幫我講英文', '夠喇'], /never mind/, null, C); t(['幫我講英文', '救命'], /Translating/, r => r.buttons.length === 1, C);
  const t0 = Date.now(); think('幫我要'.repeat(25), { ...base, ...C }); Date.now() - t0 < 400 ? pass++ : (fail++, console.log('FAIL slow', Date.now() - t0));
  const lab = x => JSON.parse(require('../tests/load.js').photoJSON(JSON.stringify({ lines: x.split('|').map((l, i) => ({ t: l, x: 0.1, y: 0.05 * i, w: 0.8, h: 0.03 })) })));
  for (const [x, want] of [['INGREDIENTS: WATER, SUGAR.|THIS PRODUCT CONTAINS CAFFEINE.|CONTAINS: MILK, SOY.', /牛奶|奶/], ['INGREDIENTS: MILK (CONTAINS VITAMIN D).|CONTAINS: PEANUTS.', /花生/], ['INGREDIENTS: RICE, SALT.|CONTAINS NO NUTS OR MILK.', null]]) { const r = JSON.stringify(lab(x).contains || lab(x)); (want ? want.test(r) : !/花生|奶|堅果/.test(r)) ? pass++ : (fail++, console.log('FAIL label', x, r.slice(0, 300))); }
}
// the asking is never part of the translation
for (const q of ['可唔可以幫我翻譯我迷路了', '你可以幫我翻譯嗎 我迷路了', '幫我翻譯一下,我迷路了', '可以幫我翻譯成英文嗎?我迷路了', '麻煩你幫我譯做英文 我迷路了', '都都幫我翻譯我迷路了', '我想翻譯我迷路了', 'can you help me translate 我迷路了', 'please translate 我迷路了', 'Can you translate this for me: 我迷路了', '幫我 translate 我迷路了', '幫我用英文講我迷路了', '請幫我翻譯這句話 我迷路了', '幫我翻譯我迷路了做英文']) { t(q, /Translating/, r => r.action.text === '我迷路了', { translate: true }); t(['幫我講英文', q], /Translating/, r => r.action.text === '我迷路了', { translate: true }); }
for (const q of ['可唔可以幫我翻譯', '你可以幫我翻譯嗎', 'can you help me translate', '幫我翻譯一下']) t(q, /How do you want to translate\?/, r => r.pending.kind === 'say', { translate: true });
t('幫我翻譯我胸口痛', /Translating/, r => r.action.text === '我胸口痛', { translate: true }); t('translate this menu', /camera/i, null, { translate: true });
// Chinglish
t('milk 同 bread 加落 list', /Reminders/, r => r.action.title === '牛奶、麵包'); t('牛奶加落清單', /buy milk|牛奶/, r => r.action.title === '牛奶');
t('remind 我 Friday 交 rent', /Friday 12\/18/, r => r.action.type === 'addTask'); t('我個 chest 好痛', /call 911/); t('我 can not breathe', /call 911/); t('two pound 幾多斤', /1\.5 catty/); t('20% tips 45 蚊', /Tip 20% of 45 = 9\.00/);
t('去 Rite Aid', /Rite Aid/); t('搵 Today Show 嘅片', /Today Show/);
// the online helper's suggestion: he asks first, unless it only looks something up
t('記低買雞蛋', /He thinks she meant: 記低買雞蛋/, r => !r.action && r.pending.kind === 'guess' && r.buttons.length === 2, { ai: true });
for (const [s, want] of [['今日天氣', /weather/i], ['聽朝七點半叫我起身', /Set alarm: tomorrow 7:30/], ['巴士幾時到', /bus/i]]) t(s, want, null, { ai: true, meds: true, busStop: true, busServer: true });
for (const s of ['打九一一', '有人叫我匯款', 'xyz abc', '我胸口痛']) t(s, /./, r => r.lost && !r.action, { ai: true, meds: true, translate: true });
{ const a = think('記低買雞蛋', { ...base, ai: true }), go = x => think(x, { ...base, pending: a.pending }); /Saved to Reminders: 買雞蛋/.test(go('啱').en) && /another way/.test(go('唔啱').en) && /Saved/.test(go('好,多謝').en) && /weather/i.test(go('今日天氣').en) ? pass++ : (fail++, console.log('FAIL guess', go('啱').en, go('唔啱').en, go('今日天氣').en)); }
// Google Maps by name, where things are, and people in Contacts
{
  const P = { translate: true, meds: true, contacts: 'yes', people: [{ names: ['Amy Chan', 'Amy', '阿May'], address: '41-60 Main St, Flushing, NY 11355' }, { names: ['陳醫生', 'Dr. Chan', 'Flushing Family Clinic'], address: '136-20 38th Ave, Flushing, NY' }, { names: ['Jenny Lee', 'Jenny'], address: '1 A St' }, { names: ['Jenny Wong', 'Jenny'], address: '2 B St' }] };
  const url = r => decodeURIComponent((r.action || {}).url || ''), D = (r, d) => url(r).includes('/maps/dir') && url(r).includes('destination=' + d);
  for (const q of ['open google maps', 'google maps', '打開 Google Maps', '開 google map']) t(q, /Opening Google Maps\./, r => url(r) === 'https://www.google.com/maps', P);
  for (const q of ['google maps to Elmhurst hospital', 'use google maps to go to Elmhurst hospital', '用 Google Maps 去 Elmhurst hospital', '幫我用google map去Elmhurst hospital', 'map to Elmhurst hospital']) t([q, 'drive'], /by car/, r => D(r, 'Elmhurst hospital'), P);
  for (const q of ['show me Target on google maps', 'find Target on map', 'where is Target', 'address of Target', 'Target 喺邊', 'Target地址', '用google map搵Target', '喺地圖搵 Target']) t(q, /Finding on Google Maps: Target/, r => url(r).includes('/maps/search') && url(r).endsWith('query=Target'), P);
  for (const q of ["take me to Amy's house", '去阿May屋企', '帶我去 Amy 屋企', 'take me to Amy house', '帶我去 amy chan 度', 'directions to Amy', '去阿May家']) t([q, '揸車'], /by car/, r => D(r, '41-60 Main St, Flushing'), P);
  t(['去陳醫生度', '搭車'], /transit/, r => D(r, '136-20 38th Ave'), P); t(['去陈医生那里', '搭車'], /./, null, P); t(['directions to Dr. Chan', 'Uber'], /Uber/, r => url(r).includes('136-20 38th Ave'), P);
  // recipes: watch, read, keep
  t('蒸魚嘅食譜', /Video or written/, r => r.buttons.length === 3, P); t('recipe for steamed fish', /Video or written recipe\? steamed fish/, r => r.buttons.length === 2, P); t('我想學整蛋撻', /Video or written/, null, P); t('i want to cook fried rice', /Video or written/, null, P);
  t(['紅燒肉食譜', '睇片'], /Searching YouTube for: 紅燒肉 做法/, null, P); t(['紅燒肉食譜', '睇食譜'], /Searching Google for: 紅燒肉 食譜/, null, P); t(['番茄炒蛋食譜', '要買咩'], /Tap what is already/, null, P);
  for (const q of ['save this recipe', '儲低呢個食譜', '記低呢個食譜', '收藏這個菜譜', 'save recipe', '收藏']) t(q, /Saving the recipe she looked at last/, r => r.action.type === 'saveRecipe' && !r.action.dish, P);
  t('save the recipe for steamed fish', /Saving the recipe: steamed fish/, null, P); for (const q of ['我嘅食譜', 'my recipes', '睇返我啲食譜', 'open my saved recipes', '我收藏嘅食譜']) t(q, /Opening her saved recipes/, null, P);
  // how-tos written by the family in a shared list
  const H = { ...P, howtos: [{ id: '1', title: '給手機充電', keywords: ['charge phone', '充電', 'How to change the TV channel'], steps: ['甲', '乙'] }] };
  for (const q of ['點樣充電', 'how do I charge my phone', 'how to charge the phone', '教我充電', 'how to change tv channel']) t(q, /Step 1 of 2/, null, H);
  // names he isn't sure about, and places near her
  const G = (r, x) => decodeURIComponent(url(r)).includes(x);
  const btn = r => r.buttons.map(b => b.label).join('|'), F = { ...P, canFind: true, found: { Target: [{ names: ['Target'], address: '40-24 College Point Blvd, Flushing, NY', note: 'College Point Blvd · 0.6 mi' }, { names: ['Target'], address: '8801 Queens Blvd, Elmhurst, NY', note: 'Queens Blvd · 3.1 mi' }, { names: ['Dollar Store'], address: 'x' }], "Joe's Shanghai": [{ names: ["Joe's Shanghai"], address: '136-21 37th Ave, Flushing, NY', note: '37th Ave · 0.2 mi' }], 'Shake Shack': [{ names: ['Shake Shack'], address: '1 A St', note: 'A St · 1 mi' }], supermarket: [{ names: ['H Mart'], address: '2 B St', note: 'B St' }, { names: ['Jmart'], address: '3 C St', note: 'C St' }], 'Blue dog': [] } };
  t('帶我去Target', /Which one/, r => r.buttons.length === 3 && r.buttons[0].note === 'College Point Blvd · 0.6 mi' && r.buttons[2].label === '都唔係', F);
  t(['帶我去Target', '第二個', '揸車'], /by car/, r => G(r, '8801 Queens Blvd'), F); t(['take me to Target', '最近嗰個', 'drive'], /by car/, r => G(r, '40-24'), F); t(['帶我去Target', '都唔係'], /Finding on Google Maps: Target/, null, F);
  t(["take me to Joe's Shanghai", 'drive'], /by car/, r => G(r, '136-21 37th Ave'), F); t(['Shake Shack', '第一個', '搭車'], /transit/, r => G(r, '1 A St'), F);
  t(['帶我去超市', '第一個', '揸車'], /by car/, r => G(r, '2 B St'), F);
  t('帶我去Costco', /Looking for it nearby: Costco/, r => r.action.type === 'places' && r.action.words === 'Costco', F); t('Blue dog', /Not understood/, r => r.lost, F); t('帶我去法拉盛', /transit, walking or driving/, null, F);
  t(['帶我去Emmy屋企'], /Similar names/, r => /Amy/.test(btn(r)), P); t(['帶我去朋友屋企', '第一個'], /transit, walking or driving/, null, P); t(['go to my friend\'s house', 'Amy', 'drive'], /by car/, r => G(r, '41-60 Main St'), P);
  t(['我想出去', '第一個'], /./, null, P); t('Amy', /transit, walking or driving/, null, P); t('帶我去Emmy屋企', /Asking to see Contacts/, null, { ...P, people: [], contacts: 'ask' });
  const near = { ...F, found: { 'gas station': [{ names: ['Shell'], address: '1 Main St', note: 'Main St · 0.3 mi' }, { names: ['BP'], address: '2 Main St', note: 'x' }] } };
  t('最近嘅油站喺邊度', /Nearby, closest first/, r => btn(r) === 'Shell|BP|🗺️ 喺地圖睇', near); t(['最近嘅油站喺邊度', '第二個', '揸車'], /by car/, r => G(r, '2 Main St'), near); t(['最近嘅油站喺邊度', '喺地圖睇'], /Opening Google Maps/, r => G(r, 'gas station near me'), near);
  t('附近油站', /Looking for it nearby: gas station/, null, F); t('用google map搵油站', /Finding on Google Maps|Searching Google Maps/, null, F);
  // mom, however her card is written
  const mom = names => ({ ...P, people: [{ names, address: '12 Elm St, Brooklyn, NY' }, { names: ['Bob Lee'], address: '9 Z St' }] }), W = { ...F, askWhere: true };
  for (const names of [['Mama ❤️'], ["Mom's Cell"], ['MOM 📱'], ['媽媽手機'], ['妈妈'], ['妈妈手机'], ['Mama'], ['Mommy'], ['媽咪'], ['阿媽'], ['Mei Ling', 'Mom']]) for (const q of ['take me to my moms house', '帶我去阿媽屋企', 'directions to mom', "find my mom in contacts", "search my mom's contact card", "what is my mom's address"]) t(q, /12 Elm|transit, walking/, r => !/google\.com\/search/.test(url(r) || ''), mom(names));
  t("take me to my mom's house", /No address for mom/, r => r.buttons.some(b => /電話簿/.test(b.label)), mom(["Amy's Mom"]));
  t(["take me to my mom's house", '第一個'], /transit, walking/, r => r.action.type === 'keepPlace' && r.action.name === 'mom' && /12 Elm/.test(r.action.address), mom(['Mei Ling Chen'])); t(['帶我去朋友屋企', '第一個'], /transit, walking/, r => !r.action, mom(['Mei Ling Chen']));
  t(['帶我去阿媽屋企', '開電話簿'], /choose a person/, r => r.action.type === 'pickContact' && r.action.name === '阿媽', mom(['Mei Ling Chen']));
  const bare = { ...P, people: [], noAddress: [['Mom'], ['Joe']] }; t("take me to my mom's house", /the card has no address/, r => r.pending.kind === 'address', bare);
  t(["take me to my mom's house", '45 Oak Ave, Flushing'], /transit, walking/, r => r.action.type === 'keepPlace' && r.action.address === '45 Oak Ave, Flushing', bare); t(["take me to my mom's house", '45 Oak Ave, Flushing', '行路'], /on foot/, r => G(r, '45 Oak Ave') && /walking/.test(url(r)), bare); t(["take me to my mom's house", '算啦'], /never mind/, null, bare);
  t("what is my mom's address", /No address/, null, { ...P, people: [] }); t('open contacts', /choose a person/, null, P);
  for (const q of ['我嘅收藏', '睇返我嘅收藏', '我的收藏', 'my bookmarks', 'open my bookmarks', 'show me my saved videos', '打開收藏']) t(q, /Opening her saved/, r => r.action.type === 'recipes', P); t('收藏', /Saving/, null, P);
  // a reminder for a day: the day is kept, the asking isn't part of the title
  const dueOn = (r, d) => { const a = r.action; return !!a && a.type === 'addTask' && new Date(a.due).getDate() === d; }, R = { ...P };
  for (const q of ['星期六提醒我', '拜六提我', '設定星期六嘅提醒', 'set 個 reminder 禮拜六', '加個提醒星期六', '我想set一個星期六嘅提醒', 'set a reminder for saturday', 'remind me on Saturday', 'reminder for Saturday', '我要星期六嘅reminder', '幫我設定一個提醒這個星期六']) {
    t(q, /Remind her .*Saturday\. About what/i, r => r.pending.kind === 'task' && !r.action, R);
    t([q, '去飲茶'], /Saved to Reminders: 飲茶 \(Saturday/, r => new Date(r.action.due).getDay() === 6, R);
  }
  for (const [q, title] of [['我星期六要去飲茶', '飲茶'], ['星期六我約咗朋友食飯', '約咗朋友食飯'], ['拜六要去睇醫生', '睇醫生'], ['星期六去飲茶提我', '飲茶'], ['我想設定星期六去飲茶嘅提醒', '飲茶'], ['星期六叫我去剪頭髮', null], ['加個提醒拜六去買餸', '買餸'], ['提醒我星期六的約會', '約會'], ['set a reminder for Saturday to call mom', 'call mom'], ['星期六提醒我打電話俾阿媽', '打電話俾阿媽'], ['Saturday 提我交租', '交租']])
    t(q, /Saturday/, r => new Date(r.action.due).getDay() === 6 && (title === null || r.action.title === title), R);
  for (const q of ['幫我set個提醒星期六下晝三點去剪頭髮', 'reminder saturday 3pm haircut', 'set a reminder for saturday at 3pm to get a haircut']) t(q, /Saturday .*3:00 PM/, r => r.action.type === 'addTask' && r.action.hasTime && new Date(r.action.due).getHours() === 15, R);
  t(['set a reminder for saturday at 10 am', 'dim sum'], /Saturday .*10:00 AM/, null, R); t(['星期六提醒我', '下晝三點去剪頭髮'], /Saturday .*3:00 PM/, null, R); t(['星期六提醒我', '算啦'], /never mind/, null, R);
  for (const q of ['星期六天氣點呀', '星期六朝早八點叫我起身', '星期六去唐人街點搭車', '取消星期六嘅提醒', '星期六有冇落雨']) t(q, /./, r => !(r.pending && r.pending.when) && !(r.action && r.action.type === 'addTask'), R);
  // taking things off the list
  const at19 = String(new Date(2026, 11, 19, 9).getTime() / 1000), L = { ...P, tasks: [{ id: '1', title: '買牛奶' }, { id: '2', title: '睇醫生' }, { id: '3', title: '飲茶', due: at19 }] }, gone = id => r => r.pending && r.pending.action && r.pending.action.id === id;
  for (const q of ['刪除買牛奶', '刪咗買牛奶', '抹咗買牛奶', '劃走買牛奶', '拎走買牛奶', 'delete milk', 'remove milk from my list', 'cross out buy milk', '刪除第一個', '刪除牛奶嗰個提醒', '唔要買牛奶喇']) t(q, /Delete: /, gone('1'), L);
  for (const q of ['刪除飲茶嗰個提醒', '取消星期六嘅提醒', '刪除拜六嗰個', 'delete my saturday reminder', 'cancel saturday reminder', '刪除最後一個', 'delete the last one']) t(q, /Delete: /, gone('3'), L);
  for (const q of ['刪除提醒', '取消提醒', '刪咗佢', 'delete the reminder', '我想刪除一個提醒', '刪除星期日嘅提醒', '刪除洗車']) t(q, /Which one should be deleted/, r => r.buttons.length === 3, L);
  t(['刪除提醒', '買牛奶'], /Delete: /, gone('1'), L); t(['刪除提醒', '買牛奶', '啱'], /Deleted/, r => r.action.type === 'deleteTask', L);
  for (const q of ['全部刪除', '清空清單', 'delete everything', 'clear my list', '刪晒所有提醒']) t(q, /Delete all 3/, r => r.pending.action.ids.length === 3, L); t(['全部刪除', '唔要'], /./, r => !r.action, L);
  t('刪除鬧鐘', /./, r => !/to-dos|Which one should be deleted/.test(r.en), L); t('提我取消健身房會員', /Saved to Reminders/, null, L); t('點樣取消訂閱', /./, r => !/Delete:/.test(r.en), L);
  // asking what's on the list, in any words: he reads it out with the day and hour
  const at = (d, h) => String(new Date(2026, 11, d, h).getTime() / 1000), Q = { ...P, tasks: [{ id: '1', title: '睇醫生', due: at(16, 10), timed: '1' }, { id: '2', title: '飲茶', due: at(19, 9) }, { id: '3', title: '買牛奶' }] };
  for (const q of ['有冇嘢要提我', '有冇咩要提我', '有咩要提醒我', '有沒有什麼要提醒我的', '我有咩提醒', '我要記住啲咩', '我係咪唔記得咗嘢', '讀我嘅清單', '讀清單俾我聽', '仲有咩未做', 'is there anything you should remind me', 'do I have any reminders', 'what are my reminders', 'what should I remember', 'did I forget anything', 'read my to do list out loud']) t(q, /^3 to do/, r => r.list === true && /睇醫生/.test(r.say) && /十點/.test(r.say) && /星期六,飲茶|星期六，飲茶/.test(r.say), Q);
  t('星期六有咩做', /^1 to do: 飲茶/, null, Q); t('what do I have on Saturday', /^1 to do: 飲茶/, null, Q); t('星期日有冇嘢做', /Nothing to do then/, null, Q); t('我星期六得唔得閒', /^1 to do/, null, Q);
  for (const q of ['提我買餸', '提我問醫生有咩要食', '記低買咩餸', '今日有咩餸買', '附近有咩好食', '你可以做咩', '有咩新聞', '今日星期幾', 'what is the weather today', 'what do you do', 'is there anything good to eat nearby']) t(q, /./, r => !/ to do/.test(r.en), Q);
  // "how do you say ...": the answer, without the word translate, and only once
  for (const [q, want] of [['how to say 廁所 in english', '廁所'], ['how do I say 我頭痛 in English', '我頭痛'], ["what's 醬油 in english", '醬油'], ['廁所英文點講', '廁所'], ['廁所英文', '廁所'], ['英文點講廁所', '廁所'], ['點樣用英文講我頭痛', '我頭痛'], ['我想退貨點講', '我想退貨'], ['點講我想退貨呀', '我想退貨'], ['醬油叫做咩英文', '醬油'], ['教我用英文講我想退貨', '我想退貨'], ['tell him 我唔舒服', '我唔舒服'], ['receipt 係咩意思', 'receipt'], ['refund 點解', 'refund'], ['what does receipt mean in chinese', 'receipt'], ['how to say thank you in chinese', 'thank you'], ['how do you say bathroom in English', 'bathroom']]) t(q, /Translating/, r => r.action.text === want && r.action.once === true, P);
  for (const q of ['我想學英文', '睇英文新聞', '點解', '你點講', '醫生點講', 'how to make steamed fish in english', 'what does this mean', '呢個字英文點講', 'tell me a joke', 'youtube 係咩']) t(q, /./, r => !(r.action && r.action.type === 'say'), P);
  t(['幫我翻譯', '我頭痛'], /Translating/, r => !r.action.once, P);
  // the lunar calendar, checked against the Hong Kong Observatory's dates
  { const B = require('../tests/load.js'), M = (y, m, d) => { const o = B.moonOf(y, m, d); return [o.m, o.d, o.leap ? 1 : 0].join(); };
    for (const [y, m, d, want] of [[2025, 1, 29, '1,1,0'], [2025, 7, 25, '6,1,1'], [2026, 2, 17, '1,1,0'], [2026, 12, 16, '11,8,0'], [2027, 2, 6, '1,1,0'], [2027, 2, 5, '12,29,0'], [2027, 9, 15, '8,15,0'], [2027, 10, 8, '9,9,0'], [2028, 1, 26, '1,1,0'], [2029, 2, 13, '1,1,0'], [2030, 2, 3, '1,1,0'], [2033, 1, 1, '12,1,0'], [2033, 12, 22, '11,1,1']]) if (M(y, m, d) !== want) { console.log('LUNAR', y, m, d, M(y, m, d), want); process.exitCode = 1; } }
  for (const q of ['今日農曆幾多', '今日舊曆初幾', "what's the lunar date today", '今日農曆幾號']) t(q, /Today is day 7 of lunar month 11\. Winter Solstice is in 7 days/, r => !r.action, P);
  for (const q of ['開農曆', '睇通勝', 'open the lunar calendar', '打開農曆月曆']) t(q, /Today is day 7/, r => r.action.type === 'moon' && r.action.month === 12, P);
  t('農曆新年幾時', /2\/6\/2027, in 53 days/, null, P); t('when is chinese new year', /2\/6\/2027/, null, P); t('中秋節幾時', /9\/15\/2027/, null, P); t('冬至係邊日', /12\/22/, null, P); t('下個初一係幾時', /1\/8\/2027/, null, P); t('今日係咪初一', /^No/, null, P); t('出年係咩年', /Goat/, null, P);
  t('下個初一提我拜神', /1\/8/, r => r.action.title === '拜神', P); t('冬至提我買湯圓', /12\/22/, r => r.action.title === '買湯圓', P); t('記低十五個雞蛋', /十五個雞蛋/, r => !r.action.due, P); t('七點十五叫我', /7:15 PM/, null, P);
  // good and bad days. December 12 and 16, 2026 checked against a printed almanac's 成日 and 建日; the officer repeats on the first day of a solar month
  { const L = (y, m, d) => require('../tests/load.js').luckOf(y, m, d).name; for (const [y, m, d, want] of [[2026, 12, 12, '成'], [2026, 12, 16, '建'], [2027, 2, 3, '建'], [2027, 2, 4, '建'], [2027, 2, 5, '除']]) if (L(y, m, d) !== want) { console.log('LUCK', y, m, d, L(y, m, d)); process.exitCode = 1; } }
  for (const q of ['今日宜咩', '今日通勝宜忌', '今日係咪好日子', '黃道吉日']) t(q, /^Today: good for/, r => r.action.type === 'moon' && r.action.want === '', P);
  for (const q of ['邊日搬屋好', '幾時搬屋好', '揀個好日子搬屋', '搬家哪天好', 'good day for moving']) t(q, /^Good days for moving/, r => r.action.want === 'move', P);
  t('下個月邊日結婚好', /1\/1,.*1\/2/, r => r.action.month === 1 && r.action.want === 'wed', P); t('週末搬屋邊日好', /^Good days for moving: (?:(?:Saturday|Sunday) [\d\/]+(?:, )?)+\.$/, null, P); t('聽日啱唔啱搬屋', /tomorrow|12\/16/i, r => r.action.day === 16, P);
  t('做手術揀個好日子', /No lucky day needed/, r => !r.action, P); t('今日適合著咩衫', /./, r => !r.action || r.action.type !== 'moon', P); t('聽日提我搬屋', /Saved to Reminders/, null, P); t('搬屋要幾多錢', /./, r => r.action.type !== 'moon', P);
  // one day off, never the whole alarm
  { const D = { ...P, alarms: [{ id: 'a1', label: '起身', hour: 7, minute: 0, weekdays: [0, 1, 2, 3, 4, 5, 6] }, { id: 'a2', label: '', hour: 9, minute: 30, weekdays: [1, 2, 3, 4, 5] }] };
    for (const q of ['聽日唔使叫我起身', '聽日唔好叫醒我', '明天不用叫我起床', "don't wake me up tomorrow"]) t(q, /Skip only tomorrow 7:00 AM/, r => r.pending.action.type === 'skipAlarms' && r.pending.action.ids[0] === 'a1', D);
    t(['聽日唔使叫我起身', '啱'], /off tomorrow only/, r => r.action.type === 'skipAlarms', D); t(['聽日唔使叫我起身', '以後都唔使'], /Cancel alarm: every day/, null, D); t(['聽日唔使叫我起身', '唔啱'], /nothing was changed/, r => !r.action, D);
    t('唔使叫我起身', /Cancel alarm: every day/, null, D); t(['聽日唔使響鬧鐘', '九點半'], /Skip only tomorrow 9:30/, null, D); t('星期日唔使響鬧鐘', /Skip only Sunday/, null, D); t('我有咩鬧鐘', /not tomorrow/, null, { ...D, alarms: [{ ...D.alarms[0], skips: [new Date(2026, 11, 16).getTime()] }] }); }
  // timers
  for (const [q, sec] of [['計時二十分鐘', 1200], ['計時六十秒', 60], ['60秒計時', 60], ['倒數三十秒', 30], ['計時一個鐘三十分鐘', 5400], ['計時1小時30分', 5400], ['計時個半鐘', 5400], ['計時兩分半鐘', 150], ['計時一分三十秒', 90], ['set a timer for 60 seconds', 60], ['set a timer for 1 hour 30 min', 5400], ['timer for an hour and a half', 5400], ['half hour timer', 1800], ['20 min timer', 1200], ['計時三個字', 900], ['幫我較個 timer 20分鐘', 1200], ['計時半個鐘', 1800], ['計時兩個鐘十五分鐘', 8100]]) t(q, /^OK, ringing in/, r => r.action.alarms[0].timer === sec, P);
  t('計時五分鐘煲蛋', /煲蛋/, r => r.action.alarms[0].label === '煲蛋' && r.action.alarms[0].timer === 300, P); t('計時', /How long/, null, P); t(['計時', '二十分鐘'], /20 minutes/, null, P); t('停計時', /No timer is running/, null, P);
  { const D = { ...P, alarms: [{ id: 'z', label: '', at: new Date(2026, 11, 15, 11, 30).getTime() + 400000, timer: 600 }] }; t('仲有幾耐', /6 minutes 40 seconds left/, null, D); t('停計時', /Timer stopped/, r => r.action.ids[0] === 'z', D); t('Q58 仲有幾耐', /buses|Bus/i, null, D); }
  { const B0 = new Date(2026, 11, 15, 11, 30).getTime(), run = { id: 'z', label: '', at: B0 + 400000, timer: 600 }, held = { ...run, paused: true };
    for (const q of ['暫停計時', 'pause the timer', '計時停一停']) t(q, /Timer paused/, r => r.action.type === 'pauseTimers' && r.action.ids[0] === 'z', { ...P, alarms: [run] });
    for (const q of ['繼續計時', 'resume the timer']) t(q, /running again/, r => r.action.type === 'resumeTimers', { ...P, alarms: [held] });
    t('取消計時', /Timer stopped/, null, { ...P, alarms: [held] }); t('計時', /How long/, r => r.action.type === 'timerPicker', P); t('計時1小時5分鐘30秒', /./, r => r.action.alarms[0].timer === 3930, P); t('計時45秒', /./, r => r.action.alarms[0].timer === 45, P); }
  // medicine he can't know about
  t('我食咗藥未', /cannot tell whether she took it/, null, { ...P, meds: true, doses: [] }); t('我食咗藥未', /On her list, not ticked: 食血壓藥/, null, { ...P, meds: true, doses: [], tasks: [{ id: 'm', title: '食血壓藥', due: String(new Date(2026, 11, 15, 20).getTime() / 1000), timed: '1' }] }); t('提我食血壓藥', /8:00 AM\. Press Save/, r => r.action.open === 'edit', { ...P, meds: true });
  // say it again, not feeling well, when is it
  for (const q of ['再講一次', '再講多次', '你頭先講咩', '再說一遍', 'say that again', '咩話']) t(q, /last answer again/, r => r.action.type === 'repeat', P);
  { const D = { ...P, done: [{ kind: 'wrote', title: '买牛奶' }, { kind: 'opened', title: '去 唐人街' }, { kind: 'alarm', title: '每天 早上 7:00' }, { kind: 'saved', title: '蒸水蛋' }] };
    for (const q of ['我頭先做咗咩', '你頭先幫我做咗啲咩', '我剛才做了什麼', '你幫我做咗咩', '最近做咗咩呀', 'what did you do for me', 'what did i just do']) t(q, /last things he did: 买牛奶; 去 唐人街; 每天 早上 7:00\.$/, r => r.action.type === 'abilities' && /記低咗买牛奶/.test(r.say), D);
    t('我頭先做咗咩', /Nothing done yet/, r => r.action.type === 'abilities', P); t('你頭先講咩', /last answer again/, null, D); t('我今日食咗藥未', /./, r => !r.action || r.action.type !== 'abilities', D); t('今日要做咩', /./, r => !r.action || r.action.type !== 'abilities', D); }
  for (const q of ['較鬧鐘', 'set an alarm', '聽朝叫我起身', '每日叫我起身']) t(q, /What time should it ring/, r => r.action.type === 'alarmPicker' && r.pending.kind === 'alarmTime', P); t(['較鬧鐘', '聽朝七點'], /Set alarm/, null, P);
  { const W = [{ min: 55, legs: [{ walk: 6, meters: 450, lat: 40.75, lon: -73.8 }, { kind: 'subway', line: '7', color: 'b933ad', to: '34 St-Hudson Yards', from: 'Flushing-Main St', at: 'Grand Central-42 St', stops: 10, leave: new Date(2026, 11, 16, 20, 5).getTime() }, { walk: 1 }, { kind: 'subway', line: '6', to: 'Brooklyn Bridge-City Hall', from: 'Grand Central-42 St', at: 'Canal St', stops: 6, leave: 0 }, { walk: 4 }] }, { min: 62, legs: [{ kind: 'subway', line: '7', to: 'x', from: 'a', at: '74 St-Broadway', stops: 7 }, { kind: 'subway', line: 'E', to: 'y', from: 'b', at: 'Canal St', stops: 9 }, { kind: 'subway', line: 'R', to: 'z', from: 'c', at: 'd', stops: 1 }] }];
    const go = o => JSON.parse(require('./load.js').tripJSON(JSON.stringify(Object.assign({ ways: W, title: '去 唐人街 (bus / subway)' }, o)))), A = go({}), B = go({ choice: 1 }), ok = (w, x) => { if (x) pass++; else { fail++; console.log('TRIP', w, JSON.stringify(A)); } };
    ok('order', A.steps.length === 4 && /^去唐人街，大約 55 分鐘，要轉 1 次車。第一步：行 6 分鐘，去 Flushing-Main St 站。$/.test(A.say)); ok('change', /^轉 6 號車/.test(A.steps[2].say) && /^換 6 號線/.test(A.steps[2].show)); ok('time', A.steps[1].time === '晚上 8:05'); ok('express', /快車唔停/.test(B.steps[0].say) && !/快車/.test(A.steps[1].say)); ok('none', !go({ ways: [] }).say); ok('home', /^回家/.test(go({ title: '返屋企 (bus / subway)' }).show));
    for (const s of A.steps.concat(B.steps)) ok('cantonese on screen', !/嘅|喺|唔|落車|嗰|個站/.test(s.show));
    const T = { ...P, trip: { steps: A.steps.map(s => s.say), shows: A.steps.map(s => s.show) }, pending: { kind: 'steps', id: 'trip', i: 1 } };
    t('下一步', /Step 3 of 4/, r => /Canal St/.test(r.say) && r.pending.i === 2, T); t('上咗車', /Step 3 of 4/, null, T); t('喺邊個站落車', /Step 2 of 4/, null, T); t('上一步', /Step 1 of 4/, null, T); t('再講', /Step 2 of 4/, null, T); t('今日天氣', /weather/, r => r.pending.id === 'trip', T); t('到咗', /She is there/, r => !r.pending, { ...T, pending: { kind: 'steps', id: 'trip', i: 3 } }); t('我蕩失路', /./, r => !/Step/.test(r.en), T); }
  { const J = q => JSON.parse(require('./load.js').thinkJSON(q, JSON.stringify({ now: new Date(2026, 11, 17, 10).getTime(), ...P }))), ok = (w, x) => { if (x) pass++; else { fail++; console.log('GOO', w, J('開農曆')); } };
    ok('open', /^今日係農曆/.test(J('開農曆').say) && /宜/.test(J('開農曆').show) && !/咕咕/.test(J('開農曆').say)); ok('asked', /^等我問下咕咕。佢話，/.test(J('聽日啱唔啱搬屋').say) && !/咕咕/.test(J('聽日啱唔啱搬屋').show)); ok('written', !/嘅|係|喺|返|仲|屋/.test(J('開農曆').show)); }
  { const H = { now: new Date(2026, 11, 17, 10).getTime(), ...P, howtos: [{ id: 'v', title: '吸塵機', keywords: ['vacuum'], steps: ['插電', '按紅色掣'] }] }, J = (q, o) => JSON.parse(require('./load.js').thinkJSON(q, JSON.stringify({ ...H, ...o }))), ok = (w, r, x) => { if (x) pass++; else { fail++; console.log('SCROLLS', w, r); } };
    let a = J('點用吸塵機'); ok('first', a, a.pose === 'GooGooScrolls' && /^等我問下咕咕。佢話，第一步/.test(a.say) && /^第一步/.test(a.show)); a = J('下一步', { pending: a.pending }); ok('next', a, a.pose === 'GooGooScrolls' && /^第二步/.test(a.say)); a = J('搞掂', { pending: a.pending }); ok('done', a, a.pose === 'GooGooScrolls' && !a.pending);
    a = J('有咩教學'); ok('list', a, a.pose === 'GooGooScrolls' && /^咕咕識教你/.test(a.say) && /^我會教你這些/.test(a.show) && a.buttons.length === 1); a = J('有咩教學', { howtos: [] }); ok('empty', a, a.pose === 'GoatLost'); a = J('點用洗衣機'); ok('youtube', a, a.pose !== 'GooGooScrolls'); }
  for (const q of ['15%小費幾多', '百分之十五小費']) t(q, /Asks how much the bill is/, null, P); t('84蚊俾20%貼士', /Tip 16\.8, total 100\.8/, null, P);
  t('匯率', /./, r => r.action && r.action.type === 'rates', P); t('換錢', /./, r => r.action && r.action.type === 'rates', P);
  t('計數換錢', /sum or money/, r => r.action.type === 'calculator', P); t('外地幾點', /which place/, r => r.pending.kind === 'fill', P); t('廣州', /Guangzhou/, null, { ...P, pending: { kind: 'fill', before: '', after: '而家幾點' } }); t('煮咩餸好', /which dish/, null, P); t('番茄炒蛋', /./, r => r.action && /youtube|recipe/i.test(JSON.stringify(r.action)), { ...P, pending: { kind: 'fill', before: '', after: '點整' } });
  { const L = require('./load.js'), now = new Date(2026, 11, 17, 20).getTime(), J = (q, p) => JSON.parse(L.thinkJSON(q, JSON.stringify({ now, pending: p || null }))), ok = (w, r, x) => { if (x) pass++; else { fail++; console.log('FLY', w, JSON.stringify(r)); } };
    const P0 = { kind: 'flight', text: '機票' }, act = q => J(q).action, more = q => J(q, P0).action;
    let a = J('搵機票'); ok('asks where', a, a.action.type === 'flightPicker' && !a.action.to && a.pending.kind === 'flight' && /哪里/.test(a.show));
    ok('city', more('廣州'), more('廣州').to === '廣州' && more('廣州').more);
    ok('month only', act('三月去廣州嘅機票'), act('三月去廣州嘅機票').ym === '2027-03' && !act('三月去廣州嘅機票').depart);
    const full = act('幫我搵三月十號去香港三十一號返嘅機票，兩個人，最平，一千二蚊以內'); ok('all at once', full, full.to === '香港' && full.depart === '2027-03-10' && full.back === '2027-03-31' && full.people === 2 && full.price === 1200 && full.sort === 'cheap');
    ok('one way', act('三月十號去上海單程機票'), act('三月十號去上海單程機票').oneWay === true);
    ok('return day', more('三十一號返'), more('三十一號返').back && !more('三十一號返').depart);
    ok('partner', more('我同老公'), more('我同老公').people === 2 && !more('我同老公').to);
    ok('no limit', more('唔限'), more('唔限').price === 0 && !more('唔限').to);
    ok('other city', more('去台山'), more('去台山').to === '台山'); ok('yes', J('啱', P0), more('啱').type === 'flightGo');
    ok('else', J('今日天氣', P0), J('今日天氣', P0).action.type === 'weather');
    const S = f => JSON.parse(L.flightStateJSON(JSON.stringify({ now, ...f })));
    ok('steps', S({}), S({}).step === 'to' && S({ to: '廣州' }).step === 'depart' && S({ to: '廣州', ym: '2027-03' }).step === 'sort' && S({ anywhere: true }).step === 'anywhere' && S({ to: '廣州', depart: '2027-03-10' }).step === 'back' && S({ to: '廣州', depart: '2027-03-10', oneWay: true }).step === 'sort');
    // The same bytes as the link Google itself made with these choices (checked in a browser, 2026-12-21).
    const done = S({ to: '廣州', depart: '2027-03-10', back: '2027-03-31', people: 1, price: 0, sort: 'best' });
    ok('link', done, done.url === 'https://www.google.com/travel/flights/search?tfs=CBwQAhouEgoyMDI3LTAzLTEwKAFqBwgBEgNKRktqBwgBEgNMR0FyDAgCEggvbS8wMzkzZxouEgoyMDI3LTAzLTMxKAFqDAgCEggvbS8wMzkzZ3IHCAESA0pGS3IHCAESA0xHQUABSAFwAZgBAQ&hl=zh-CN&gl=us&curr=USD');
    ok('recommended, never "best"', done, /推荐/.test(done.show) && !/最好/.test(done.show) && S({ to: '廣州', depart: '2027-03-10', back: '2027-03-31', people: 1, price: 0 }).show === '想要推荐的，还是最便宜的？');
    const cheap = S({ to: '廣州', depart: '2027-03-10', back: '2027-03-31', people: 1, price: 1500, sort: 'cheap' });
    ok('price and cheapest', cheap, /WD?3At|3Atw/.test(cheap.url) && /&tfu=EgoIABAAGAAgAigB&/.test(cheap.url));
    const odd = S({ to: '京都', depart: '2027-03-10', oneWay: true, people: 1, price: 0, sort: 'best' }); ok('unknown city', odd, odd.known === false && /travel\/flights\/deals\?q=/.test(odd.url));
    const twoWeeks = S({ to: '廣州', depart: '2027-03-10', back: '2027-03-24', people: 1, price: 0, sort: 'best' });
    const month = S({ to: '廣州', ym: '2027-03', people: 1, sort: 'best' }); ok('month searches two weeks from the 10th', month, month.url === twoWeeks.url && month.when === '三月（例子：10日去，24日回）' && month.show === '三月去廣州。啱唔啱？');
    ok('month crosses', S({ to: '廣州', ym: '2027-02' }), S({ to: '廣州', ym: '2027-02' }).when === '二月（例子：10日去，24日回）');
    ok('month nearly over', S({ to: '廣州', ym: '2026-12' }), S({ to: '廣州', ym: '2026-12' }).when === '十二月（例子：20日去，1月3日回）');
    { const base = { to: '廣州', ym: '2027-03', sort: 'best' }, after = S({ ...base, searched: true }), seen = S({ ...base, searched: true, seen: ['hotel'] });
      ok('after google', after, after.step === 'after' && after.show === '广州的早茶很出名。要不要看看酒店？' && after.summary === '廣州 · 三月（例子：10日去，24日回）' && after.next.map(n => n.key).join() === 'hotel,fun,food' && after.next[0].main && after.url === S(base).url);
      ok('next suggestion moves on', seen, seen.next[0].seen && !seen.next[0].main && seen.next[1].main && /看看有什么好玩/.test(seen.show));
      ok('next searches use her dates', after, /hotels%20in%20Guangzhou%202027-03-10%20to%202027-03-24/.test(after.next[0].url) && decodeURIComponent(after.next[1].url).includes('廣州 三月 好玩'));
      ok('food is a Google search, not the map', after, after.next[2].url.startsWith('https://www.google.com/search?q=') && decodeURIComponent(after.next[2].url).endsWith('廣州 美食'));
      const picked = S({ to: '京都', ym: '2027-03', searched: true }); ok('a town we have no line for', picked, picked.show === '要不要看看酒店？' && /travel\/flights\/deals\?q=/.test(picked.url));
      const back = S({ anywhere: true, ym: '2027-02', price: 700, searched: true }); ok('back from the map', back, back.step === 'after' && back.show === '哪个地方喜欢？' && back.summary === '二月 · 每人 $700 以内' && back.next.length === 0 && /travel\/explore/.test(back.url));
      ok('best month link', S({ to: '廣州' }), decodeURIComponent(S({ to: '廣州' }).best).endsWith('廣州 幾月去最好') && S({ to: '廣州', ym: '2027-03' }).best === ''); }
    for (const q of ['二月大概五百蚊有咩地方去', 'show me something around $500 for feb']) ok(q, J(q), J(q).action.anywhere === true && J(q).action.ym === '2027-02' && J(q).action.price === 500 && !J(q).action.to);
    for (const [q, r] of [['我想去日本', 'japan'], ['去東南亞玩', 'seasia'], ['去日本嘅機票', 'japan'], ['三月去意大利有咩地方去', 'italy'], ['我想去台灣', 'taiwan']]) ok('a country or area ' + q, J(q), J(q).action.region === r && J(q).action.anywhere && !J(q).action.to);
    ok('a country over the card', more('日本'), more('日本').region === 'japan' && !more('日本').to);
    for (const q of ['邊度機票平', '有咩好deal機票去邊', 'any good flight deals']) ok('anywhere cheap ' + q, J(q), J(q).action && J(q).action.anywhere && !J(q).action.region);
    for (const q of ['去中國城', '附近日本超市', '我想去日本餐廳食飯']) ok('not a trip ' + q, J(q), J(q).action?.type !== 'flightPicker');
    for (const [q, to] of [['幫我查京都機票', '京都'], ['我想去度假，幫我查下去京都嘅機票', '京都'], ['我想飛去冰島', '冰島'], ['機票去布宜諾斯艾利斯', '布宜諾斯艾利斯'], ['聖地牙哥機票', '聖地牙哥'], ['I want to go on vacation, can you help me look up flights to Iceland', 'Iceland']]) ok('any place she names ' + q, J(q), J(q).action?.type === 'flightPicker' && J(q).action.to === to);
    for (const q of ['查下平機票', '幫我搵下週嘅機票', '查下機票幾錢', '我想飛返去探朋友', '我想搵機票']) ok('no place made up from ' + q, J(q), !J(q).action?.to);
    ok('a town with no airport searches Guangzhou', S({ to: '台山', depart: '2027-03-10', back: '2027-03-24', people: 1, price: 0, sort: 'best' }), S({ to: '台山', depart: '2027-03-10', back: '2027-03-24', people: 1, price: 0, sort: 'best' }).known === true && /travel\/flights\/search\?tfs=/.test(S({ to: '台山', depart: '2027-03-10', back: '2027-03-24', people: 1, price: 0, sort: 'best' }).url));
    for (const [q, to, ym] of [['幫我訂三月冰島機票', '冰島', '2027-03'], ['冰島三月機票', '冰島', '2027-03'], ['機票去冰島三月', '冰島', '2027-03'], ['三月去冰島最平機票', '冰島', '2027-03'], ['我想去墨西哥坎昆嘅機票', '坎昆'], ['日本京都機票', '京都'], ['台灣高雄機票', '高雄'], ['中國大理嘅機票', '大理'], ['flights to Kyoto in Japan', 'Kyoto'], ['Can you help me look up flights for Kyoto', 'Kyoto'], ['I want to fly to the Philippines', 'Philippines'], ['I am going to fly to the Dominican Republic', 'Dominican Republic'], ['flights to St. Louis', 'St Louis'], ['我想去Iceland嘅機票', 'Iceland'], ['我想坐飛機去大理', '大理']]) ok('the place in ' + q, J(q), J(q).action?.to === to && (!ym || J(q).action.ym === ym));
    for (const q of ['幫我搵特價機票', '有冇平嘅機票', '來回機票幾錢', '直航機票', '學生機票', '下星期嘅機票', '訂酒店同機票']) ok('no place in ' + q, J(q), J(q).action?.type === 'flightPicker' && !J(q).action.to);
    for (const q of ['我想去食泰國菜', '我想去食韓國燒烤', 'go to Korea town', '我想打電話去中國', '匯錢去中國', '寄藥去中國', '我想去中國領事館', '我阿女去咗日本', '我孫仔去咗英國讀書']) ok('not a flight ask: ' + q, J(q), J(q).action?.type !== 'flightPicker');
    for (const q of ['去超市', '去睇醫生', '去屋企', '去返工', '去冰島要唔要簽證']) ok('over the card, no place from ' + q, more(q), !more(q)?.to);
    for (const q of ['国泰机票', '两张机票', '搵张平机票']) ok('still no place in ' + q, J(q), J(q).action?.type === 'flightPicker' && !J(q).action.to);
    for (const [q, to] of [['去日本东京', '東京'], ['去日本京都', '京都'], ['我想去泰国曼谷', '曼谷'], ['張家界機票', '張家界']]) ok('country then city ' + q, J(q), J(q).action?.to === to && !J(q).action.region);
    for (const q of ['对', '可以', '没问题']) ok('yes over the card ' + q, more(q), more(q)?.type === 'flightGo' && !more(q).tickets);
    ok('tickets by name', more('帮我找机票'), more('帮我找机票').tickets === true);
    ok('a city is still a city', J('我想飛去東京'), J('我想飛去東京').action.to === '東京');
    ok('far away starts higher', S({ anywhere: true, ym: '2027-03', region: 'japan' }).summary === '' && /1500/.test(S({ anywhere: true, ym: '2027-03', region: 'japan' }).show), S({ anywhere: true, ym: '2027-03', region: 'japan' }));
    for (const q of ['啱，帮我找机票', '帮我搵机票']) ok('the button words ' + q, J(q, P0), J(q, P0).action.type === 'flightGo');
    for (const q of ['去欧洲', '飛去亞洲']) ok('a region said over the card ' + q, more(q), more(q).region && !more(q).to);
    for (const q of ['好', '要呀', '睇下']) ok('yes to the card ' + q, J(q, P0), J(q, P0).action.type === 'flightGo');
    ok('not a trip', J('附近有冇地方食嘢'), J('附近有冇地方食嘢').action?.type !== 'flightPicker');
    // Opened in a browser on 2026-12-21: the map showed JFK LGA, the dates and 不超过 US$500.
    const map = S({ anywhere: true, ym: '2027-02', price: 500 }); ok('map link', map, /travel\/explore\?tfs=CBwQAx/.test(map.url)); console.log('MAPURL', map.url);
    { const tfs = u => Buffer.from(u.match(/tfs=([^&]+)/)[1], 'base64url').toString('hex');
      ok('map takes the whole month', map, tfs(map.url).includes('82010408011003') && !tfs(map.url).includes(Buffer.from('2027-02').toString('hex')));
      const view = u => { const b = Buffer.from(u.match(/tfu=([^&]+)/)[1], 'base64url'); return [7, 16, 27, 36].map(i => Math.round(b.readDoubleLE(i))).join(); };
      const asia = S({ anywhere: true, ym: '2027-02', price: 500, region: 'asia' }), said = J('三月去亞洲一千蚊有咩地方去').action;
      ok('map opens on the world', map, view(map.url) === '72,175,-50,-170');
      ok('map opens on Asia when she says so', asia, view(asia.url) === '55,150,-10,60' && said.region === 'asia' && said.anywhere && !said.to);
      ok('Europe is a region, not a city', J('我想飛去歐洲'), J('我想飛去歐洲').action.region === 'europe' && !J('我想飛去歐洲').action.to);
      const far = S({ anywhere: true, ym: '2027-10', price: 500 }); ok('a month too far ahead keeps days', far, tfs(far.url).includes(Buffer.from('2027-10-10').toString('hex')) ); }
    ok('find', L.flightFindJSON('曼'), JSON.parse(L.flightFindJSON('曼')).map(c => c.name).join() === '曼谷,曼徹斯特'); }
  t('去邊度玩', /Where could we go/, r => r.buttons.length === 2, P); t('機票地圖', /Which month/, r => r.action.type === 'flightPicker' && r.action.anywhere, P);
  t('YouTube 睇咩', /what to watch/, r => r.pending.kind === 'fill', P); t('粵劇', /YouTube/, r => /youtube\.com\/results/.test(r.action.url), { ...P, pending: { kind: 'fill', before: 'YouTube 睇', after: '' } }); t('開 YouTube', /./, r => r.action.url === 'https://www.youtube.com', P);
  { const B = { ...P, busServer: true, busStop: true, canFind: true }; t('Q17 bus time 網站', /MTA Bus Time for Q17/, r => r.action.url === 'https://bustime.mta.info/m/?q=Q17', B); t('Q17幾時到', /Checking the bus/, r => r.action.type === 'bus' && r.action.line === 'Q17', B);
    const n = JSON.parse(require('./load.js').nearBusJSON(JSON.stringify({ line: 'Q17', stops: [] }))), ok = n.buttons[0].text === 'Q17 bus time 網站'; if (ok) pass++; else { fail++; console.log('BUS SITE', n); } }
  { const L = require('./load.js'), W = (walk, min, title) => JSON.parse(L.tripJSON(JSON.stringify({ walk, min, title, mandarin: false })));
    const a = W([{ text: '', m: 0 }, { text: 'Proceed to Main St', m: 120 }, { text: 'Turn left onto 41st Ave', m: 400 }, { text: 'The destination is on your right', m: 0 }], 8, '去法拉盛圖書館');
    const b = W([{ text: '沿 Main St 向北走', m: 2000 }, { text: '右转进入 Roosevelt Ave', m: 1000 }, { text: '目的地在左侧', m: 0 }], 40, '返屋企');
    const ok = a.steps.length === 3 && a.steps[1].show === '左转，进入 41st Ave，走 5 分钟' && /右手边/.test(a.steps[2].show) && a.buttons.length === 3
      && b.steps[0].show === '沿着 Main St，走 25 分钟' && /左手边/.test(b.steps[2].show) && b.buttons.some(x => x.text === '搭車返屋企') && W([], 3, '去X').say === undefined;
    if (ok) pass++; else { fail++; console.log('WALK', a, b); } }
  for (const q of ['睇提醒', '我嘅記事提醒', '記事提醒', '我的提醒', 'reminders']) t(q, /to-do list|to do/i, r => r.list === true);
  t('提醒我聽日買奶', /Saved/);
  { const L = require('./load.js'), now = new Date(2026, 11, 17, 20).getTime(), A = [{ id: 'A', label: '起身', at: new Date(2026, 11, 18, 7).getTime() }], B = [{ id: 'B', label: '起身', hour: 7, minute: 0, weekdays: [1, 2, 3, 4, 5] }];
    const go = (s, al, p) => { const r = JSON.parse(L.thinkJSON(s, JSON.stringify({ now, alarms: al, pending: p || null }))); return r.action || (r.pending && r.pending.action) || {}; };
    const days = a => (a.alarms || [{}])[0].weekdays;
    const ok = go('改鬧鐘', A).type === 'alarmPicker' && go('改鬧鐘', A).replace === 'A' && go('改七點個鬧鐘', A).type === 'alarmPicker'
      && String(days(go('將七點嘅鬧鐘改做每日', A))) === '0,1,2,3,4,5,6' && String(days(go('鬧鐘改做星期一至五', A))) === '1,2,3,4,5'
      && go('鬧鐘改做淨係響一次', B).alarms[0].at > now && go('鬧鐘改做每日八點', A).alarms[0].hour === 8 && String(days(go('鬧鐘改八點', B))) === '1,2,3,4,5'
      && String(days(go('星期六日', A, { kind: 'editTime', id: 'A' }))) === '0,6';
    if (ok) pass++; else { fail++; console.log('ALARM DAYS'); } }
  t('煮咩餸好', /which dish/, r => r.pose === 'GoatChef');
  for (const q of ['計數機', '開計算機', '計數換錢', '計數']) t(q, /calculator/i, r => r.action && r.action.type === 'calculator');
  // from the UX reviews
  { const C = { canFind: true, askWhere: true, home: '100 Main St, Flushing, NY' };
    t('帶我去 Elmhurst Hospital', /nearby: Elmhurst Hospital/, r => r.action.words === 'Elmhurst Hospital', C); t('帶我去 Kissena Park', /nearby: Kissena Park/, null, C);
    t('帶我去醫院', /Which one/, r => r.pending.kind === 'who', { ...C, found: { hospital: [{ names: ['Flushing Hospital'], address: '4500 Parsons Blvd' }] } });
    const D = { alarms: [{ id: 'D', label: '起身', hour: 7, minute: 0, weekdays: [0, 1, 2, 3, 4, 5, 6] }] };
    t('每逢星期六日都唔使叫我起身', /to weekdays/, r => String(r.pending.action.alarms[0].weekdays) === '1,2,3,4,5', D); t('逢星期日唔使叫我', /Mon to Sat|Monday to Saturday/, null, D);
    for (const q of ['有人話我中咗獎要俾手續費', '銀行打電話嚟問我密碼', '佢問我驗證碼', '我收到個短訊話我個包裹有問題要撳條link']) t(q, /scam/, r => r.buttons.length === 1);
    for (const q of ['我覺得我中風', '我阿媽暈咗', '我心口好痛']) t(q, /call 911 now/); for (const q of ['我暈呀', '我頭暈']) t(q, /Sit down/);
    t('7號線聽日有冇改', /tomorrow/, r => r.action.when === 'tomorrow', { subwayLines: ['7'] }); t('七號線週末有冇停', /weekend/, r => r.action.when === 'weekend');
    t(['幫我講英文', '唔譯喇'], /Stops translating/, null, { translate: true }); t(['幫我講英文', '今日天氣點'], /Translating/, null, { translate: true }); }
  // phone things
  { const F = { phones: [{ names: ['女兒'], phone: '(718) 555-0101' }, { names: ['Jenny'], phone: '7185550102' }] };
    t('開電筒', /Flashlight on/, r => r.action.on === true); t('熄電筒', /Flashlight off/, r => r.action.on === false); t('放大鏡', /magnifier/, r => r.action.type === 'magnifier');
    t('幫我放大睇', /magnifier/); t('掃QR code', /QR code/, r => r.action.type === 'qr'); for (const q of ['扫二维码', '掃二維碼', '扫描二维码', '二维码', '扫QR', '掃QR', 'scan menu', 'scan the menu', 'scan this menu', 'scan QR']) t(q, /QR code/, r => r.action.type === 'qr'); t('俾我睇相', /latest photos/, r => r.action.type === 'photos');
    t('影相', /camera/i, r => r.action.type === 'camera');
    t('同阿女講我到咗', /A text to 女兒: 我到咗/, r => r.action.phone === '7185550101', F); t('話俾阿女知我喺邊', /where she is/, r => r.action.location === true, F);
    t('同Jenny講聽日見', /Jenny: 聽日見/, null, F); t('同阿女講', /What should the message/, r => r.pending.kind === 'fill', F);
    t('發我位置', /location to whom/, r => r.pending.then === 'text' && r.pending.location, F); t('同佢講我唔識英文', /./, r => !(r.action && r.action.type === 'message'), F); }
  t('上網搵 嗯', /What are you looking for/); t('YouTube 睇 嗯 粵劇呀', /YouTube for: 粵劇\./);
  t('連wifi', /Step 1 of 5/, r => r.buttons.length === 1 && r.buttons[0].text === '下一步');
  // one small next button, no "say again", and Settings only on the last step
  t(['連wifi', '下一步', '下一步', '下一步', '下一步'], /Step 5 of 5/, r => r.buttons.length === 1 && r.buttons[0].text === '開wifi設定');
  t(['連wifi', '下一步', '上一步'], /Step 1 of 5/); t('開wifi設定', /Opening Settings/, r => r.action.type === 'wifi');
  for (const q of ['我唔舒服', '我今日好唔舒服呀', "i don't feel well", "i'm not feeling well"]) t(q, /Where does it hurt/, r => /911/.test(r.buttons[0].label), P); t('我頭痛', /Sit down/, null, P); t('心口痛', /call 911/i, null, P); t(['我唔舒服', '今日天氣'], /weather/, null, P);
  { const D = { ...P, tasks: [{ id: 'd', title: '睇醫生', due: String(new Date(2026, 11, 16, 15).getTime() / 1000), timed: '1' }] }; for (const q of ['幾時睇醫生', '聽日幾點睇醫生', '醫生約咗幾時', 'when is my doctor appointment']) t(q, /睇醫生: tomorrow 3:00 PM/, null, D); }
  t('幾時睇醫生', /isn't on her list/, null, { ...P, tasks: [] });
  // every 1st and 15th by the lunar calendar
  t('每逢初一十五提我食齋', /食齋, lunar day 1 and 15 of every month/, r => r.action.every === 'moon' && r.action.days.join() === '1,15', P); t(['每逢初一十五提我食齋', '夜晚七點'], /at 7:00 PM/, r => r.action.every === 'moon' && new Date(r.action.due).getHours() === 19, P); t('每個初一朝早八點提我拜神', /at 8:00 AM/, r => r.action.days.join() === '1', P);
  { const L = JSON.parse(require('../tests/load.js').lunarDaysJSON(2026, 12, 16, 60)); if (L[0] !== 8 || L[23] !== 1 || L[52] !== 1) { console.log('LUNAR DAYS', L[0], L[23], L[52]); process.exitCode = 1; } }
  // her place in a how-to
  { const D = { ...P, howtos: [{ id: 'h1', title: '吸塵機', steps: ['開機', '撳掣', '放返'] }] }; t(['點用吸塵機', '計時十分鐘', '下一步'], /Step 2 of 3/, null, D); t(['點用吸塵機', '今日好唔好天氣'], /weather/, r => r.pending.kind === 'steps', D); t(['點用吸塵機', '下一步', '下一步', '下一步'], /All steps finished/, r => !r.pending, D); }
  // everyday phrases
  t('幾點喇', /It is /, null, P); t('唔記得咗擺邊', /No note/, r => !r.action, P); t('眼鏡擺咗喺邊', /wrote down/, null, { ...P, tasks: [{ id: 'g', title: '眼鏡喺抽屜' }] }); for (const q of ['幫助', '你識做咩', '你可以幫我做咩', '你幫到我啲咩', '你點幫我', '你有咩用', '你會做什麼', '都都你識做啲咩', 'how can you help', 'how can you help me', 'what can you do', 'what else can you do']) t(q, /Everything he can do/, r => r.action.type === 'abilities', P); t(['記低買蛋', '唔記得', '今日天氣'], /weather/, null, P); t(['記低買蛋', '聽朝九點', '番茄炒蛋點整'], /A video, or Google|YouTube|Google/, r => !r.action || r.action.type !== 'addTask', P);
  m('我想看粵劇', /粵劇/, r => !r.lost, P); m('我想看醫生', /./, r => !/youtube/.test((r.action || {}).url || ''), P);
  // plane tickets
  for (const q of ['可唔可以幫我搵三月由紐約去廣州嘅機票', '可不可以幫我查三月從紐約到廣州的機票', '幫我睇下三月由紐約返廣州嘅機票', 'can you help me search the airfare from new york to guangzhou in march', '幫我 search 三月 New York 去 Guangzhou 嘅 airfare']) t(q, /To Guangzhou\. Which month|adult|Recommended or cheapest/, r => r.action.type === 'flightPicker' && r.action.ym === '2027-03', { ...P, askWhere: true, canFind: true });
  t('記低買機票', /Saved to Reminders/, null, P); t('fake people', /Not understood/, r => !r.action, { ...P, canFind: true, guess: true });
  // solar terms and clashes
  for (const q of ['冬至食咩', '冬至要做咩', '冬至有咩習俗', '冬至吃什麼', 'what do we eat for winter solstice']) t(q, /Winter Solstice is Tuesday 12\/22\. By tradition.*tangyuan/, r => r.action.day === 22, P);
  t('而家係咩節氣', /time of Greater Snow\. Next: Winter Solstice/, null, P); t('下個節氣係咩', /^Next: Winter Solstice/, null, P); t('冬至幾時', /12\/22/, null, P);
  for (const q of ['今日沖咩', '今日衝咩生肖', '今日沖邊個生肖', '今日冲什么'.replace('么', '麼')]) t(q, /clashes with the Snake/, null, P); t('聽日沖咩生肖', /clashes with the Horse/, null, P); t('今日沖唔沖屬狗', /Snake, not the Dog/, null, P);
  for (const q of ['今日沖咩茶好', '我要沖涼', '沖奶粉', '今日會唔會落大雪', '大雪天氣', '冬至提我買湯圓', '我想沖咖啡', '提我今晚沖涼']) t(q, /./, r => !r.action || r.action.type !== 'moon', P);
  { const D = JSON.parse(require('../tests/load.js').moonMonthJSON(2026, 12)).days; for (const [i, re] of [[22, /^冬至：一家人吃飯/], [16, /^大雪節氣，下一個是冬至（12月22日）/]]) if (!re.test(D[i - 1].luck.term) || (i === 16 && D[15].luck.clash !== '馬')) { console.log('TERM', i, D[i - 1].luck); process.exitCode = 1; } }
  // somewhere to eat nearby: only the kind of food goes to the map, never her sentence
  { const G = { ...P, canFind: false, pending: null }, want = (q, what) => t(q, /./, r => decodeURIComponent((r.action || {}).url || '').endsWith('query=' + what + ' near me') && !r.unsure, G);
    for (const q of ['我肚餓想搵附近嘅餐廳', '你可唔可以幫我搵下附近有咩餐廳', '我想食飯附近有咩好介紹', 'can you find restaurants near me', 'nearby restaurants', 'show me nearby restaurants', 'what restaurants are nearby', '我今晚想同朋友食飯有咩餐廳喺附近', '附近有邊啲餐廳開緊', '帶我去附近嘅餐廳', '附近有咩餐廳評價好', '離我最近嘅餐廳', 'nearby 有咩 restaurant 好食', 'can you tell me what restaurants are around here', '有咩餐廳', '推薦間餐廳俾我', '我想出去食飯', '去邊度食飯好', 'recommend a good restaurant', 'restaurants']) want(q, 'restaurants');
    want('附近有咩餐廳係食粵菜', 'cantonese restaurant'); want('我想搵間日本餐廳喺附近', 'japanese restaurant'); want('any good chinese restaurants near by', 'chinese restaurant'); want('我想飲茶附近有冇', 'dim sum restaurant'); want('附近有冇 Red Lobster 餐廳', 'Red Lobster restaurant'); want('附近有冇鼎泰豐餐廳', '鼎泰豐 restaurant');
    t('搵附近嘅銀行', /nearby: bank/, null, G); t('附近嘅麥當勞幾點關門', /nearby: 麥當勞\./, r => !r.unsure, G); t('附近有咩鋪頭賣鞋', /nearby: 鞋/, null, G);
    t('附近有冇啲地方可以俾我個孫踢波同玩水', /./, r => r.unsure === true, G);
    t('附近公園', /./, r => !r.lost, { ...G, tidy: true }); t('記低買蛋', /^/, r => r.lost === true && !r.action, { ...G, tidy: true });
    for (const q of ['提我訂餐廳', '記低去餐廳食飯', '我食咗飯', '番茄炒蛋點煮', '今晚煮咩好食', '餐廳嘅英文點講', '食完飯提我食藥', '附近巴士站']) t(q, /./, r => !/restaurants%20near/.test((r.action || {}).url || ''), G); }
  // phone calls
  const C1 = { ...F, askWhere: true, phones: [{ names: ['Mama ❤️'], phone: '+1 (718) 555-1234', note: 'mobile' }, { names: ['Amy Chan', 'Amy'], phone: '212-555-0000' }, { names: ['陳醫生'], phone: '7185550100' }, { names: ['Jenny A'], phone: '7185550101' }, { names: ['Jenny B'], phone: '7185550102' }] };
  for (const q of ['打電話俾阿媽', '打俾阿媽', '打電話畀媽媽', '打電話給媽媽', '幫我打電話俾我阿媽', 'call 阿媽', 'call媽媽', '同我打電話俾媽咪', '打畀我媽咪', '我想打電話俾阿媽', '我要打俾阿媽', '打電話比阿媽', '打電話被媽媽', '打個電話俾阿媽呀', '致電阿媽', '搵阿媽傾偈', '同阿媽傾電話', '給媽媽打電話', '打給媽媽', '撥電話俾阿媽', '打返電話俾阿媽', '打電話俾阿嗎', '打電話俾亞馬', '打電話俾媽米', '唔該幫我打電話俾阿媽', 'call my mom', 'call mom', 'can you call my mom please', 'give mom a call', 'make a phone call to my mom'])
    t(q, /Calling Mama/, r => r.action.url === 'tel://+17185551234', C1);
  t('打電話俾Amy', /Calling Amy/, null, C1); t('打電話俾陳醫生', /Calling 陳醫生/, null, C1); t(['打電話俾Jenny', '第二個'], /Calling Jenny B/, null, C1); t('打電話俾718 555 1234', /Calling 7185551234/, null, C1); t('打電話俾七一八五五五一二三四', /Calling 7185551234/, null, C1);
  t('同阿媽視像', /FaceTime/, r => /^facetime:/.test(r.action.url), C1); t('facetime my mom', /FaceTime/, null, C1);
  t(['打電話', '阿媽'], /Calling Mama/, null, C1); t('打電話', /Who should he call/, r => r.buttons.length === 1 && r.buttons[0].soft, C1);          // nobody called yet: just the Contacts button, no pulling from her phone book
  { const R = { ...C1, recentCalls: [{ names: ['Amy Chan'], phone: '212-555-0000' }, { names: ['x'], phone: '9999999' }, { names: ['陳醫生'], phone: '7185550100' }] };
    t('打電話', /Who should he call/, r => r.buttons.length === 3 && r.buttons.slice(0, 2).every(b => b.row && b.id === 'person' && !b.note) && r.buttons[2].soft && r.pending.people.length === 2 && r.pending.people[0].names[0] === 'Amy Chan', R);   // 2 recent, the one not in her phone book dropped
    t(['打電話', '第二個'], /Calling 陳醫生/, null, R);
    const four = { ...C1, recentCalls: C1.phones.slice(0, 4).map(c => ({ names: c.names, phone: c.phone })) };
    t('打電話', /Who should he call/, r => r.buttons.filter(b => b.row).length === 3, four); }
  // add a contact
  for (const q of ['加新聯絡人', '新增聯絡人', '加個新嘅聯絡人', '我想加聯絡人', '幫我新增電話簿', '加新联系人', '新增联系人', '我想存个电话号码', '儲個電話號碼', 'add a new contact', 'add contact', 'I want to create a new contact', 'save a phone number'])
    t(q, /Opening a new contact/, r => r.action.type === 'newContact' && r.action.name === '' && r.action.phone === '', C1);
  t('加新聯絡人叫陳大文 電話 718 555 0199', /new contact for 陳大文/, r => r.action.name === '陳大文' && r.action.phone === '7185550199', C1);
  t('add a new contact named Amy Wong 212-555-0123', /for Amy Wong/, r => r.action.name === 'Amy Wong' && r.action.phone === '2125550123', C1);
t(['打電話俾爸爸', '開電話簿'], /choose a person/, r => r.action.call === true && r.action.name === '爸爸', C1);
  for (const q of ['提我聽日打電話俾阿媽', '記低打電話俾阿媽', 'remind me to call mom', 'call the landlord', '聽日打電話俾阿媽']) t(q, /./, r => !/^tel/.test(url(r) || ''), C1);
  t('打俾911', /Calling 911/, null, C1); t('call an ambulance', /./, r => /911/.test(r.en), C1); t('幫我 call 架 taxi 返屋企', /./, r => !/^tel/.test(url(r) || ''), C1); t('有人打電話俾我話我欠稅', /scam/, null, C1); t('打開YouTube', /Opening YouTube/, null, C1); t('附近打太極', /./, r => !/^tel/.test(url(r) || ''), C1);
  // video or Google: he asks, unless she said
  for (const q of ['點樣織毛衣', 'how to tie a tie', 'search for tai chi', '搵下太極']) t(q, /A video, or Google/, r => r.buttons.length === 2, W);
  t(['how to tie a tie', '睇片'], /Searching YouTube for/, null, W); t(['how to tie a tie', '上 Google 搵'], /Searching Google for/, null, W); t(['點樣織毛衣', 'youtube'], /Searching YouTube for/, null, W);
  for (const [q, want] of [['我想睇粵劇', /YouTube for/], ['youtube tai chi', /YouTube for/], ['google tai chi', /Google for/], ['美國總統係邊個', /Google for/], ['糖尿病食得咩', /Google for/]]) t(q, want, null, W);
  // something written: the camera
  for (const q of ['can you help me translate this phrase', 'translate this', '幫我翻譯呢句', '呢句咩意思', 'what does this mean']) t(q, /How do you want to translate\?/, r => r.buttons[0].label === '📷 拍照', P);
  for (const q of ['translate this sign', '呢張紙寫咩', 'read this for me', '翻譯呢張相', 'translate this letter', '封信寫咩']) t(q, /Opening the camera/, null, P);
  t('I want to translate this', /How do you want to translate\?/, r => r.buttons.length === 3 && r.pose === 'GooGooFuse', P);
  t(['translate this', '揀相'], /Choose a photo/, r => r.action.type === 'camera' && r.action.album === true, P); t(['translate this', '講嘢翻譯'], /Press the red button/, r => r.pending.kind === 'say', P);
  t(['幫我翻譯呢句', '影相'], /Opening the camera/, null, P); t(['幫我翻譯呢句', '我頭痛'], /Translating/, null, P); t('translate I am lost', /Translating/, r => r.action.text === 'I am lost', P); t('幫我翻譯呢個幾多錢', /Translating/, null, P);
  const M = { ...P, people: [{ names: ['Mom'], address: '12 Elm St, Brooklyn' }, { names: ['Jenny (個女)', '個女'], address: '7 C St' }] };
  for (const q of ['teach me how to get to my moms house', "teach me how to get to my mom's house", '教我點去阿媽屋企', '點去我媽咪屋企', 'show me the way to mom\'s house', 'how to get to mom\'s', '話我知點去阿媽屋企']) t([q, 'drive'], /by car/, r => D(r, '12 Elm St, Brooklyn'), M);
  t(["take me to my daughter's house", 'drive'], /by car/, r => D(r, '7 C St'), M); t(['帶我去我個女屋企', '揸車'], /by car/, r => D(r, '7 C St'), M); t(["go to Amy's", 'drive'], /./, r => D(r, '41-60 Main St'), P);
  t(['用 apple maps 去 Amy 屋企', '揸車'], /by car/, r => url(r).endsWith('#apple') && D(r, '41-60'), P); t('open apple maps', /Opening Apple Maps/, r => url(r) === 'https://maps.apple.com/', P); t('teach me how to make dumplings', /YouTube/, null, P);
  t('Amy 住邊度', /Amy Chan: 41-60 Main St/, null, P); t("what's Amy's address", /41-60 Main St/, null, P); t('where does Amy live', /41-60 Main St/, null, P);
  t('帶我去 Jenny 屋企', /2 people match/, r => r.buttons.length === 2, P); t(['帶我去 Jenny 屋企', 'Jenny Wong', '揸車'], /by car/, r => D(r, '2 B St'), P);
  t('帶我去我個女屋企', /No address for/, r => r.pending.kind === 'who' && r.buttons.length === 4, P); t('帶我去我個女屋企', /Asking to see Contacts/, r => r.action.type === 'contacts', { ...P, people: [], contacts: 'ask' });
  t(['帶我去 Costco', '揸車'], /Costco by car/, r => D(r, 'Costco') && !url(r).includes('#google'), P); t('返屋企', /To home|To 屋企/, null, P); t('where is the bathroom', /nearby/i, null, P); t('where is my phone', /./, r => !/maps/.test(url(r)), P); t('我喺邊', /where she is/, null, P);
}
// typed in English
t('how about some day', /Not understood/, null, { guess: true }); t('we sing hello on Monday', /Not understood/, null, { guess: true }); t('add eggs', /Reminders/, null, { guess: true });
t('Add eggs', /Reminders: 買雞蛋\. When/, r => r.action.title === '買雞蛋');
t(['Add eggs', 'tomorrow at 9am', 'every week'], /every Wednesday 9:00 AM/, r => r.action.every === 'weekly');
t(['Add eggs', 'tomorrow', '9', 'morning', 'once'], /just once/i); t(['add milk and bread', 'no thanks'], /no time set/i, r => !r.action);
t('doctor appointment January 5 at 2pm', /Tuesday 1\/5 2:00 PM/); t('buy a gift for Amy', /Reminders/, r => r.action.foreign === true);
t('remind me to take out the trash at 8pm', /Saved to Reminders: 倒垃圾 \(today 8:00 PM\)/, null, { meds: true }); t('remind me to take vitamin D at 8pm', /Vitamin D/i, r => r.action.type === 'med', { meds: true });
t('my chest hurts', /call 911/); t('someone asked me for gift cards', /scam/); t('今日好靚仔', /Not understood/); t('聽日九點', /Morning or evening/);
// he asks when, then how often, after writing something down
const due = (r, w) => r.action.type === 'scheduleTask' && r.action.due === w;
t(['記低買牛奶', '聽朝九點'], /tomorrow 9:00 AM, once/, r => due(r, at(12, 16, 9, 0)) && r.action.every === '' && r.pending.quiet);
t(['記低買牛奶', '聽朝九點', '每日'], /every day 9:00 AM/, r => r.action.every === 'daily' && !r.pending);
t(['記低買牛奶', '聽朝九點', '一次'], /just once/i, r => !r.action); t(['記低買牛奶', '聽朝九點', '唔使'], /just once/i);
t(['記低買牛奶', '唔使'], /no time set/i, r => !r.action && !r.pending); t(['記低買牛奶', '唔使喇,謝謝'], /no time set/i);
t(['記低買牛奶', '聽日', '八點', '夜晚'], /tomorrow 8:00 PM/, r => due(r, at(12, 16, 20, 0)));
t(['記低買牛奶', '今日九點'], /today 9:00 PM/, r => due(r, at(12, 15, 21, 0)));
t(['記低買牛奶', '聽朝九點', '下晝三點'], /tomorrow 3:00 PM/, r => due(r, at(12, 16, 15, 0)));
t(['提我倒垃圾', '逢星期一同四', '夜晚八點'], /every Monday, Thursday 8:00 PM/, r => due(r, at(12, 17, 20, 0)) && r.action.days.join() === '1,4' && !r.pending);
t(['記低交租', '下個月一號', '朝早十點', '每個月'], /every month on day 1 10:00 AM/, r => r.action.every === 'monthly' && r.action.due === new Date(2027, 0, 1, 10).getTime());
t('每個月一號九點提我交租', /交租 \(every month/, r => r.action.type === 'addTask' && r.action.every === 'monthly' && !r.pending);
t(['記低買牛奶', '聽日天氣點'], /weather/); t(['記低買牛奶', '記低買蛋'], /Reminders: 買蛋/, r => r.pending.title === '買蛋');
t(['記低買牛奶', '呢個嘛'], /Did not catch/, r => r.pending.kind === 'taskWhen' && !/記低咗/.test(r.say));
t(['記低買牛奶', '半個鐘後'], /today 12:00 PM/, r => r.action.every === '' && !r.pending);
t(['記低買牛奶', '設提醒時間'], /Pick the date/, r => r.action.type === 'taskTime');
t('每日朝早八點提我淋花', /Saved to Reminders: 淋花 \(every day 8:00 AM\)/);
t('cancel my alarm', /Which one|Cancel alarm/);
t('設提醒時間', /Pick the date and time/, r => r.action.type === 'taskTime'); t('記低聽日朝早九點買餸', /./, r => !(r.buttons || []).some(b => b.text === '設提醒時間'));
const pose = (q, ctx) => JSON.parse(thinkJSON(q, JSON.stringify({ ...base, dialect: 'cantonese', ...(ctx || {}) }))).pose;
for (const [q, want] of [['搭bus去唐人街', 'GoatTravel'], ['巴士', 'GoatTravel'], ['藥', 'GoatMedicine'], ['每日朝早八點提我食藥', 'GoatMedicine'], ['睇清單', 'GoatNotes'], ['記低交電費', 'GoatNotes'], ['記低買牛奶', 'GoatShopping'], ['番茄炒蛋食譜', 'GoatChef'], ['嘰哩咕嚕', 'GoatLost'], ['聽朝七點叫我起身', '']])
  pose(q) === want ? pass++ : (fail++, console.log('FAIL pose', q, pose(q)));

// the time somewhere else (it is 11:30 AM in New York)
for (const q of ['what time is it in San Francisco', 'what time is it now in san francisco?', "what's the time in san francisco", '三藩市而家幾點', '舊金山幾點呀', 'San Francisco 而家幾點']) t(q, /8:30 AM in San Francisco\. 3 hours behind here\./, r => !r.action && /朝早八點半.*慢過呢度三個鐘/.test(r.say));
t('廣州而家幾點', /12:30 AM tomorrow in Guangzhou\. 13 hours ahead.*asleep/, r => /^廣州而家係聽日凌晨十二點半。快過呢度十三個鐘。/.test(r.say) && /^廣州現在是明天凌晨 12:30。比這裡快十三個小時。/.test(r.written));
m('香港現在幾點', /12:30 AM tomorrow in Hong Kong/, r => /現在是明天凌晨 12:30/.test(r.show)); t('倫敦幾點', /4:30 PM in London\. 5 hours ahead/); t('芝加哥而家幾點', /10:30 AM in Chicago\. 1 hour behind/); t('紐約幾點', /Same as here/); t('中國同呢度時差幾多', /in China/);
t('what time is it in Nairobi', /Looking up the time in Nairobi/, r => r.action.type === 'time' && r.action.place === 'Nairobi'); t('印度而家幾點', /Looking up/, r => r.action.place === '印度');
t('而家幾點', /It is Tuesday, 11:30 AM/); t('what time is it', /Not understood|It is Tuesday/); t('Costco 幾點開門', /Google for/); t('巴士幾點到', /bus stops/i); t('聽朝七點叫我起身', /Set alarm|already/);
const { timeJSON } = require('../tests/load.js'); { const r = JSON.parse(timeJSON(JSON.stringify({ place: '印度', placeEn: 'India', zone: 'Asia/Kolkata', now }))); /快過呢度十個半鐘/.test(r.say) && /10:00/.test(r.show) && /10\.5 hours ahead/.test(r.en) ? pass++ : (fail++, console.log('FAIL zone', r)); }

// medicine, with the app's own medicine screens
const { fillMedJSON } = require('../tests/load.js');
const M = { meds: true, doses: [{ min: 480, took: ['血压药'], skipped: [], left: [] }, { min: 1200, took: [], skipped: [], left: ['胆固醇药'] }] };
const draft = r => r.action.draft, hm = d => d.times.map(x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`).join(' ');
const D = (names, times, days, notes) => r => r.action.type === 'med' && r.action.open === 'edit' && draft(r).meds.map(x => x.name).join('+') === names && hm(draft(r)) === times && (days || '0123456') === draft(r).days.join('') && (!notes || draft(r).meds.every(x => x.notes.join() === notes));
t('每日朝早八點提我食血壓藥', /血压药, 8:00 AM/, D('血压药', '8:00'), M); t('每日朝早八點同夜晚八點提我食藥', /no name yet/, D('', '8:00 20:00'), M); t('提我每日食兩次鈣片,飯後食', /钙片/, D('钙片', '8:00 20:00', null, '饭后吃'), M);
t('每晚九點提我食膽固醇藥', /9:00 PM/, D('胆固醇药', '21:00'), M); t('逢星期一三五朝早九點提我食維生素 D', /9:00 AM/, D('维生素 D', '9:00', '135'), M); m('每天早上八點提醒我吃鈣片', /钙片, 8:00 AM/, D('钙片', '8:00'), M);
t('加食藥提醒', /Say the name/, r => r.action.open === 'edit', M); t('藥', /Her medicines/, r => r.action.open === 'list', M); t('我食咗藥未', /8:00 AM: taken; 8:00 PM: not recorded/, r => r.action.open === 'list' && /唔好食多咗/.test(r.say), M);
t('食咗藥', /Took it/, r => r.action.open === 'took', M); t('食咗喇', /Took it/, r => r.action.open === 'took', M); t('過去七日食藥記錄', /last 7 days/, r => r.action.open === 'log', M);
for (const [q, name, times] of [['add meds Vitamin D', 'Vitamin D', '8:00'], ['add vitamin D', 'Vitamin D', '8:00'], ['Vitamin D', 'Vitamin D', '8:00'], ['vitamin d', 'Vitamin D', '8:00'], ['add medication Lipitor 10 mg', 'Lipitor 10 mg', '8:00'], ['remind me to take vitamin D every day at 9 pm', 'Vitamin D', '21:00'], ['加 Vitamin D', 'Vitamin D', '8:00'], ['提我食 Vitamin D', 'Vitamin D', '8:00'], ['加維他命 D', '维他命 D', '8:00'], ['加藥 Vitamin D 每晚九點', 'Vitamin D', '21:00'], ['remind me to take my medicine at 8 am every day', '', '8:00'], ['add a medicine', '', '8:00'], ['add meds', '', '8:00']]) t(q, /./, D(name, times), M);
t('my meds', /Her medicines/, r => r.action.open === 'list', M); t('I took my meds', /Took it/, r => r.action.open === 'took', M); t('add vitamin D to my list', /./, r => !(r.action && r.action.type === 'med'), M); t('聽日朝早八點提我食 Vitamin D', /Set alarm/, null, M); t('記低買 Vitamin D', /Saved to Reminders/, null, M);
t('記低買藥', /Saved to Reminders/, null, M); t('今日下晝三點提我食藥', /Set alarm/, null, M); t('聽朝七點叫我起身', /Set alarm|already/, null, M); t('附近藥房', /nearby/, null, M); t('買咗牛奶', /Checked off/, null, M);
const fill = (text, d, mandarin) => JSON.parse(fillMedJSON(JSON.stringify({ text, draft: d || { meds: [{ name: '', notes: [], other: '' }], times: [480], days: [0, 1, 2, 3, 4, 5, 6] }, mandarin: !!mandarin, now })));
function F(text, d, check, why) { const r = fill(text, d); let ok = false; try { ok = check(r); } catch (e) {} ok ? pass++ : (fail++, console.log('FAIL fill', text, JSON.stringify(r))); return r; }
const a1 = F('鈣片,每晚九點,飯後食', null, r => r.draft.meds[0].name === '钙片' && hm(r.draft) === '21:00' && r.draft.meds[0].notes[0] === '饭后吃' && /每日，夜晚九點正/.test(r.say) && /饭后|飯後/.test(r.show));
const a2 = F('仲有維生素 D', a1.draft, r => r.draft.meds.map(x => x.name).join() === '钙片,维生素 D' && hm(r.draft) === '21:00');
F('改做朝早八點半', a2.draft, r => hm(r.draft) === '8:30' && r.draft.meds.length === 2 && r.draft.meds[0].name === '钙片'); F('一日三次', a1.draft, r => hm(r.draft) === '8:00 13:00 20:00' && r.draft.meds[0].name === '钙片'); F('唔好飲酒', a1.draft, r => r.draft.meds[0].notes.join() === '饭后吃,不要喝酒');
F('逢星期二四', a1.draft, r => r.draft.days.join('') === '24' && hm(r.draft) === '21:00'); F('啱', a1.draft, r => r.save === true); F('保存', a1.draft, r => r.save === true); F('嗯', a1.draft, r => r.heard === false); for (const [q, name, times, days, notes] of [['Vitamin D', 'Vitamin D', '8:00'], ['Vitamin D at 9 PM with food', 'Vitamin D', '21:00', null, '饭后吃'], ['take Tylenol twice a day', 'Tylenol', '8:00 20:00'], ['Vitamin D 每日朝早八點', 'Vitamin D', '8:00'], ['Lipitor 10 mg every night at 9', 'Lipitor 10 mg', '21:00'], ['fish oil 8 am and 8 pm', 'Fish Oil', '8:00 20:00'], ['Vitamin B12 every Monday and Thursday at 8 am', 'Vitamin B12', '8:00', '14'], ['Vitamin D and calcium every morning at 7', 'Vitamin D+Calcium', '7:00'], ['Vitamin D 同鈣片', 'Vitamin D+钙片', '8:00']])
  F(q, null, r => r.draft.meds.map(x => x.name).join('+') === name && hm(r.draft) === times && r.draft.days.join('') === (days || '0123456') && (!notes || r.draft.meds[0].notes.join() === notes));
F('Lipitor 夜晚八點', null, r => r.draft.meds[0].name === 'Lipitor' && hm(r.draft) === '20:00');
t(['聽朝七點叫我起身', '啱'], /Done/, r => r.buttons.length === 1, none); t('打開 Clock app', /Opening the Clock/, r => r.action.type === 'openClock'); t('打開鬧鐘 app', /Opening the Clock/); 

const leaks = written.filter(([turns, r]) => {
  if (r.pending && r.pending.kind === 'steps') return false;          // the family's own how-to wording
  const own = [].concat(turns).join(' '), shown = [r.show].concat(r.buttons.map(b => b.label)).join(' ').replace(/[「『][^」』]*[」』]/g, '');
  const bad = [...shown].filter((c, i) => CANTO.test(c) && !own.includes(c));
  return bad.length || /聽日|朝早|而家|夜晚/.test(shown);
});
if (leaks.length) { fail += leaks.length; [...new Map(leaks.map(l => [l[1].show, l])).values()].forEach(l => console.log('CANTONESE ON SCREEN', JSON.stringify(l[0]), l[1].show, l[1].buttons.map(b => b.label).join(' / '))); }
else pass++;
// 做法 photo guides: a translation may change words, never a number or a unit (the medicine rule, for every guide).
{ const { numbersKept } = require('./load.js');
  for (const [a, b, want] of [
    ['吃两粒，每粒 500 毫克', 'Take 2 tablets, 500 mg each', true], ['每天三次', 'Three times a day', true], ['每天三次', 'Twice a day', false],
    ['把衣服放进洗衣机', 'Put the clothes in the washer', true], ['按一下绿色的按钮', 'Press the green button', true], ['吃半粒', 'Take half a tablet', true],
    ['吃 5 ml', 'Take 5 mg', false], ['等十五分钟', 'Wait 15 minutes', true], ['等十分钟', 'Wait 15 minutes', false], ['温度调到 30°C', 'Set it to 30°C', true],
    ['Take 1 tablet', '吃一粒', true], ['Take 2.5 ml', '吃 25 毫升', false], ['饭后吃两粒', 'Take one after meals', false]
  ]) { const r = numbersKept(a, b); r.ok === want ? pass++ : (fail++, console.log('FAIL numbersKept', a, '|', b, JSON.stringify(r))); } }
// Directions only when she asks how to get there, or to be taken (Maggie, 2026-12-23).
const isWay = r => r.pending && (r.pending.kind === 'mode' || r.pending.kind === 'dest') || /maps\/dir|uber/.test((r.action || {}).url || '');
const noWay = q => t(q, /./, r => !isWay(r));
['我唔想去醫院', '去完超市好攰', '我想去旅行', '行路去公園好唔好', '我琴日去咗 Flushing', '我聽日要去 Costco', '我要去瞓覺', '想去 Costco', '去 Chinatown', '我個女去咗 Boston', '聽日去睇醫生', '我而家去飲茶', '想返香港', '我唔想返屋企', '我返到屋企喇', '從法拉盛去曼哈頓', 'Jenny 去咗 Chinatown'].forEach(noWay);
// The nearest one is a clear ask: show it, with just the name in the search.
for (const q of ['最近嘅 Costco 喺邊', '我想去 Costco，最近嗰間喺邊', '我想去 Costco 邊度最近', '邊度最近嘅 Costco', '最近的 Costco 在哪裡', '附近嘅 Costco 喺邊度', 'I want to go to Costco, where is the nearest one?'])
  t(q, /nearby: Costco\.$/, r => !isWay(r));
t('附近有冇 Chase bank', /nearby: Chase bank/);
t('Main Street 有冇廁所', /public restroom near Main Street/);
t('Jackson Heights 附近有冇餐廳', /restaurants near Jackson Heights/);
t("搵間 Joe's Shanghai", /Google Maps: Joe's Shanghai/);
t('去 Sunset Park 要幾耐', /Sunset Park: transit/);
// English place names inside her Chinese sentence, wherever they sit.
const NAMES = ['Flushing', 'Jackson Heights', 'Long Island City', 'Elmhurst', 'Corona', 'Woodside', 'Sunnyside', 'Astoria', 'Rego Park', 'Forest Hills', 'Kew Gardens', 'Jamaica', 'Bayside', 'Fresh Meadows', 'Murray Hill', 'College Point', 'Whitestone', 'Little Neck', 'Ridgewood', 'Maspeth', 'Middle Village', 'Glendale', 'Howard Beach', 'Ozone Park', 'Richmond Hill', 'Queens Village', 'Far Rockaway', 'East Elmhurst', 'Sunset Park', 'Bensonhurst', 'Bay Ridge', 'Borough Park', 'Sheepshead Bay', 'Coney Island', 'Williamsburg', 'Greenpoint', 'Bushwick', 'Park Slope', 'Flatbush', 'Gravesend', 'Dyker Heights', 'Downtown Brooklyn', 'Chinatown', 'Soho', 'Tribeca', 'East Village', 'Midtown', 'Harlem', 'Chelsea', 'Times Square', 'Central Park', 'Union Square', 'Herald Square', 'Penn Station', 'Grand Central', 'Canal Street', 'Grand Street', 'Delancey Street', 'Mott Street', 'Main Street', 'Roosevelt Avenue', 'Kissena Boulevard', 'Northern Boulevard', 'Queens Boulevard', 'Junction Boulevard', 'Eighth Avenue', 'Broadway', 'Fifth Avenue', 'Flushing Meadows Corona Park', 'Kissena Park', 'Queens Center Mall', 'SkyView Center', 'New World Mall', 'Queens Library', 'Elmhurst Hospital', 'JFK', 'LaGuardia', 'Port Authority', 'City Hall', 'Brooklyn Bridge', 'Rockefeller Center', 'Columbus Circle', 'Costco', 'CVS', 'Walgreens', 'Target', 'H Mart', "Trader Joe's", "Joe's Shanghai", 'BJs', 'Home Depot', 'Best Buy', "Macy's", 'Chase', 'Western Union', 'Golden Mall', 'Hong Kong Supermarket', 'Jmart', 'Ikea', 'Aldi'];
const WAYS = [n => '點去 ' + n, n => n + ' 點去', n => '帶我去 ' + n, n => n + ' 點行', n => '怎麼去 ' + n];
const want = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
NAMES.forEach((n, i) => { const q = WAYS[i % WAYS.length](n); t(q, /./, r => r.en.includes(n) && (isWay(r) || /nearby/.test(r.en))); });

// From the independent review.
['搭地鐵7號線去法拉盛', '搭 7 train 去 Manhattan', '搭7號車去法拉盛', '搭七號線去時代廣場', '坐公交車去法拉盛', '坐公交去法拉盛', '坐哪路車去法拉盛', '邊架車去唐人街', '去唐人街搭幾號車'].forEach(q => t(q, /./, r => isWay(r)));
['我應該點去', '而家點去'].forEach(q => t(q, /Where would you like to go/));
for (const [q, name] of [['請問圖書館點去', '圖書館'], ['圖書館我點去', '圖書館'], ['Costco 我想知點去', 'Costco'], ['Flushing 嗰邊點去', 'Flushing'], ['Jackson Heights 喺邊點去', 'Jackson Heights'], ['去 Flushing 怎麼坐車', 'Flushing'], ['去 Flushing 點樣搭車', 'Flushing'], ['去 Flushing 搭咩車好', 'Flushing'], ['Jackson Heights 點樣搭車去', 'Jackson Heights'], ['Flushing 搭咩車去', 'Flushing']])
  t(q, /./, r => isWay(r) && (r.en.includes('To ' + name + ':') || r.en.includes('to ' + name + ' ')));
['i want to go to Costco', 'i need to go to the hospital', "I don't want to go to the hospital", '我唔返屋企食飯', '佢唔返屋企', '我啱啱返屋企', '個孫幾時返屋企', '返屋企好攰', '聽日叫個女返屋企食飯', '點行山先唔會傷膝頭', '老人家點行樓梯安全', '點搭車最平', '個鐘點行得咁快', '旅行路線好靚', '送我到而家都未收到', '聽日去 Boston 坐幾耐飛機', '搭車去唐人街好攰', '行路去公園好舒服', '開車去 Boston 好遠', '個仔帶我去咗飲茶', '阿女尋日帶我去睇醫生好攰', '去完醫院幾耐可以食嘢'].forEach(noWay);
t('Flushing 附近有冇壽司餐廳', /sushi near Flushing/);
t('Flushing 附近有冇粵菜餐廳', /cantonese restaurant near Flushing/);
for (const [q, name] of [['邊間 Costco 最近呀', 'Costco'], ['最近嗰間 Chase 喺邊度', 'Chase'], ['離我最近嘅 H Mart 喺邊', 'H Mart']]) t(q, new RegExp('nearby: ' + name + '\\.'));
['帶我返屋企', '我唔識返屋企', '我搵唔到路返屋企', '返屋企幾耐'].forEach(q => t(q, /./, r => isWay(r)));
['點返屋企', '點番屋企', '我點返屋企', '依家點返屋企呀', '點回家', '點樣返屋企呀', '怎么回家', '我怎么回家', '怎样回家', '怎麼回家', '返屋企搭咩車', '返屋企坐邊架車', '返屋企路線', '搵路返屋企', '快啲帶我返屋企', '可唔可以帶我返屋企', '麻煩你帶我返屋企', '請帶我返屋企', '帶我返屋企唔該', '帶我返屋企，唔該', '我想返屋企喇唔該'].forEach(q => t(q, /./, r => isWay(r)));
for (const [q, name] of [['去医院坐什么车', '醫院'], ['去醫院坐什麼車', '醫院'], ['去醫院搭什麼車', '醫院'], ['去醫院坐哪路車', '醫院'], ['去唐人街有咩車', '唐人街'], ['去唐人街有咩車搭', '唐人街']]) t(q, /./, r => isWay(r) && !/車|车/.test(r.en.split(':')[0]));
['我哋幾點去飲茶', '聽日八點去飲茶', '下晝兩點去飲茶', '阿女幾點去機場', '阿妹去旅行去幾耐', '我去沖涼要幾耐', '聽日個女帶我去睇醫生', '佢話帶我去旅行', '個仔帶我去飲茶好開心'].forEach(noWay);
['坐咩車返屋企', '搭乜返屋企', '點搭車返屋企', '點樣坐車返屋企', '點樣可以返屋企', '怎麼才能回家', '如何回家'].forEach(q => t(q, /./, r => isWay(r)));
['個女幾時返屋企', '返咗屋企喇'].forEach(noWay);

// filler words in English, Cantonese and Mandarin are dropped before the rules look
{
  const { clean } = require('../tests/load.js');
  const same = (said, want) => { const got = clean(said); got === want ? pass++ : (fail++, console.log('FAIL clean', said, 'got', got, 'want', want)); };
  same('um 聽日天氣點呀', '聽日天氣點');
  same('uh 打電話俾阿媽啦', '打電話俾阿媽');
  same('嗱 聽日叫我起身喎', '聽日叫我起身');
  same('那個, 明天天氣怎麼樣啊', '聽日天氣點樣');
  same('嗯', '嗯');
  same('呀', '呀');
  same('啱呀', '啱');
  same('提我聽日飲茶呀喎', '提我聽日飲茶');
  same('my number', 'my number');
  // English place names, the usual mix, stay as she said them
  same('um 去 Costco 呀', '去 Costco');
  same('帶我去Trader Joe\'s啦', '帶我去Trader Joe\'s');
  same('Costco 幾點開門啊', 'Costco 幾點開門');
  same('Main Street 喎', 'Main Street');
}

// "Chase銀行喺邊度": the English name of the bank stays in the map search
for (const q of ['Chase銀行喺邊度', 'chase 銀行喺邊度呀', 'Chase Bank 喺邊度', 'Chase银行在哪里', '最近嘅Chase銀行喺邊']) t(q, /./, r => /query=chase%20bank/i.test(r.action.url));

// "俾個like你" is praise, like a thumbs up. A request to Like something is not.
for (const q of ['俾個like你', '俾個 like 你呀', '比個like你', '畀個讚你', '给你点赞'.replace('点赞', '个赞'), '俾個like']) t(q, /Thank you/);

// his name heard as other doubled words
{
  const { clean } = require('../tests/load.js');
  const same = (said, want) => { const got = clean(said); got === want ? pass++ : (fail++, console.log('FAIL name', said, 'got', got, 'want', want)); };
  same('刀刀', '都都');
  same('刀刀，聽日天氣點呀', '聽日天氣點');
  same('多多 聽日天氣點', '聽日天氣點');
  same('do do', '都都');
  same('多謝刀刀', '多謝都都');
  same('多多謝', '多多謝');
  same('donut', 'donut');
  same('提我買豆豆', '提我買豆豆');
}

// "check下" (check ha): an English verb in a Cantonese sentence
t('天氣check下', /Checking the weather/);
t('check一check天氣', /Checking the weather/);
t('個鬧鐘check下', /alarm\(s\)/);
t('check下幾點', /11:30/);
t('藥check下', /./, r => !/Not understood/.test(r.en));
t('匯率check下', /./, r => !/Not understood/.test(r.en));
t('地鐵check下', /./, r => !/Not understood/.test(r.en));
t('幫我check下Chase銀行喺邊度', /./, r => /query=chase%20bank/i.test(r.action.url));

// "can you check ha the weather": the polite words are not a place
for (const q of ['可唔可以check下天氣', '你可唔可以check下今日天氣呀', '可以check下聽日天氣嗎', '可唔可以幫我check下聽日會唔會落雨', '可唔可以check ha天氣']) t(q, /./, r => /^Checking the weather\.$/.test(r.en) && !r.action.place);

// a long "can you go on the internet and search for …": only the thing itself is searched
for (const [said, want] of [['你可唔可以上網幫我搵下蘿蔔糕食譜', '蘿蔔糕食譜'], ['你可以上網幫我查下紅藍卡嗎', '紅藍卡'], ['可唔可以上google幫我搵xyz', 'xyz'], ['可唔可以去網上幫我搜索太極班', '太極班'], ['你能不能上网帮我搜一下流感疫苗', '流感疫苗'], ['can you go on the internet and help me search for flu shot', 'flu shot'], ['上網幫我搵下啲關於糖尿病嘅嘢', '糖尿病']])
  t(said, /./, r => decodeURIComponent(r.action.url).endsWith('search?q=' + want));

// a long ramble with the request at the end: only the thing itself
for (const [said, want] of [['好啦，今日我想整啲蘿蔔糕，你可唔可以俾啲食譜我睇下', '蘿蔔糕'], ['我今日想煮蘿蔔糕呀你有冇食譜俾我睇下', '蘿蔔糕'], ['okay today I want to make some turnip cake. Can you show me some recipes?', 'turnip cake'], ['聽日個女返嚟食飯，我想煲湯俾佢飲，你幫我搵下有咩湯水食譜', '湯水']])
  t(said, /Video or written recipe/, r => r.en.endsWith('recipe? ' + want));
t('我個膝頭哥呢幾日好痛呀，你可唔可以幫我上網查下點解', /./, r => decodeURIComponent(r.action.url).endsWith('search?q=膝頭哥痛 點解'));
t('今日天氣咁凍，我想織條頸巾俾個孫，有冇片教下我', /./, r => decodeURIComponent(r.action.url).endsWith('search_query=織頸巾'));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
