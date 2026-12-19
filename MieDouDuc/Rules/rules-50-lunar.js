// The lunar calendar
// ---------- the lunar calendar ----------
// Worked out from the real new moons in Chinese time, and checked against the Hong Kong Observatory. (The iPhone's own lunar calendar has
// New Year 2027 a day late.) Each year: its New Year's Day as month and day, the leap month or 0, and for every month whether it has 30 days (1) or 29 (0).
var MOONS = [[2025, 129, 6, '1010010101110'], [2026, 217, 0, '101001001110'], [2027, 206, 0, '110100100110'], [2028, 126, 5, '1110100100110'], [2029, 213, 0, '110101010011'], [2030, 203, 0, '010110101010'], [2031, 123, 3, '0110101101010'], [2032, 211, 0, '100101101101'], [2033, 131, 11, '0100101011101'], [2034, 219, 0, '010010101101'], [2035, 208, 0, '101001001101'], [2036, 128, 6, '1101001001011'], [2037, 215, 0, '110100100101'], [2038, 204, 0, '110101010010'], [2039, 124, 5, '1101101010100'], [2040, 212, 0, '101101011010'], [2041, 201, 0, '010101101101'], [2042, 122, 2, '0100101011011'], [2043, 210, 0, '010010011011'], [2044, 130, 7, '1010010010111'], [2045, 217, 0, '101001001011'], [2046, 206, 0, '101010100101'], [2047, 126, 5, '1011010100101'], [2048, 214, 0, '011011010010'], [2049, 202, 0, '101011011010'], [2050, 123, 3, '0101010110110']];
// The days of the 24 solar terms, from 小寒 in January to 冬至 in December.
var TERM_DAYS = { 2025: '052003180520042005210521072207230723082307220721', 2026: '052004180520052005210521072307230723082307220722', 2027: '052004190621052006210621072308230823082307220722', 2028: '062004190520041905200521062207220722082307220621', 2029: '052003180520042005210521072207230723082307220721', 2030: '052004180520052005210521072307230723082307220722', 2031: '052004190621052006210621072308230823082307220722', 2032: '062004190520041905200521062207220722082307220621', 2033: '052003180520042005210521072207230723082307220721', 2034: '052004180520052005210521072307230723082307220722', 2035: '052004190621052005210621072307230823082307220722', 2036: '062004190520041905200521062207220722082307220621', 2037: '052003180520042005210521072207230722082307220721', 2038: '052004180520052005210521072307230723082307220722', 2039: '052004190621052005210621072307230823082307220722', 2040: '062004190520041905200521062207220722072307220621', 2041: '052003180520042005200521072207230722082307220721', 2042: '052004180520042005210521072207230723082307220722', 2043: '052004190621052005210621072307230823082307220722', 2044: '062004190520041905200521062207220722072307220621', 2045: '052003180520041905200521072207230722082307220721', 2046: '052004180520042005210521072207230723082307220722', 2047: '052004190621052005210621072307230823082307220722', 2048: '062004190520041905200520062207220722072307210621', 2049: '051903180520041905200521062207220722082307220721', 2050: '052003180520042005210521072207230723082307220722' };
var TERMS = ['小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種', '夏至', '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];
var TERMS_EN = { 小寒: 'Lesser Cold', 大寒: 'Greater Cold', 立春: 'Start of Spring', 雨水: 'Rain Water', 驚蟄: 'Waking of Insects', 春分: 'Spring Equinox', 清明: 'Ching Ming', 穀雨: 'Grain Rain', 立夏: 'Start of Summer', 小滿: 'Grain Buds', 芒種: 'Grain in Ear', 夏至: 'Summer Solstice',
  小暑: 'Lesser Heat', 大暑: 'Greater Heat', 立秋: 'Start of Autumn', 處暑: 'End of Heat', 白露: 'White Dew', 秋分: 'Autumn Equinox', 寒露: 'Cold Dew', 霜降: 'Frost Descent', 立冬: 'Start of Winter', 小雪: 'Lesser Snow', 大雪: 'Greater Snow', 冬至: 'Winter Solstice' };
var FEASTS = [[1, 1, '農曆新年', 'Chinese New Year'], [1, 15, '元宵節', 'Lantern Festival'], [2, 19, '觀音誕', "Guanyin's birthday"], [3, 23, '天后誕', "Tin Hau's birthday"], [4, 8, '佛誕', "Buddha's birthday"], [5, 5, '端午節', 'Dragon Boat Festival'], [6, 19, '觀音成道', 'Guanyin day'], [6, 24, '關帝誕', "Kwan Tai's birthday"], [7, 7, '七夕', 'Qixi'], [7, 14, '盂蘭節', 'Hungry Ghost Festival'], [8, 15, '中秋節', 'Mid-Autumn Festival'], [9, 9, '重陽節', 'Chung Yeung'], [9, 19, '觀音出家', 'Guanyin day'], [12, 8, '臘八', 'Laba']];
var FEAST_WORDS = [[/農曆新年|舊曆新年|過年|新年(?!願)|春節|年初一|大年初一|chinese new year|lunar new year/i, '農曆新年'], [/除夕|年三十|年卅晚|團年|new year'?s eve/i, '除夕'], [/元宵|lantern festival/i, '元宵節'], [/清明|ching ming|qing ?ming|tomb.?sweeping/i, '清明'], [/端午|龍舟|五月節|dragon boat/i, '端午節'], [/七夕|七姐誕|qi ?xi/i, '七夕'], [/盂蘭|鬼節|中元|hungry ghost/i, '盂蘭節'], [/中秋|八月十五|mid.?autumn|moon festival/i, '中秋節'], [/重陽|chung yeung|double ninth/i, '重陽節'], [/冬至|做冬|過冬|winter solstice/i, '冬至'], [/觀音誕|guan ?yin/i, '觀音誕'], [/天后誕|媽祖誕/, '天后誕'], [/佛誕|浴佛|buddha'?s? birthday/i, '佛誕'], [/關帝誕|關公誕/, '關帝誕'], [/臘八/, '臘八'], [/立春/, '立春'], [/夏至|summer solstice/i, '夏至'], [/立秋/, '立秋'], [/立冬/, '立冬']];
var MOON_MONTH = ['', '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
function dayNumber(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
function moonDay(n) { return n <= 10 ? '初' + (n === 10 ? '十' : zh(n)) : n < 20 ? zh(n) : n === 20 ? '二十' : n < 30 ? '廿' + zh(n - 20) : '三十'; }
// The months of one lunar year: [{ m, leap, start (day number), days }]
function moonMonths(y) {
  var row = MOONS.filter(function (r) { return r[0] === y; })[0]; if (!row) return [];
  var at = dayNumber(y, Math.floor(row[1] / 100), row[1] % 100), list = [], m = 1, leap = false;
  for (var i = 0; i < row[3].length; i++) {
    var days = 29 + (+row[3][i]); list.push({ m: m, leap: leap, start: at, days: days }); at += days;
    if (row[2] === m && !leap) leap = true; else { leap = false; m++; }
  }
  return list;
}
// The lunar date of an ordinary date. null outside the table.
function moonOf(y, m, d) {
  var n = dayNumber(y, m, d);
  for (var k = y; k >= y - 1; k--) {
    var hit = moonMonths(k).filter(function (x) { return n >= x.start && n < x.start + x.days; })[0];
    if (hit) return { y: k, m: hit.m, leap: hit.leap, d: n - hit.start + 1, days: hit.days, n: n };
  }
  return null;
}
function moonWords(o) { return (o.leap ? '閏' : '') + MOON_MONTH[o.m] + '月' + moonDay(o.d); }
function termOn(y, m, d) { var t = TERM_DAYS[y]; if (!t) return ''; for (var i = (m - 1) * 2; i < m * 2; i++) if (+t.substr(i * 2, 2) === d) return TERMS[i]; return ''; }
// What is special about a day: a festival first, then the solar term.
function feastOn(y, m, d) {
  var o = moonOf(y, m, d), names = [];
  if (o && !o.leap) FEASTS.forEach(function (f) { if (f[0] === o.m && f[1] === o.d) names.push(f[2]); });
  if (o && o.m === 12 && o.d === o.days && (moonOf2(o.n + 1) || {}).m === 1) names.push('除夕');
  var t = termOn(y, m, d); if (t) names.push(t);
  return names;
}
function dateOf(n) { var x = new Date(n * 864e5); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()]; }
function moonOf2(n) { var a = dateOf(n); return moonOf(a[0], a[1], a[2]); }
function nextDay(from, test) { for (var n = from; n < from + 800; n++) { var a = dateOf(n); if (test(a, moonOf(a[0], a[1], a[2]))) return n; } return null; }
function feastEN(name) { var f = FEASTS.filter(function (x) { return x[2] === name; })[0]; return f ? f[3] : name === '除夕' ? "Lunar New Year's Eve" : TERMS_EN[name] || name; }
var OPEN_MOON = { label: '📅 睇農曆', text: '開農曆' };
function moonReply(n, today, lead, leadEn, extra) {
  var a = dateOf(n), gap = n - today, wk = new Date(n * 864e5).getUTCDay(), o = moonOf2(n);
  return reply(lead + (gap === 0 ? '今日' : gap === 1 ? '聽日' : zh(a[1]) + '月' + zh(a[2]) + '號星期' + WEEK[wk]) + (extra || '') + '。' + (gap > 1 ? '仲有' + (gap < 100 ? zh(gap) : String(gap)) + '日。' : ''),
    leadEn + WEEK_EN[wk] + ' ' + a[1] + '/' + a[2] + (a[0] !== dateOf(today)[0] ? '/' + a[0] : '') + (gap > 1 ? ', in ' + gap + ' days' : gap === 1 ? ', tomorrow' : gap === 0 ? ', today' : '') + '.', { buttons: [OPEN_MOON], moon: o });
}
function moonNumber(w) { w = w.replace('初', '').replace(/^念|^廿/, '二十'); return num(w); }
function lunarTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, '').replace(/([農陰舊黃月日])歷/g, '$1曆'), now = new Date(ctx.now), today = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate()), m, o, n;
  var said = /農曆|舊曆|陰曆|月曆|黃曆|通勝|通書|\blunar\b|chinese calendar/i.test(x), first = x.match(/初[一二三四五六七八九十]/), feast = FEAST_WORDS.filter(function (f) { return f[0].test(x); })[0], when = /幾時|幾號|邊日|邊一日|咩日子|什麼時候|哪天|幾日|幾耐|幾多日|多久|星期幾|when|how (?:many days|long)|what (?:day|date)/i.test(x);
  if (x.length > 40 || (!said && !first && !(feast && when) && !/(?:^|[^點:])十五/.test(x) && !(feast && /提(?:醒)?(?:下|返)?我|記低|記住|remind|叫我/i.test(x)) && !/宜.{0,4}忌|生肖|屬(?:咩|乜|什麼)|(?:今年|出年|明年|舊年).{0,3}(?:咩|乜|什麼)年|(?:year of the|chinese zodiac)|節氣/i.test(x))) return null;
  // 宜忌 changes with every almanac, so that is looked up
  if (/宜|忌|黃道吉日|擇日|好日子/.test(x)) return webSearch('上網搵 ' + now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 通勝 宜忌');
  var order = /提(?:醒)?(?:下|返)?我|記低|記住|remind|鬧鐘|叫我/i.test(x);
  // "下個初一提我拜神", "八月十五提我買月餅": put into an ordinary date first, then it's a reminder like any other
  if (order) {
    if (first || /(?:^|[^點:])十五/.test(x) || feast) {
      n = null; var part = '';
      if ((m = x.match(/(?:農曆|舊曆|陰曆)?(正|[一二三四五六七八九十]{1,2})月(初[一二三四五六七八九十]|十五)/))) { var mm = m[1] === '正' ? 1 : num(m[1]), dd = moonNumber(m[2]); n = nextDay(today, function (a, q) { return q && !q.leap && q.m === mm && q.d === dd; }); part = m[0]; }
      else if (feast && !/初[一二]/.test(x.replace(/年初一|大年初一/, ''))) { n = nextDay(today, function (a) { return feastOn(a[0], a[1], a[2]).indexOf(feast[1]) >= 0; }); part = x.match(feast[0])[0]; }
      else if ((m = x.match(/(?:下個|下一個|今個|呢個|農曆|舊曆)*(初[一二三四五六七八九十]|十五(?!號|日|分|個|點|蚊))/))) { var d1 = moonNumber(m[1]); n = nextDay(today, function (a, q) { return q && q.d === d1; }); part = m[0]; }
      if (n && part) { var a1 = dateOf(n); return decide(x.replace(part, a1[1] + '月' + a1[2] + '號'), Object.assign({}, ctx, { lunar: true })); }
    }
    return null;
  }
  // 今年係咩年?
  if (/生肖|(?:今年|出年|明年|下年|舊年|去年).{0,4}(?:咩|乜|什麼|邊個|哪個)年|year of the|zodiac|今年屬/i.test(x)) {
    var yr = (moonOf2(today) || {}).y + (/出年|明年|下年|next/i.test(x) ? 1 : /舊年|去年|last/i.test(x) ? -1 : 0), beast = ['猴', '雞', '狗', '豬', '鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊'][yr % 12], en = ['Monkey', 'Rooster', 'Dog', 'Pig', 'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat'][yr % 12];
    return yr ? reply((/出年|明年|下年|next/i.test(x) ? '出年' : /舊年|去年|last/i.test(x) ? '舊年' : '今年') + '係' + beast + '年,' + '庚辛壬癸甲乙丙丁戊己'[yr % 10] + '申酉戌亥子丑寅卯辰巳午未'[yr % 12] + '年。', yr + ' is the Year of the ' + en + '.', { buttons: [OPEN_MOON] }) : null;
  }
  // 農曆八月十五係幾號?
  if ((m = x.match(/(閏)?(正|[一二三四五六七八九十]{1,2})月(初[一二三四五六七八九十]|十[一二三四五六七八九]?|(?:二十|廿)[一二三四五六七八九]?|三十)(?!號|日)/)) && (said || first || when)) {
    var m2 = m[2] === '正' ? 1 : num(m[2]), d2 = moonNumber(m[3]);
    n = nextDay(today, function (a, q) { return q && q.leap === !!m[1] && q.m === m2 && q.d === d2; });
    if (n) return moonReply(n, today, '農曆' + (m[1] || '') + MOON_MONTH[m2] + '月' + moonDay(d2) + '係', 'Lunar ' + m2 + '/' + d2 + ' is ');
  }
  if (feast && !/^(?:打開|開)/.test(x) && (when || said || /係咪|是不是|嗎/.test(x))) {
    n = nextDay(today, function (a) { return feastOn(a[0], a[1], a[2]).indexOf(feast[1]) >= 0; });
    if (n) return moonReply(n, today, feast[1] + '係', feastEN(feast[1]) + ': ');
  }
  // 下個初一係幾時? 今日係咪初一?
  if ((m = x.match(/初[一二三四五六七八九十]|十五(?!號|日|分|個|點|蚊|歲)/)) && !/\d/.test(x)) {
    var d3 = moonNumber(m[0]); o = moonOf2(today);
    if (/^(?:今日|今天|而家)/.test(x) && /係咪|是不是|嗎|係唔係/.test(x)) return o.d === d3 ? reply('係呀,今日係' + moonWords(o) + '。', 'Yes, today is lunar ' + o.m + '/' + o.d + '.', { buttons: [OPEN_MOON] }) : (n = nextDay(today, function (a, q) { return q && q.d === d3; }), moonReply(n, today, '唔係,今日係' + moonWords(o) + '。' + m[0] + '係', 'No, today is lunar ' + o.m + '/' + o.d + '. The next one is '));
    if (when || /下個|下一個/.test(x)) { n = nextDay(today + (/下個|下一個/.test(x) ? 1 : 0), function (a, q) { return q && q.d === d3; }); return moonReply(n, today, '下個' + m[0] + '係', 'The next lunar day ' + d3 + ': '); }
    if (!said) return null;
  }
  if (!said && !/節氣/.test(x)) return null;
  var day = pieces(x, DAYS), at = today;
  if (day.length && !/今日|今天|today/i.test(day[0])) { var probe = noted('嘢', day[0], '', Object.assign({}, ctx, { lunar: true })), due = probe.action && probe.action.due; if (due) { var dd2 = new Date(due); at = dayNumber(dd2.getFullYear(), dd2.getMonth() + 1, dd2.getDate()); } }
  o = moonOf2(at); if (!o) return null;
  var a3 = dateOf(at), special = feastOn(a3[0], a3[1], a3[2]), word = at === today ? '今日' : at === today + 1 ? '聽日' : zh(a3[1]) + '月' + zh(a3[2]) + '號';
  var open = /打開|開|睇|看|月曆|黃曆|通勝|通書|\b(?:open|show|see|view)\b|calendar$/i.test(x) && !/幾多|幾號|咩日|初幾|what/i.test(x);
  var next = nextDay(at + 1, function (a) { var f = feastOn(a[0], a[1], a[2]); return f.some(function (w) { return /新年|清明|端午|中秋|重陽|冬至|除夕|元宵/.test(w); }); }), a4 = dateOf(next), nextName = feastOn(a4[0], a4[1], a4[2]).filter(function (w) { return /新年|清明|端午|中秋|重陽|冬至|除夕|元宵/.test(w); })[0];
  var luck = open && luckOf(a3[0], a3[1], a3[2]);
  if (luck) {                                    // 咕咕's page: the day, and what it is good for
    var soon = at === today && next && next - at < 8, part = function (w, c) { return (at === today ? (c ? '今天' : '今日') : at === today + 1 ? (c ? '明天' : '聽日') : a3[1] + '月' + a3[2] + (c ? '日' : '號')) + (c ? '是' : '係') + '農曆' + moonWords(o) + (special.length ? ',' + special.join('、') : '') + '。宜' + deedNames(luck.good, c) + (luck.name === '破' ? (c ? '。大事改天再做' : '。大事留返第二日做') : luck.bad.length ? ',忌' + deedNames(luck.bad, c) : '') + '。' + (soon ? (c ? '還有 ' : '仲有') + (c ? (next - at) + ' 天就是' : zh(next - at) + '日就係') + nextName + '。' : ''); };
    var page = reply(part(0, 0), (at === today ? 'Today' : a3[1] + '/' + a3[2]) + ' is day ' + o.d + ' of lunar month ' + o.m + (special.length ? ' (' + special.map(feastEN).join(', ') + ')' : '') + '. Good for ' + deedNames(luck.good, 2) + '.' + (luck.name === '破' ? ' Leave big things for another day.' : luck.bad.length ? ' Avoid ' + deedNames(luck.bad, 2) + '.' : '') + (soon ? ' ' + feastEN(nextName) + ' is in ' + (next - at) + ' days.' : ''), { action: { type: 'moon', year: a3[0], month: a3[1], day: a3[2] }, opened: true });
    page.written = punctuate(part(0, 1));
    return page;
  }
  return reply(word + '係農曆' + moonWords(o) + (special.length ? ',' + special.join('、') : '') + ',星期' + WEEK[new Date(at * 864e5).getUTCDay()] + '。' + (at === today && next ? '仲有' + zh(next - at) + '日就係' + nextName + '。' : ''),
    (at === today ? 'Today' : a3[1] + '/' + a3[2]) + ' is day ' + o.d + ' of lunar month ' + o.m + (special.length ? ' (' + special.map(feastEN).join(', ') + ')' : '') + '.' + (at === today && next ? ' ' + feastEN(nextName) + ' is in ' + (next - at) + ' days.' : ''),
    open ? { action: { type: 'moon', year: a3[0], month: a3[1] } } : { buttons: [OPEN_MOON] });
}
// The same answer as written Chinese.
function moonWritten(x) { return x.replace(/唔係/g, '不是').replace(/係呀/g, '對').replace(/係/g, '是').replace(/仲有/g, '還有').replace(/今日/g, '今天').replace(/聽日/g, '明天').replace(/出年/g, '明年').replace(/舊年/g, '去年').replace(/([一二三四五六七八九十\d])日(?=。|就)/g, '$1天').replace(/號/g, '日'); }
// One month for the calendar on screen.
function moonMonthJSON(y, m) {
  var first = dayNumber(y, m, 1), days = dayNumber(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - first, list = [];
  for (var d = 1; d <= days; d++) {
    var o = moonOf(y, m, d), f = feastOn(y, m, d), short = (f[0] || '').replace('農曆新年', '春節').replace(/節$/, '');
    list.push({ day: d, moon: o ? (o.d === 1 ? (o.leap ? '閏' : '') + MOON_MONTH[o.m] + '月' : moonDay(o.d)) : '', feast: short, whole: o ? '農曆' + moonWords(o) + (f.length ? ',' + f.join('、') : '') : '', en: o ? 'Lunar ' + o.m + '/' + o.d + (f.length ? ', ' + f.map(feastEN).join(', ') : '') : '', luck: luckRow(y, m, d) });
  }
  return JSON.stringify({ lead: new Date(first * 864e5).getUTCDay(), days: list });
}
// For Swift: the lunar day (1 to 30) of each of the next days, starting with the one given.
function lunarDaysJSON(y, m, d, count) { var n = dayNumber(y, m, d), list = []; for (var k = n; k < n + count; k++) { var o = moonOf2(k); list.push(o ? o.d : 0); } return JSON.stringify(list); }
