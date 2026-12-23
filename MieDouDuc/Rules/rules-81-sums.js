// Sums, measures and money
// ---------- sums ----------
// "八十四加二十", "84 蚊俾 20% 貼士", "一百二十蚊八折", "96 蚊三個人分". Only when the whole sentence is a sum.
function plainNumber(x) {
  if (typeof x === 'string' && x.charAt(0) === '~') return -plainNumber(x.slice(1));          // a number said as negative
  if (/^\d+(?:\.\d+)?$/.test(x)) return +x;
  var D = { 零: 0, 〇: 0, 一: 1, 二: 2, 兩: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }, U = { 十: 10, 百: 100, 千: 1000 };
  var p = x.split(/[點点]/), total = 0, part = 0, digit = null, last = 1, i, c;
  for (i = 0; i < p[0].length; i++) {
    c = p[0][i];
    if (c in D) { digit = digit != null && !/[十百千萬万零〇]/.test(p[0][i - 1]) ? digit * 10 + D[c] : D[c]; if (!D[c]) last = 10; }
    else if (c in U) { part += (digit == null ? 1 : digit) * U[c]; digit = null; last = U[c]; }
    else { total = (total + part + (digit || 0)) * 10000; part = 0; digit = null; last = 10000; }
  }
  // 一百二 is 120, but 一百零二 is 102
  total += part + (digit || 0) * (last >= 100 && digit != null && !/[零〇]/.test(p[0]) ? last / 10 : 1);
  if (p[1]) total += +('0.' + p[1].split('').map(function (q) { return D[q]; }).join(''));
  return total;
}

// ---------- kitchen and everyday measures ----------
// [what she may call it, kind, how many base units (gram, ml, cm), on screen, aloud in Cantonese, English]
var MEASURES = [
  ['公斤|千克|kilograms?|kilos?|kgs?', 'w', 1000, '公斤', '公斤', 'kg'], ['毫克|milligrams?|mg', 'w', 0.001, '毫克', '毫克', 'mg'], ['克|grams?|gm?s?', 'w', 1, '克', '克', 'g'],
  ['液體安士|液体盎司|液體盎司|液量盎司|fluid ounces?|fl\\.? ?oz', 'v', 29.5735, 'fl oz', '液體安士', 'fl oz'], ['安士|盎司|ounces?|oz', 'w', 28.3495, 'oz', '安士', 'oz'], ['磅|pounds?|lbs?', 'w', 453.592, '磅', '磅', 'lb'],
  ['市斤|斤|catt(?:y|ies)', 'w', 0, '斤', '斤', 'catty'], ['兩|两|taels?', 'w', 0, '兩', '兩', 'tael'],
  ['毫升|milliliters?|millilitres?|ml|cc', 'v', 1, 'ml', '毫升', 'ml'], ['公升|升|liters?|litres?|l', 'v', 1000, '升', '公升', 'L'], ['加侖|gallons?|gal', 'v', 3785.41, '加侖', '加侖', 'gallon'],
  ['量杯|杯|cups?', 'v', 236.588, '杯', '杯', 'cup'], ['湯匙|大匙|湯羹|tablespoons?|tbsps?', 'v', 14.7868, '湯匙', '湯羹', 'tbsp'], ['茶匙|小匙|茶羹|teaspoons?|tsps?', 'v', 4.92892, '茶匙', '茶羹', 'tsp'],
  ['公分|厘米|cm|centimeters?|centimetres?', 'l', 1, '公分', '公分', 'cm'], ['英里|咪|miles?|mi', 'l', 160934, '英里', '英里', 'mile'], ['公里|千米|kilometers?|kilometres?|km', 'l', 100000, '公里', '公里', 'km'], ['英寸|吋|寸|inch(?:es)?', 'l', 2.54, '吋', '吋', 'inch'],
  ['平方英尺|平方英呎|平方呎|平方尺|square feet|square foot|sq\\.? ?ft', 'a', 0.092903, '平方呎', '平方呎', 'sq ft'], ['平方米|平米|square meters?|square metres?|sq\\.? ?m', 'a', 1, '平方米', '平方米', 'sq m'], ['坪', 'a', 3.30579, '坪', '坪', 'ping'], ['英畝|英亩|acres?', 'a', 4046.86, '英畝', '英畝', 'acre'],
  ['秒鐘|秒|seconds?|secs?', 't', 1, '秒', '秒', 'seconds'], ['分鐘|分钟|minutes?|mins?', 't', 60, '分鐘', '分鐘', 'minutes'], ['個鐘頭|鐘頭|小時|小时|鐘|hours?|hrs?', 't', 3600, '小時', '個鐘', 'hours'], ['日|天|days?', 't', 86400, '天', '日', 'days'], ['星期|禮拜|礼拜|weeks?', 't', 604800, '星期', '個星期', 'weeks'],
  ['英尺|英呎|呎|尺|feet|foot|ft', 'l', 30.48, '呎', '呎', 'ft'], ['米|meters?|metres?', 'l', 100, '米', '米', 'm']
];
// What to tell her when she doesn't say into what: gram -> oz and pounds, oz -> gram, and so on.
var USUAL = { 'kg': ['lb'], 'mg': ['g'], 'g': ['oz', 'lb'], 'fl oz': ['ml'], 'oz': ['g'], 'lb': ['g', 'oz'], 'catty': ['lb', 'g'], 'tael': ['g', 'oz'], 'ml': ['cup', 'tbsp'], 'L': ['cup'], 'gallon': ['L'], 'cup': ['ml', 'tbsp'], 'tbsp': ['ml', 'tsp'], 'tsp': ['ml'], 'cm': ['inch'], 'mile': ['km'], 'km': ['mile'], 'inch': ['cm'], 'ft': ['cm'], 'm': ['ft'], 'sq ft': ['sq m'], 'sq m': ['sq ft'], 'ping': ['sq ft'], 'acre': ['sq ft'] };
function grams(m, mandarin) { return m[2] || (m[5] === 'catty' ? (mandarin ? 500 : 604.79) : (mandarin ? 50 : 37.8)); }       // Hong Kong and mainland weights differ
// The same sentence in written Chinese, for the screen.
function measureWritten(r) { r.written = r.say.replace(/即係/g, '是').replace(/係/g, '是').replace(/安士/g, '盎司').replace(/湯羹/g, '湯匙').replace(/茶羹/g, '茶匙').replace(/呢個是/g, '這是').replace(/嘅/g, '的').replace(/呢個要睇是咩材料/, '這要看是什麼材料').replace(/呢個/g, '這個').replace(/個鐘/g, '小時').replace(/([\d.]+) 日/g, '$1 天').replace(/個星期/g, '星期').replace(/試過先好買/, '試過再買').replace(/男裝/g, '男裝').replace(/唔/g, '不'); return r; }
function tidyMeasure(n) {
  var part = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']], whole = Math.floor(n + 0.03), rest = n - whole;
  return { n: n >= 100 ? String(Math.round(n)) : n >= 10 ? String(Math.round(n * 10) / 10) : String(Math.round(n * 100) / 100), frac: n < 12 && Math.abs(rest) > 0.04 ? (part.filter(function (p) { return Math.abs(p[0] - rest) < 0.035; })[0] || [])[1] : '', whole: whole };
}
function convert(text, ctx) {
  if (/\b(?:timer|remind|alarm)\b/i.test(String(text))) return null;
  var t = String(text || '').replace(/([二兩三四五六七八九十\d]+)分(?:之)?([一二兩三四五六七八九\d]+)(?=個|杯|磅|斤|茶|湯|公|安|量)/g, function (a, under, over) { return (plainNumber(over) / plainNumber(under)).toFixed(4); }).toLowerCase().replace(/[？?。！!]/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').replace(/\s+/g, ' ').trim(), mandarin = !!ctx && ctx.dialect === 'mandarin', m;
  if (/記低|寫低|記下|買|錢|蚊|\$|塊錢|提我|叫我|鬧鐘|減肥/.test(t)) return null;
  // oven and weather degrees: both scales named, or one scale and a question
  var deg = t.match(/(華氏|攝氏|华氏|摄氏)?\s*(-?\d+(?:\.\d+)?|[零一二兩两三四五六七八九十百]+)\s*(?:度|°|degrees?)?\s*(華氏|攝氏|华氏|摄氏|fahrenheit|celsius|centigrade|[cf])?(?![a-z])/), F = /華氏|华氏|fahrenheit|f/, C = /攝氏|摄氏|celsius|centigrade|c/;
  if (deg && (deg[1] || deg[3]) && /幾多|多少|等於|等于|即係|轉|換|转|换|\bto\b|\bin\b|=|華氏.*攝氏|攝氏.*華氏/.test(t) && /度|°|degree|華氏|攝氏|华氏|摄氏|fahrenheit|celsius/.test(t)) {
    var from = deg[1] || deg[3], d = /\d/.test(deg[2]) ? +deg[2] : plainNumber(deg[2]), isF = F.test(from), r = isF ? (d - 32) * 5 / 9 : d * 9 / 5 + 32; r = Math.round(r);
    return reply((isF ? '華氏 ' : '攝氏 ') + d + ' 度,即係' + (isF ? '攝氏 ' : '華氏 ') + r + ' 度。', d + (isF ? '°F' : '°C') + ' = ' + r + (isF ? '°C' : '°F') + '.', { pose: 'GoatNotes' });
  }
  var NUMBER = '(半|\\d+(?:\\.\\d+)?(?:\\s*\\/\\s*\\d+)?|[零一二兩两三四五六七八九十百千]+(?:點[零一二三四五六七八九]+)?|an?(?= ))';
  var find = function (s, start) {            // the measure at the start of s, longest name first
    var best = null;
    MEASURES.forEach(function (u) { var k = s.match(new RegExp((start ? '^\\s*(?:個|个)?\\s*' : '') + '(?:' + u[0].split('|').sort(function (a, b) { return b.length - a.length; }).map(function (w) { return /^[a-z]/.test(w) ? (start ? '' : '(?<![a-z])') + '(?:' + w + ')(?![a-z])' : w; }).join('|') + ')')); if (k && (!best || k.index < best.at || (k.index === best.at && k[0].length > best.len))) best = { u: u, at: k.index, len: k[0].length }; });
    return best;
  };
  var re = new RegExp(NUMBER, 'g'), hit = null;
  while (!hit && (m = re.exec(t))) {
    var tail = t.slice(m.index + m[0].length), x = find(tail, true);
    // "兩" is a number and a weight: "兩安士" and "四兩"
    if (!x && /^[兩两]$/.test(m[1].slice(-1)) && m[1].length > 1) { x = { u: MEASURES[7], at: 0, len: 0 }; m[1] = m[1].slice(0, -1); }
    if (x) hit = { n: m[1], u: x.u, rest: tail.slice(x.at + x.len), before: t.slice(0, m.index) };
  }
  if (!hit) {
    // "一安士有幾多克" is caught above; "磅轉公斤" without a number means one
    return null;
  }
  var n = hit.n === '半' ? 0.5 : /^an?$/.test(hit.n) ? 1 : /\//.test(hit.n) ? (+hit.n.split('/')[0]) / (+hit.n.split('/')[1]) : /\d/.test(hit.n) ? +hit.n : plainNumber(hit.n);
  if (/^\s*半/.test(hit.rest)) { n += 0.5; hit.rest = hit.rest.replace(/^\s*半/, ''); }
  if (!n || !isFinite(n)) return null;
  var asks = /幾多|幾(?=安士|盎司|克|磅|兩|斤|毫升|杯|湯|茶|公|吋|寸|呎|尺|米|英)|多少|等於|等于|即係|相當|轉|換|转|换|=|\b(?:to|into|in|convert|how (?:many|much))\b/.test(t), goal = find(hit.rest, false) || (/how (?:many|much)|幾多|多少/.test(hit.before) ? find(hit.before, false) : null);
  if (!asks && !(goal && goal.u !== hit.u)) return null;
  if (goal && goal.u === hit.u) goal = null;
  // "oz" of something liquid, asked against ml or cups
  var a = hit.u, b = goal && goal.u, FL = MEASURES[3];
  if (b && a[1] !== b[1]) { if (a[5] === 'oz' && b[1] === 'v') a = FL; else if (b[5] === 'oz' && a[1] === 'v') b = FL; }
  if (b && a[1] !== b[1]) {
    if ((a[1] === 'w' && b[1] === 'v') || (a[1] === 'v' && b[1] === 'w')) return reply('呢個要睇係咩材料。例如一杯水係 237 克,一杯麵粉大約 120 克。', 'Weight and volume depend on the food. A cup of water is 237 g; a cup of flour is about 120 g.', { pose: 'GoatNotes' });
    return null;
  }
  var size = function (u) { return u[1] === 'w' ? grams(u, mandarin) : u[2]; }, base = n * size(a), to = b ? [b] : (USUAL[a[5]] || []).map(function (k) { return MEASURES.filter(function (u) { return u[5] === k; })[0]; });
  if (!to.length) return null;
  if (a[1] === 't' && (/後|之後|前|提|叫|響|到|等|from now|later|in \d+/.test(t) || !b)) return null;
  var lead = tidyMeasure(n).n, out = to.map(function (u) { var q = tidyMeasure(base / size(u)); return { u: u, n: q.n, nice: q.frac ? (q.whole ? q.whole + ' ' : '') + q.frac : '' }; });
  var one = function (o) { return o.n + ' ' + o.u[4]; }, local = a[5] === 'catty' || a[5] === 'tael' || (b && (b[5] === 'catty' || b[5] === 'tael'));
  var kitchen = /^(?:cup|tbsp|tsp|oz|lb)$/, nice = out.length === 1 && out[0].nice && out[0].n.indexOf('.') >= 0 && kitchen.test(out[0].u[5]) ? ',大約 ' + out[0].nice + ' ' + out[0].u[4] : '';
  return reply(lead + ' ' + a[4] + '係 ' + out.map(one).join(',或者 ') + nice + '。' + (local ? (mandarin ? '呢個係內地嘅斤兩。' : '呢個係香港嘅斤兩。') : ''),
    lead + ' ' + a[5] + ' = ' + out.map(function (o) { return o.n + ' ' + o.u[5]; }).join(' = ') + '.', { pose: 'GoatNotes' });
}
// Women's shoes unless she says men's. Brands differ, so this is only a start.
function shoes(text) {
  var t = String(text || '').toLowerCase(); if (!/鞋|shoe/.test(t) || /買|提我|記低|邊度|附近/.test(t)) return null;
  var m = t.match(/(\d+(?:\.\d+)?|[一二兩三四五六七八九十]+)\s*(號半|號|号半|号|碼半|碼|码)?/); if (!m) return null;
  var n = (/\d/.test(m[1]) ? +m[1] : plainNumber(m[1])) + (/半/.test(m[2] || '') ? 0.5 : 0), men = /男|\bmen/.test(t), us, half = function (x) { return String(Math.round(x * 2) / 2); };
  if (!/幾多|多少|等於|即係|換|轉|係咩|\bto\b|\bin\b|歐碼|歐洲|美國|中國/.test(t)) return null;
  if (n >= 34 && n <= 48) us = n - (men ? 33 : 31); else if (n >= 215 && n <= 310) us = n / 10 - (men ? 18 : 17); else if (n >= 21.5 && n <= 31) us = n - (men ? 18 : 17); else if (n >= 4 && n <= 15) us = n; else return null;
  var who = men ? '男裝' : '女裝', w = men ? "Men's" : "Women's", cm = half(us + (men ? 18 : 17));
  return reply(who + '鞋,美國 ' + half(us) + ' 號,大約係歐洲 ' + half(us + (men ? 33 : 31)) + ' 碼,腳長 ' + cm + ' 公分。每個牌子唔同,試過先好買。', w + ' US ' + half(us) + ' = about EU ' + half(us + (men ? 33 : 31)) + ', ' + cm + ' cm. Brands differ.', { pose: 'GoatNotes' });
}

// ---------- money ----------
var MONEY = [['美金|美元|美刀|\\busd\\b|\\b(?:us )?dollars?\\b', 'USD', '美金', '美元'], ['人民幣|人民币|人仔|\\brmb\\b|\\bcny\\b|\\byuan\\b', 'CNY', '人民幣', '人民幣'], ['港幣|港币|港元|港紙|港纸|\\bhkd\\b|hong kong dollars?', 'HKD', '港幣', '港幣'], ['台幣|台币|新台幣|\\btwd\\b|\\bntd?\\b', 'TWD', '台幣', '台幣'],
  ['加幣|加币|加元|加拿大元|\\bcad\\b|canadian dollars?', 'CAD', '加幣', '加幣'], ['歐元|欧元|\\beuros?\\b|\\beur\\b', 'EUR', '歐元', '歐元'], ['英鎊|英镑|\\bgbp\\b|british pounds?', 'GBP', '英鎊', '英鎊'], ['日圓|日元|日圆|\\byen\\b|\\bjpy\\b', 'JPY', '日圓', '日圓'], ['澳幣|澳币|澳元|\\baud\\b', 'AUD', '澳幣', '澳幣'],
  ['新加坡幣|新加坡币|新加坡元|坡幣|坡币|新幣|新币|\\bsgd\\b|singapore dollars?', 'SGD', '新加坡幣', '新加坡幣']];
// An amount of US dollars and nothing else, said while the currency table is up: "五十蚊美金", "$50", "show me fifty dollars". Null for anything else.
function dollarsSaid(text) {
  var t = String(text || '').toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/[。.？?！!，,\s]+$/, '').trim(), was;
  do { was = t; t = t.replace(/^(?:let'?s (?:see|try)(?: this)?(?: as)?|can (?:i|you) (?:see|show)(?: me)?|show(?: me)?|see|what about|how about|what if(?: it'?s)?|make (?:it|that)|change (?:it |this )?to|convert|try|us|um+|uh+|睇睇|睇下|看看|看一下|換|换|改做|改成|變做|变成|如果係|如果是|如果|我想睇|我想看|咁|那)\s*/, '').replace(/\s*(?:呢|呀|啊|啦|please)$/, ''); } while (t !== was);
  var UNIT = '(?:\\s*(?:蚊|塊錢|塊|块钱|块|元))?\\s*(?:美金|美元|美刀|u\\.?s\\.?(?:\\s*(?:dollars?|d))?|dollars?|bucks?)|\\s*(?:蚊|塊錢|塊|块钱|块)';
  var m = t.match(new RegExp('^(\\$|＄|美金|usd)?\\s*(\\d+(?:\\.\\d+)?|[零一二兩两三四五六七八九十百千萬万]+|(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a|hundred|thousand)[\\s-]*)+)(' + UNIT + ')?$'));
  if (!m || !(m[1] || m[3])) return null;
  var n = /^[a-z]/.test(m[2]) ? englishNumber(m[2]) : plainNumber(m[2]);
  return n > 0 && n < 1e9 ? n : null;
}
function englishNumber(words) {
  var N = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }, total = 0, part = 0;
  words.split(/[\s-]+/).filter(Boolean).forEach(function (w) { if (w === 'hundred') part = (part || 1) * 100; else if (w === 'thousand') { total += (part || 1) * 1000; part = 0; } else part += N[w]; });
  return total + part;
}
function money(text) {
  var t = String(text || '').toLowerCase().replace(/(\d),(?=\d{3})/g, '$1'), found = [];
  if (/記低|寫低|提我|叫我|過數|匯俾|轉賬|轉錢/.test(t)) return null;
  // "Hong Kong dollars" is not also US dollars. Blanked with spaces, so where each word sits stays the same.
  var plain = t.replace(/(?:hong kong|canadian|singapore|australian) dollars?/g, function (w) { return w.replace(/./g, ' '); });
  MONEY.forEach(function (c) { var m = (c[1] === 'USD' ? plain : t).match(new RegExp(c[0])); if (m) found.push({ c: c, at: m.index }); });
  found.sort(function (a, b) { return a.at - b.at; });
  var asks = /幾多|多少|等於|等于|即係|換|换|兌|兑|匯率|汇率|\bto\b|\binto\b|\bin\b|\brate\b|=/.test(t);
  // "what is the conversion for euros", "how much is a euro", but not "where can I exchange euros"
  if (!/\bwhere\b/.test(t) && /\bconver(?:t|sion)|\bexchange\b|\bcurrency\b|\bhow much (?:is|are)\b|\bworth\b|\bvalue of\b/.test(t)) asks = true;
  var alone = found.length && new RegExp('^\\s*(?:' + found[0].c[0] + ')\\s*[？?。]?\\s*$').test(t);
  if (!found.length || !(asks || alone)) return null;
  var m = t.match(/(\d+(?:\.\d+)?)\s*(萬|万|千|百)?|([零一二兩两三四五六七八九十百千萬万]+)(?=\s*(?:蚊|元|塊|块|個|美|人|港|台|加|歐|欧|英|日|澳|rmb|usd|hkd))/), n = !m ? 1 : m[1] ? +m[1] * ({ 萬: 10000, 万: 10000, 千: 1000, 百: 100 }[m[2]] || 1) : plainNumber(m[3]);
  if (!n) return null;
  var from = found[0].c, to = found[1] && found[1].c;
  // "一百蚊換人民幣": her dollars are American
  if (!to && /(?:蚊|塊|块|\$)/.test(t) && from[1] !== 'USD' && t.search(/蚊|塊|块|\$/) < found[0].at) { to = from; from = MONEY[0]; }
  // Her rule: always what 1 US dollar buys, unless she asks the other way (an amount of it, or "歐元換美金").
  if (!to && !m && from[1] !== 'USD') { to = from; from = MONEY[0]; }
  if (!to) to = from[1] === 'USD' ? MONEY[1] : MONEY[0];
  return reply('等等,我睇下今日嘅匯率。', 'Checking today\'s rate.', { action: { type: 'money', amount: n, from: from[1], to: to[1] }, pose: 'GoatNotes' });
}
// { amount, from, to, rate, mandarin, month, day, brief } in, his words out. month and day only for a saved rate from an earlier day.
// brief: the currency screen, where he says just the one conversion (the table under it has the rest).
function moneyJSON(json) {
  var q = JSON.parse(json), name = function (code, j) { return MONEY.filter(function (c) { return c[1] === code; })[0][2 + j]; }, sum1 = q.amount * q.rate, show = function (x) { return x >= 1000 ? String(Math.round(x)) : String(Math.round(x * 100) / 100); };
  var small = q.rate >= 0.1 ? String(Math.round(q.rate * 100) / 100) : String(Math.round(q.rate * 10000) / 10000), lead = function (j) { return show(q.amount) + ' ' + name(q.from, j) + (j ? '大約是 ' : '大約係 ') + show(sum1) + ' ' + name(q.to, j) + '。'; };
  var old = q.month ? q.month + '月' + q.day + '號' : '', one = q.amount === 1 ? '' : ',1 兌 ' + small;
  var yue = lead(0) + (old ? '呢個係 ' + old + '嘅匯率' + one + '。' : q.amount === 1 ? '' : '今日匯率係 1 兌 ' + small + '。') + '銀行同找換店會少少唔同。', zh = lead(1) + (old ? '這是 ' + old + '的匯率' + one + '。' : q.amount === 1 ? '' : '今天匯率是 1 兌 ' + small + '。') + '銀行和換錢店會有一點不同。';
  if (q.brief) {
    var one1 = function (j) { return show(q.amount) + ' ' + name(q.from, j) + '等於 ' + show(sum1) + ' ' + name(q.to, j) + '。'; };
    yue = one1(0) + (old ? '呢個係 ' + old + '嘅匯率。' : ''); zh = one1(1) + (old ? '這是 ' + old + '的匯率。' : '');
  }
  return JSON.stringify({ say: punctuate(q.mandarin ? zh : yue), show: punctuate(zh), en: show(q.amount) + ' ' + q.from + ' = about ' + show(sum1) + ' ' + q.to + ' (1 = ' + small + ').' + (old ? ' Saved rate from ' + q.month + '/' + q.day + '.' : '') + ' Banks charge a little more.', icon: 'dollarsign.circle', buttons: [] });
}
function tidyNumber(n) { return String(Math.round(n * 100) / 100); }
function sum(text) {
  var NUM = '(~?\\d+(?:\\.\\d+)?|~?[零〇一二兩两三四五六七八九十百千萬万]+(?:[點点][零〇一二三四五六七八九]+)?)', UNIT = '(?:蚊|元|塊錢|塊|块钱|块|dollars?|bucks?)?';
  text = String(text || '').replace(/\bdivided by\b/ig, '÷').replace(/\b(?:times|multiplied by)\b/ig, '×').replace(/\bplus\b/ig, '+').replace(/\bminus\b/ig, '-').replace(/^\s*(?:what(?:'s| is) )/i, '');
  // change: "五十六蚊,俾一百蚊,找幾多"
  var ch = text.replace(/[\s，,。？?]/g, '').match(new RegExp('^(?:買嘢|買餸|買菜|埋單|總共|一共|要)*' + NUM + UNIT + '(?:俾|畀|給|给|付)(?:咗|了)?' + NUM + UNIT + '(?:要|應該)?(?:找|找返|找番|找回)'));
  if (ch) { var paid = plainNumber(ch[2]), cost = plainNumber(ch[1]); if (paid >= cost) return reply('找返 ' + tidyNumber(paid - cost) + '。', 'Change: ' + tidyNumber(paid) + ' - ' + tidyNumber(cost) + ' = ' + tidyNumber(paid - cost) + '.'); }
  var s = String(text || '').toLowerCase().replace(/[，,](?=\d{3})/g, '').replace(/[\s，,。？?！!$＄]/g, '').replace(/^(?:都都|幫我|帮我|請|请|唔該|計下|計計|計一下|算一下|算算|計|计下|计|算)+/, '').replace(/(?:即係|等於|等于|係|是|=|總共|一共|總共係|有)*(?:幾多錢?|几多钱?|多少錢?|多少钱?|幾錢|几钱)?(?:呀|啊|呢)?$/, '');
  s = s.replace(/^-(?=[\d零〇一二兩两三四五六七八九十百千])/, '~').replace(/(?:負|负|negative)(?=[\d零〇一二兩两三四五六七八九十百千])/g, '~');          // minus five, 負五, negative 5
  var m, a, b, r;
  var pct = function (x) { return /^[\d.]+[%％]$/.test(x) ? parseFloat(x) : plainNumber(x.replace(/^百分之/, '').replace(/[%％]$/, '')); }, PCT = '(百分之[零一二兩两三四五六七八九十]+|百分之[\\d.]+|[\\d.]+[%％]|[一二兩两三四五六七八九十]+[%％])';
  if ((m = s.match(new RegExp('^' + NUM + '(?:個|个)?人(?:分|夾|平分|夹)' + NUM + UNIT + '(?:每人)?$')))) { a = plainNumber(m[2]); b = plainNumber(m[1]); if (b) return reply('每人 ' + tidyNumber(a / b) + '。', tidyNumber(a) + ' split ' + b + ' ways = ' + tidyNumber(a / b) + ' each.'); }
  // "15% 小費幾多" with no bill: "15" is the percent, not a bill of 1 with a 5% tip. Ask for the bill.
  var tipOnly = new RegExp('^' + PCT + '(?:嘅|的)?(?:貼士|贴士|小費|小费|tips?)$');
  if ((m = s.match(new RegExp('^' + NUM + '(' + UNIT + '(?:加|俾|畀|給|给|有|要俾)?)' + PCT + '(?:嘅|的)?(?:貼士|贴士|小費|小费|tips?)$'))) && !m[2] && /^\d/.test(m[1]) && /^\d/.test(m[3]) && tipOnly.test(s)) m = null;
  if (!m && tipOnly.test(s)) { r = reply('張單幾多錢呀?你可以咁講:八十蚊俾百分之十五貼士。', 'Asks how much the bill is. Say it like: 80 dollars, 15% tip.'); r.written = punctuate('帳單多少錢呢?你可以這樣說:八十塊給百分之十五小費。'); return r; }
  if (m) {
    a = plainNumber(m[1]); r = a * pct(m[3]) / 100;
    return reply('貼士係 ' + tidyNumber(r) + ',一共 ' + tidyNumber(a + r) + '。', 'Tip ' + tidyNumber(r) + ', total ' + tidyNumber(a + r) + '.');
  }
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:嘅|的)' + PCT + '$')))) { a = plainNumber(m[1]); r = a * pct(m[2]) / 100; return reply(tidyNumber(a) + ' 嘅 ' + pct(m[2]) + '% 係 ' + tidyNumber(r) + '。', pct(m[2]) + '% of ' + tidyNumber(a) + ' = ' + tidyNumber(r) + '.'); }
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:打)?([一二三四五六七八九]{1,2}|\\d{1,2})折$')))) {
    b = /^\d+$/.test(m[2]) ? m[2] : m[2].split('').map(function (q) { return plainNumber(q); }).join(''); a = plainNumber(m[1]); r = a * +('0.' + b);
    return reply('打完折係 ' + tidyNumber(r) + ',慳咗 ' + tidyNumber(a - r) + '。', 'After the discount: ' + tidyNumber(r) + '. Saves ' + tidyNumber(a - r) + '.');
  }
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:分俾|分給|分给)?' + NUM + '(?:個|个)?人(?:分|夾|平分)?(?:每人|一個人|一个人)?$')))) {
    a = plainNumber(m[1]); b = plainNumber(m[2]); if (!b) return null;
    return reply('每人 ' + tidyNumber(a / b) + '。', tidyNumber(a) + ' split ' + b + ' ways = ' + tidyNumber(a / b) + ' each.');
  }
  var OP = '(加埋|加|減|减|乘以|乘|除以|除|\\+|-|−|×|x|\\*|÷|/)';
  if (!new RegExp('^' + NUM + UNIT + '(?:' + OP + NUM + UNIT + ')+$').test(s)) return null;
  var t = s.match(new RegExp(NUM + '|' + OP, 'g')).map(function (q) {
    return { 加埋: '+', 加: '+', 減: '-', 减: '-', '−': '-', 乘以: '×', 乘: '×', x: '×', '*': '×', 除以: '÷', 除: '÷', '/': '÷' }[q] || (/^[+\-×÷]$/.test(q) ? q : plainNumber(q));
  }), shown = t.map(function (q) { return typeof q === 'number' ? tidyNumber(q) : q; }).join(' '), i;
  for (i = 1; i < t.length; i += 2) if (t[i] === '×' || t[i] === '÷') {
    if (t[i] === '÷' && !t[i + 1]) return reply('唔可以除以零。', 'Cannot divide by zero.');
    t.splice(i - 1, 3, t[i] === '×' ? t[i - 1] * t[i + 1] : t[i - 1] / t[i + 1]); i -= 2;
  }
  r = t[0]; for (i = 1; i < t.length; i += 2) r = t[i] === '+' ? r + t[i + 1] : r - t[i + 1];
  var words = shown.replace(/\+/g, '加').replace(/ - /g, ' 減 ').replace(/×/g, '乘').replace(/÷/g, '除以');
  return reply(words + ' 等於 ' + tidyNumber(r) + '。', shown + ' = ' + tidyNumber(r));
}

var EVERY_N = /每(?:隔)?\s*(?:[二兩三四六八十\d]+|幾)\s*個?\s*(?:鐘|小時|鐘頭)|隔(?:一)?[日天]|\bevery (?:\d+|two|three|four|six|eight|twelve) hours?\b|\bevery other day\b/i;
// Danger first, before anything she was in the middle of.
// She says she wants to die. No forms, no search: someone to talk to, now.
var DESPAIR = /自殺|(?:唔想|不想)(?:活|生存|做人)|^(?:我)?(?:好|真係|真的)?(?:想死|想去死)(?:呀|喇|了|啊)?$|想結束(?:自己)?(?:嘅|的)?(?:生命|條命)|want to die|kill myself|end my life|don'?t want to (?:live|be alive)|suicid/i;
function despair() {
  return reply('聽到你咁講,我好擔心你。你而家安唔安全?打九八八,有人會聽你講。如果有即時危險,打九一一。', 'That worries me. Are you safe right now? Call 988 to talk with someone. In immediate danger, call 911.', { pose: 'GoatListening', buttons: [{ label: '📞 打 988', text: '打九八八' }, { label: '📞 打 911', text: '打九一一' }] });
}
function sos(said) {
  var x = String(said || '');
  // Fire, smoke or gas: out of the building, never "sit down".
  if (/火燭|着火|著火|失火|起火|燒(?:着|著)|冒煙|煙火|煤氣|瓦斯|救火|\bfire\b|\bsmoke\b|\bgas\b/i.test(x)) return reply('即刻出去,唔好搭𨋢。出到去打九一一!', 'Get outside now, no elevator. Then call 911.', { buttons: [{ label: '📞 打 911', text: '打九一一' }], action: null });
  if (/有賊|小偷|爆竊|入屋|搶劫|打劫|burglar|break(?:ing)? in|robbed/i.test(x)) return reply('去安全嘅地方,即刻打九一一!', 'Get somewhere safe and call 911 now.', { buttons: [{ label: '📞 打 911', text: '打九一一' }], action: null });
  // Stroke, chest pain, someone else collapsed or not breathing: call 911 now. "Sit down" is only for her own dizziness or a fall.
  if (/中風|心口.{0,3}(?:痛|翳|壓)|心臟|呼吸唔到|唔夠氣|唞唔到氣|抖唔到氣|喘(?:唔|不)|半邊身|嘴歪|口歪|講唔到嘢|叫(?:唔|不)醒|(?:冇|沒有?|無)反應|昏迷|stroke|chest pain|heart attack|can'?t breathe|not breathing|unconscious/i.test(x) ||
      /(?:阿媽|媽媽|老公|老婆|阿爸|爸爸|佢|個仔|個女|孫|朋友|老伴|有人|someone|my (?:husband|wife|mom|mother|dad|father|friend)).{0,4}(?:暈|跌|倒|昏|faint|fell|collapsed)/i.test(x))
    return reply('即刻打九一一!講清楚你喺邊度。', 'Please call 911 now. Say where you are.', { buttons: [{ label: '📞 打 911', text: '打九一一' }, { label: '👤 打俾屋企人', text: '打電話' }], action: null });
  return reply('即刻坐低。如果好辛苦,或者越嚟越差,就打九一一!', 'Sit down now. If it is bad or getting worse, call 911.', { buttons: [{ label: '📞 打 911', text: '打九一一' }, { label: '👤 打俾屋企人', text: '打電話' }], action: null });
}
function scam() { return reply('小心,可能係呃人!唔好過錢,唔好講密碼,唔好撳條 link。收線先,再問屋企人。', 'Careful, this may be a scam. Send no money, share no passwords or codes, press no links. Hang up and ask family.', { buttons: [{ label: '👤 打俾屋企人', text: '打電話' }] }); }
