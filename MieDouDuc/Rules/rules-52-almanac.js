// Good days and bad days (the almanac)
// ---------- good and bad days ----------
// The twelve day officers (建除十二神), worked out from the date: each day is named by how far its branch is from the branch of its solar month.
// What each one is good or bad for differs between almanacs. Only what several of them agree on is here; the rest is left out.
// Seeing a doctor, operations and funerals are left out on purpose: nobody should wait for a lucky day for those.
var OFFICERS = [
  ['建', 'travel,sign', 'build'], ['除', 'clean', 'move,wed'], ['滿', 'move,wed,pray', ''], ['平', 'wed', ''], ['定', 'wed,sign,pray', 'travel'], ['執', 'wed,build,pray', 'move,travel'],
  ['破', 'clean', 'move,wed,open,travel,build,sign'], ['危', 'pray', 'move,wed,travel'], ['成', 'move,wed,open,travel,build,sign', ''], ['收', 'wed', 'travel'], ['開', 'move,wed,open,travel,build,pray', ''], ['閉', 'pray', 'wed,open,travel']
];
// [spoken, written, English, the words she may use]
var DEEDS = {
  move: ['搬屋', '搬家', 'moving', /搬(?:屋|家|遷)|入伙|入宅|喬遷|\bmov(?:e|ing)\b(?! (?:the|my|it) )/i], wed: ['結婚', '結婚', 'a wedding', /結婚|嫁娶|婚禮|擺酒|註冊結|\b(?:wedding|marry|married)\b/i],
  open: ['開張', '開張', 'opening a business', /開張|開市|開舖|開鋪|開業|做生意|open(?:ing)? (?:a |the |my )?(?:shop|store|business)/i], travel: ['出遠門', '出遠門', 'a trip', /出遠門|出行|遠行|旅行|旅遊|去玩|\b(?:trip|travel(?:l?ing)?)\b/i],
  build: ['裝修', '裝修', 'renovating', /裝修|動土|起屋|翻新|\brenovat/i], sign: ['簽約', '簽約', 'signing papers', /簽(?:約|合同|合約|名|紙|lease)|買(?:樓|屋|房|車)|\bsign(?:ing)?\b|buy(?:ing)? a (?:house|home|car)/i],
  pray: ['拜神', '拜神', 'worship', /拜神|祭祀|還神|祈福|上香|拜祖先|\b(?:pray|worship)/i], clean: ['大掃除', '大掃除', 'a big clean', /大?掃除|大掃|清潔間屋|\bclean(?:ing)?\b/i]
};
var BRANCH_BEASTS = '鼠牛虎兔龍蛇馬羊猴雞狗豬', BEASTS_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
// { name, good: [deeds], bad: [deeds], clash: 0-11 } for an ordinary date. null outside the table.
function luckOf(y, m, d) {
  var terms = TERM_DAYS[y]; if (!terms) return null;
  var branch = ((dayNumber(y, m, d) - dayNumber(2026, 12, 16)) % 12 + 12) % 12;       // December 16, 2026 is a 子 day (甲子)
  var month = (d >= +terms.substr((m - 1) * 4, 2) ? m : m + 11) % 12;                // the solar month starts on its first term, not on the 1st
  var row = OFFICERS[(branch - month + 12) % 12], list = function (s) { return s ? s.split(',') : []; };
  return { name: row[0], good: list(row[1]), bad: list(row[2]), clash: (branch + 6) % 12 };
}
function deedNames(keys, i) { return keys.map(function (k) { return DEEDS[k][i]; }).join(i === 2 ? ', ' : '、'); }
function luckDate(n, today) { var a = dateOf(n), w = new Date(n * 864e5).getUTCDay(); return [n === today ? '今日' : n === today + 1 ? '聽日' : zh(a[1]) + '月' + zh(a[2]) + '號星期' + WEEK[w], n === today ? '今天' : n === today + 1 ? '明天' : a[1] + '月' + a[2] + '日星期' + WEEK[w], n === today ? 'today' : WEEK_EN[w] + ' ' + a[1] + '/' + a[2]]; }
function luckyDays(deed, from, until, weekend) {
  var list = [];
  for (var n = from; n < until && list.length < 3; n++) { var a = dateOf(n), l = luckOf(a[0], a[1], a[2]), w = new Date(n * 864e5).getUTCDay(); if (l && l.good.indexOf(deed) >= 0 && (!weekend || w === 0 || w === 6)) list.push(n); }
  return list;
}
function almanacTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, ''), m;
  if (x.length > 40 || /提(?:醒)?(?:下|返)?我|記低|記住|remind|鬧鐘|叫我|上網|google|youtube|新聞|歌/i.test(x)) return null;
  var lucky = /宜|忌(?!廉)|吉日|好日子|(?:揀|擇|睇)(?:個|下)?(?:好)?日(?:子)?(?!本|頭)|黃道|\b(?:lucky|auspicious|good|best) (?:day|date)s?\b/i.test(x), when = /邊日|邊一日|幾時|幾號|咩日子|什麼時候|哪天|哪一天|哪日|幾多號|when|which day|what day|best day/i.test(x);
  if (/便宜|相宜|適宜溫度|宜家|宜得/.test(x) && !/宜忌|吉日|好日子/.test(x)) return null;
  var deed = Object.keys(DEEDS).filter(function (k) { return DEEDS[k][3].test(x); })[0] || '', suits = /適(?:唔適)?合|啱唔啱|啱(?:唔)?啱?|好唔好|好不好|(?:邊日|邊一日|幾時|幾號|什麼時候|哪天|哪一天).{0,8}(?:好|啱)/.test(x);
  if (!lucky && !(deed && suits)) return null;
  if (!deed && /睇醫生|看醫生|手術|開刀|入院|覆診|打針|食藥|化療|doctor|surgery/i.test(x)) { var dr = reply('睇醫生唔使揀日子,照醫生約嘅時間去就啱。', "No lucky day needed for the doctor: go when the appointment is."); dr.written = punctuate('看醫生不用挑日子,按醫生約的時間去就好。'); return dr; }
  var now = new Date(ctx.now), today = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate()), at = null, r;
  var day = pieces(x, DAYS);
  if (/今日|今天|today/i.test(x)) at = today;
  else if (/\btomorrow\b/i.test(x)) at = today + 1;
  else if (day.length) { var probe = noted('嘢', day[0], '', Object.assign({}, ctx, { lunar: true })), due = probe.action && probe.action.due; if (due) { var q = new Date(due); at = dayNumber(q.getFullYear(), q.getMonth() + 1, q.getDate()); } }
  // "邊日搬屋好?", "下個月結婚嘅好日子"
  if (deed && (at === null || (when && !/今日|今天|聽日|明天|today|tomorrow/i.test(x)))) {
    var from = now.getHours() < 12 ? today : today + 1, until = today + 120, weekend = /週末|周末|星期六|禮拜六|星期日|禮拜日|weekend/i.test(x), y = now.getFullYear(), mo = now.getMonth() + 1, named = '';
    if (/下個?月|next month/i.test(x)) { mo++; named = '下個月'; } else if ((m = x.match(/(十[一二]?|[一二三四五六七八九]|\d{1,2})月/))) { var mm = /\d/.test(m[1]) ? +m[1] : num(m[1]); if (mm < mo) y++; mo = mm; named = zh(mm) + '月'; }
    if (mo > 12) { mo = 1; y++; }
    if (named) { from = Math.max(from, dayNumber(y, mo, 1)); until = mo === 12 ? dayNumber(y + 1, 1, 1) : dayNumber(y, mo + 1, 1); }
    var days = luckyDays(deed, from, until, weekend), who = DEEDS[deed];
    if (!days.length && named) { days = luckyDays(deed, until, until + 120, weekend); }
    if (!days.length) return null;
    var first = dateOf(days[0]), words = days.map(function (n) { return luckDate(n, today); }), missed = named && days[0] >= until;
    r = reply((missed ? named + '冇啱嘅日子。' : '') + who[0] + '嘅好日子有' + words.map(function (w) { return w[0]; }).join('、') + '。', (missed ? 'None that month. ' : '') + 'Good days for ' + who[2] + ': ' + words.map(function (w) { return w[2]; }).join(', ') + '.', { action: { type: 'moon', year: first[0], month: first[1], day: first[2], want: deed } });
    r.written = punctuate((missed ? named + '沒有合適的日子。' : '') + '適合' + who[1] + '的好日子:' + words.map(function (w) { return w[1]; }).join('、') + '。');
    return r;
  }
  if (at === null) at = today;
  var a = dateOf(at), luck = luckOf(a[0], a[1], a[2]); if (!luck) return null;
  var name = luckDate(at, today), moon = { type: 'moon', year: a[0], month: a[1], day: a[2], want: deed }, web = { buttons: [{ label: '🔎 上網看通勝', text: '上網搵' + a[0] + '年' + a[1] + '月' + a[2] + '日通勝宜忌', en: 'Full almanac online' }], action: moon };
  if (deed) {
    var good = luck.good.indexOf(deed) >= 0, bad = luck.bad.indexOf(deed) >= 0, next = good ? [] : luckyDays(deed, at + 1, at + 120), then = next.length ? luckDate(next[0], today) : null, w2 = DEEDS[deed];
    r = reply(name[0] + (good ? '宜' + w2[0] + ',係好日子。' : bad ? '唔係咁啱' + w2[0] + '。' : w2[0] + '都可以,不過唔係特別好嘅日子。') + (then ? '下個好日子係' + then[0] + '。' : ''), name[2].charAt(0).toUpperCase() + name[2].slice(1) + (good ? ' is a good day for ' : bad ? ' is not a good day for ' : ' is an ordinary day for ') + w2[2] + '.' + (then ? ' The next good one: ' + then[2] + '.' : ''), web);
    r.written = punctuate(name[1] + (good ? '宜' + w2[1] + ',是好日子。' : bad ? '不太適合' + w2[1] + '。' : w2[1] + '也可以,不過不是特別好的日子。') + (then ? '下一個好日子是' + then[1] + '。' : ''));
    return r;
  }
  var big = luck.name === '破';
  r = reply(name[0] + '宜' + deedNames(luck.good, 0) + '。' + (big ? '大事留返第二日做。' : luck.bad.length ? '忌' + deedNames(luck.bad, 0) + '。' : ''), name[2].charAt(0).toUpperCase() + name[2].slice(1) + ': good for ' + deedNames(luck.good, 2) + '.' + (big ? ' Leave big things for another day.' : luck.bad.length ? ' Avoid ' + deedNames(luck.bad, 2) + '.' : ''), web);
  r.written = punctuate(name[1] + '宜' + deedNames(luck.good, 1) + '。' + (big ? '大事改天再做。' : luck.bad.length ? '忌' + deedNames(luck.bad, 1) + '。' : ''));
  return r;
}
// ---------- the 24 solar terms, and which animal a day clashes with ----------
// What families traditionally eat or do. Customs only, never advice about health.
var TERM_WAYS = {
  小寒: ['食糯米飯', 'eat sticky rice'], 大寒: ['大掃除,準備過年', 'clean the house and get ready for New Year'], 立春: ['食春卷', 'eat spring rolls'], 雨水: ['煲湯、食粥', 'have soup and congee'], 驚蟄: ['食梨', 'eat pears'], 春分: ['食春菜、豎雞蛋', 'eat spring greens and stand an egg on its end'],
  清明: ['掃墓、食青團', 'visit the graves and eat green rice balls'], 穀雨: ['飲新茶', "drink the new season's tea"], 立夏: ['食雞蛋', 'eat eggs'], 小滿: ['食苦瓜', 'eat bitter melon'], 芒種: ['食青梅', 'eat green plums'], 夏至: ['食麵、食荔枝', 'eat noodles and lychees'],
  小暑: ['食蓮藕', 'eat lotus root'], 大暑: ['食仙草、食荔枝', 'eat grass jelly and lychees'], 立秋: ['食西瓜', 'eat watermelon'], 處暑: ['食鴨', 'eat duck'], 白露: ['食龍眼', 'eat longans'], 秋分: ['食秋菜、食湯圓', 'eat autumn greens and tangyuan'],
  寒露: ['行山、食芝麻', 'go up a hill and eat sesame'], 霜降: ['食柿子', 'eat persimmons'], 立冬: ['食餃子', 'eat dumplings'], 小雪: ['食糍粑', 'eat rice cakes'], 大雪: ['煲湯、食羊肉', 'have soup and lamb'], 冬至: ['一家人食飯、食湯圓', 'have a family dinner and eat tangyuan']
};
function writtenWays(x) { return x.replace(/食/g, '吃').replace(/飲/g, '喝').replace(/煲湯/g, '煮湯').replace(/行山/g, '爬山'); }
// The term a day falls in, and the next one: { name, on: is it the day itself, next, nextDay }
function termAround(n) {
  var a = dateOf(n), name = '', next = '', k, b;
  for (k = n; k > n - 20 && !name; k--) { b = dateOf(k); name = termOn(b[0], b[1], b[2]); }
  for (k = n + 1; k < n + 20 && !next; k++) { b = dateOf(k); next = termOn(b[0], b[1], b[2]); }
  return name && next ? { name: name, on: termOn(a[0], a[1], a[2]) === name, next: next, nextDay: k - 1 } : null;
}
function termTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, ''), now = new Date(ctx.now), today = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate()), r;
  if (x.length > 45 || /提(?:醒)?(?:下|返)?我|記低|記住|remind|鬧鐘|叫我|上網|google|youtube|食譜|天氣|weather/i.test(x)) return null;
  var said = /節氣|节气|solar term/i.test(x), ways = /食(?:啲|返)?(?:咩|乜)|吃(?:點|些)?什麼|吃啥|做(?:啲)?(?:咩|乜|什麼)|習俗|傳統|點過|怎麼過|怎樣過|係咩|是什麼|what.*(?:eat|do|is)|custom/i.test(x);
  var name = TERMS.filter(function (t) { return x.indexOf(t) >= 0 || (TERMS_EN[t].length > 8 && x.toLowerCase().indexOf(TERMS_EN[t].toLowerCase()) >= 0); })[0];
  if (name && (ways || said) && !/幾時|幾號|邊日|when/i.test(x)) {
    var day = nextDay(today, function (a) { return termOn(a[0], a[1], a[2]) === name; }); if (!day) return null;
    var d = luckDate(day, today), w = TERM_WAYS[name], a1 = dateOf(day);
    r = reply(name + '係' + d[0] + '。傳統會' + w[0] + '。', TERMS_EN[name] + ' is ' + d[2] + '. By tradition, people ' + w[1] + '.', { action: { type: 'moon', year: a1[0], month: a1[1], day: a1[2], want: '' } });
    r.written = punctuate(name + '是' + d[1] + '。傳統會' + writtenWays(w[0]) + '。');
    return r;
  }
  if (!said) return null;
  var t = termAround(today); if (!t) return null;
  var nd = luckDate(t.nextDay, today), a2 = dateOf(t.nextDay), later = /下個|下一個|next/i.test(x), w2 = TERM_WAYS[t.next];
  r = reply((later ? '下個節氣係' : t.on ? '今日係' + t.name + '節氣。下個係' : '而家係' + t.name + '節氣。下個係') + t.next + ',' + nd[0] + '。傳統會' + w2[0] + '。', (later ? '' : (t.on ? 'Today is ' : 'It is the time of ') + TERMS_EN[t.name] + '. ') + 'Next: ' + TERMS_EN[t.next] + ', ' + nd[2] + '. By tradition, people ' + w2[1] + '.', { action: { type: 'moon', year: a2[0], month: a2[1], day: a2[2], want: '' } });
  r.written = punctuate((later ? '下一個節氣是' : (t.on ? '今天是' : '現在是') + t.name + '節氣。下一個是') + t.next + ',' + nd[1] + '。傳統會' + writtenWays(w2[0]) + '。');
  return r;
}
// "今日沖咩生肖?", "聽日沖唔沖屬狗?"
function clashTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[衝冲]/g, '沖').replace(/充(?=咩|乜|什麼|生肖|唔充)/g, '沖');
  if (x.length > 30 || /沖(?:涼|茶|奶|水|廁|相|印|洗|杯|個)|咖啡|奶|茶|提(?:醒)?我|記低/.test(x) || !(/沖(?:咩|乜|什麼|邊|哪|生肖|唔沖|不沖)|相沖|沖.{0,3}(?:生肖|屬)|屬.{1,4}沖/.test(x) || /^(?:今日|今天|聽日|明天).{0,4}沖(?:嗎)?$/.test(x) || /zodiac.*clash|clash.*(?:zodiac|today|tomorrow)/i.test(x))) return null;
  var now = new Date(ctx.now), at = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate()), today = at, day = pieces(x, DAYS);
  if (/\btomorrow\b/i.test(x)) at++;
  else if (day.length && !/今日|今天/.test(x)) { var probe = noted('嘢', day[0], '', Object.assign({}, ctx, { lunar: true })), due = probe.action && probe.action.due; if (due) { var q = new Date(due); at = dayNumber(q.getFullYear(), q.getMonth() + 1, q.getDate()); } }
  var a = dateOf(at), l = luckOf(a[0], a[1], a[2]); if (!l) return null;
  var beast = BRANCH_BEASTS.charAt(l.clash), en = BEASTS_EN[l.clash], m = x.match(/屬([鼠牛虎兔龍蛇馬羊猴雞狗豬])/), d = luckDate(at, today), mine = m && m[1] !== beast;
  var r = reply(d[0] + '沖' + beast + (mine ? ',唔沖' + m[1] + '。' : '。傳統講法,屬' + beast + '嘅人,大事留返第二日做。'), d[2].charAt(0).toUpperCase() + d[2].slice(1) + ' clashes with the ' + en + (mine ? ', not the ' + BEASTS_EN[BRANCH_BEASTS.indexOf(m[1])] + '.' : '. By tradition, people born in a ' + en + ' year leave big things for another day.'), { action: { type: 'moon', year: a[0], month: a[1], day: a[2], want: '' } });
  r.written = punctuate(d[1] + '沖' + beast + (mine ? ',不沖' + m[1] + '。' : '。傳統說法,屬' + beast + '的人,大事改天再做。'));
  return r;
}
// For one square of the calendar.
function luckRow(y, m, d) {
  var l = luckOf(y, m, d); if (!l) return {};
  var t = termAround(dayNumber(y, m, d)), b = t && dateOf(t.nextDay);
  return { good: l.good, bad: l.bad, goodWords: deedNames(l.good, 1), badWords: deedNames(l.bad, 1), goodEn: deedNames(l.good, 2), badEn: deedNames(l.bad, 2), clash: BRANCH_BEASTS.charAt(l.clash), clashEn: BEASTS_EN[l.clash],
    term: !t ? '' : t.on ? t.name + '：' + writtenWays(TERM_WAYS[t.name][0]).replace(/,/g, '，') : t.name + '節氣，下一個是' + t.next + '（' + b[1] + '月' + b[2] + '日）',
    termEn: !t ? '' : t.on ? TERMS_EN[t.name] + ': ' + TERM_WAYS[t.name][1] : 'In ' + TERMS_EN[t.name] + '. Next: ' + TERMS_EN[t.next] + ', ' + b[1] + '/' + b[2] };
}
