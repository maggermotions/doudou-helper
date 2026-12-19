// The "brain": turns what Mom said (Cantonese text) into one action.
// Pure logic, no iPhone code, so it can be tested anywhere: node tests/run.js
//
// think(text, ctx) -> { say, en, action, pending, buttons }
//   say      what the app says aloud (Cantonese)
//   en       the same thing in English, for the family test screen
//   action   what the iPhone should do (see Actions.swift), or null
//   pending  a question waiting for an answer; passed back in on the next call
//   buttons  big on-screen answers: [{ label, text }]
//
// ctx: { now (ms), pending, alarms, tasks, howtos, home }

var DIGITS = { '零': 0, '〇': 0, '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
var WEEK_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var N = '(?:\\d+|[零〇一二兩三四五六七八九十廿]+)';

function num(s) {
  if (s == null || s === '') return null;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  s = s.replace(/^廿/, '二十');
  var m = s.match(/^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/);
  if (m) return (m[1] ? DIGITS[m[1]] : 1) * 10 + (m[2] ? DIGITS[m[2]] : 0);
  m = s.match(/^[零〇]?([零〇一二兩三四五六七八九])$/);
  return m ? DIGITS[m[1]] : null;
}

function zh(n) {
  if (n < 10) return '零一二三四五六七八九'[n];
  var t = Math.floor(n / 10), o = n % 10;
  return (t > 1 ? '零一二三四五六七八九'[t] : '') + '十' + (o ? '零一二三四五六七八九'[o] : '');
}

// Tidy up the different ways speech recognition writes the same thing.
function clean(text) {
  return String(text || '')
    .replace(/[\uFF0C\u3002\uFF1F\uFF01\u3001\uFF1B]/g, ' ').replace(/\uFF1A/g, ':')
    .replace(/[,。!?、,!?;;]/g, ' ')
    .replace(/:/g, ':')
    // "um" sounds, unless that's all she said (嗯 alone means yes)
    .replace(/(?:嗯|呃|即係)+(?=.{2})/g, '')
    // "七點,唔係,八點": keep only the corrected time
    .replace(/(?:[\d零〇一二兩三四五六七八九十]+點(?:鐘|半|正|[一二三四五六七八九十]+分?)?|\d{1,2}:\d{2}) *(?:唔係|唔啱|錯咗?)(?:呀|啊|喇)? *(?:係|應該係)?(?=(?:朝早|下晝|夜晚|晏晝|中午)?(?:[\d一二兩三四五六七八九十]+點|\d{1,2}:))/g, '')
    .replace(/^(唔?)系/, '$1係')
    .replace(/點鍾/g, '點鐘').replace(/鬧鍾/g, '鬧鐘').replace(/分鍾/g, '分鐘').replace(/個鍾/g, '個鐘')
    .replace(/[較校教]鬧鐘/g, '較鬧鐘')
    .replace(/的(?!士)/g, '嘅').replace(/什麼|甚麼|乜嘢|咩嘢|乜野/g, '咩')
    .replace(/怎麼樣|怎麼|怎樣|點樣/g, '點樣')
    .replace(/明天/g, '聽日').replace(/後天/g, '後日').replace(/今天/g, '今日')
    .replace(/現在|宜家|依家|而家/g, '而家')
    .replace(/(\d)\s+(?=[點:個分])/g, '$1')
    .replace(/\s+/g, ' ').trim()
    .replace(/^(?:喂 ?)?都都(?:呀|啊)? ?(?=.)/, '');          // "都都,聽朝七點…": calling him by name
}

// Speech arrives in traditional characters, but saved lists and how-tos may be simplified.
// Compare both in simplified. The iPhone supplies toSimplified (see Brain.swift).
function fold(x) { return typeof toSimplified === 'function' ? toSimplified(String(x)) : String(x); }
function has(text, part) { return fold(text).indexOf(fold(part)) >= 0; }

// ---------- Mandarin ----------
// She may mix the two, even in one sentence, so Mandarin wording is always accepted: it is turned
// into the Cantonese the rules below expect. The family setting only decides how DouDou answers.

var FROM_MANDARIN = [
  [/^(?:對|對的|對了|對啊|對呀|是|是的|是啊|沒錯|沒問題|行|好的|好啊)$/, '啱'],
  [/^(?:不對|不是|不行|不好|錯了|不要)$/, '唔啱'], [/^(?:算了|不用了|不要了|沒事)$/, '算啦'],
  [/明天早上|明天早晨|明早/g, '聽朝'], [/明天晚上|明晚/g, '聽晚'], [/今早/g, '今朝'], [/大後天/g, '大後日'],
  [/(?:設置|設定|設|定|上)(?:一)?個?鬧鐘/g, '較鬧鐘'], [/[周週](?=[一二三四五六日天])/g, '星期'],
  [/不是|不對/g, '唔係'], [/^唔係[ ,]*是/, '唔係 係'], [/^是(?=.*[點:])/, '係'],
  [/找(?=一下|附近|最近|加油|個|間|家)/g, '搵'], [/^(?:幫我)?(?:上網)?找/, '上網搵'], [/需要什麼材料|要什麼材料/g, '要咩材料'], [/哪裡|哪裏|哪里|哪兒|哪/g, '邊度'], [/在(?=邊度)/g, '喺'], [/怎麼走/g, '點樣去'],
  [/記一下|記下來|記下|寫下來|寫下|記住/g, '記低'], [/吃了/g, '食咗'], [/(買|做|交|洗|寄|打)了/g, '$1咗'],
  [/弄好了?|做好了?|搞定了?|完成了/g, '搞掂'], [/刪掉/g, '刪除'], [/關掉/g, '熄'], [/不要|不用/g, '唔要'],
  [/有沒有/g, '有冇'], [/沒有/g, '冇'], [/幾點了/g, '幾點'], [/再來(?:一次|一遍)?/g, '再嚟一次'], [/剛才|剛剛/g, '頭先'], [/(頭先|上次)(?:的)?那個/g, '$1嗰個'], [/再說一遍|再說一次|再說/g, '再講'],
  [/你(?:會|能)做什麼/g, '你識做咩'], [/吸塵器/g, '吸塵機']
];
// English words she drops into Chinese: "搭 bus 去 Flushing", "cancel 個 alarm". A word that is part of
// a longer English name ("Port Authority Bus Terminal") is left alone.
var FROM_ENGLISH = [
  ['alarm change', '鬧鐘改'], ['bus stop', '巴士站'], ['bus', '巴士'], ['subway|train|metro', '地鐵'], ['drive|driving', '揸車'], ['walk', '行路'],
  ['gas station|gas', '油站'], ['shopping list|to[ -]?do list|to[ -]?do|check ?list|list', '清單'],
  ['cancel|delete', '取消'], ['change', '改'], ['remind|reminder', '提'], ['note', '記'], ['alarm', '鬧鐘'],
  ['search', '搵'], ['open', '開'], ['(?:i (?:want to|wanna|need to) |how (?:do|can) i |can you |please )?(?:(?:take|bring) me home|go(?:ing)? home|get home)', '返屋企'], ['call (?:an? )?(?:taxi|cab|uber)', '叫的士'], ['taxi|cab', '的士'], ['home', '屋企'], ['next', '下一步'], ['repeat|again', '再講'], ['help', '你識做咩']
].map(function (p) { return [new RegExp('(^|[^A-Za-z ]|[^A-Za-z] ) ?(?:' + p[0] + ')(?: ?(?=[^A-Za-z ])|(?= ?$))', 'gi'), p[1]]; });
function fromEnglish(text) {
  // Twice, because neighbouring words share the space between them.
  for (var i = 0; i < 2; i++) text = FROM_ENGLISH.reduce(function (s, p) { return s.replace(p[0], function (all, before) { return before.trim() + p[1]; }); }, text);
  return text.replace(/提(?=聽|明|今|後|下)/g, '提我').replace(/記低低/g, '記低').replace(/記(?=買|要|交|打)/g, '記低');
}

function fromMandarin(text) {
  return FROM_MANDARIN.reduce(function (s, p) { return s.replace(p[0], p[1]); }, String(text || '').replace(/[\uFF0C\u3002\uFF1F\uFF01]/g, ' ').trim());
}

// Longest first. Written with ordinary commas; spoken() puts in the Chinese ones.
var TO_MANDARIN = [
  ['你可以話:聽朝七點叫我起身。或者:記低買牛奶。或者:搭 bus 去唐人街。或者:點樣用吸塵機。', '你可以說:明天早上七點叫我起床。或者:記下買牛奶。或者:坐 bus 去唐人街。或者:怎麼用吸塵器。'],
  ['你可以話:聽朝七點叫我起身。', '你可以說:明天早上七點叫我起床。'],
  ['我未知道你屋企地址。叫屋企人喺設定度加返。', '我還不知道你家的地址。請家人在設定裡加上。'],
  ['冇改到任何嘢。你可以撳個掣再講過。', '什麼都沒有改。你可以按一下按鈕再說一次。'],
  ['我聽唔到,再撳個掣講多次。', '我沒聽到,請再按一下按鈕說一次。'], ['我聽唔清楚。', '我沒聽清楚。'],
  ['唔好意思,我唔明。', '不好意思,我沒聽懂。'], ['即刻打九一一', '馬上打九一一'],
  ['係朝早定係夜晚呢?', '是早上還是晚上呢?'], ['嗰個時間已經過咗喇。你想改幾點呢?', '那個時間已經過了。你想改成幾點呢?'],
  ['你而家冇較到鬧鐘。', '你現在沒有設鬧鐘。'], ['搵唔到嗰個鬧鐘。', '找不到那個鬧鐘。'], ['係邊一個呢?', '是哪一個呢?'],
  ['取消咗喇。', '已經取消了。'], ['你想改做幾點呢?', '你想改成幾點呢?'], [',改做', ',改成'], ['改好喇,', '改好了,'],
  ['較鬧鐘,', '設鬧鐘,'], ['較好喇,', '設好了,'], ['呢個鬧鐘已經有喇,', '這個鬧鐘已經有了,'], ['你想我記低啲咩呢?', '你想我記下什麼呢?'], ['記低咗喇:', '記下了:'],
  ['清單上面冇嘢要做。', '清單上沒有要做的事。'], ['樣嘢要做:', '件事要做:'], [';仲有其他。', ';還有其他的。'],
  ['係邊一樣呢?', '是哪一件呢?'], ['好嘢,「', '太好了,「'], ['」剔咗喇。', '」完成了。'],
  ['你想搭 bus、subway,定係揸車呢?', '你想坐 bus、subway,還是開車呢?'], ['搭 bus', '坐 bus'], ['幫你搵點樣', '幫你找怎麼'], ['你想去邊度呢?', '你想去哪裡呢?'], ['睇清楚價錢先好撳。', '看清楚價錢再按。'], ['唔使驚。', '別怕。'], ['唔使開。講條數俾我聽就得,例如八十四加二十。', '不用打開。告訴我怎麼算就行,例如八十四加二十。'], ['貼士係', '小費是'], ['打完折係', '打折後是'], ['慳咗', '省了'], [' 嘅 ', ' 的 '], ['% 係', '% 是'], ['唔可以除以零。', '不能除以零。'], ['小心,可能係呃人!唔好過錢,唔好講密碼。收線先,再問屋企人。', '小心,可能是騙人的!不要轉錢,不要說密碼。先掛電話,再問家人。'],
  ['幫你上 Google 搵', '幫你上 Google 找'], ['上 Google 搵', '上 Google 找'], ['我識教你呢啲:', '我可以教你這些:'], ['你想學邊樣呢?', '你想學哪一樣呢?'], ['暫時未有教學。叫屋企人加返。', '暫時還沒有教學。請家人加上。'], ['或者 subway', '或者 subway'], ['你想搵啲咩呢?', '你想找什麼呢?'], ['幫你搵附近嘅', '幫你找附近的'], ['我喺 YouTube 搵片教你', '我在 YouTube 找視頻教你'],
  ['做完就得喇。', '做完就好了。'], ['做完喇,叻呀!', '做完了,真棒!'], ['叻呀!', '真棒!'], ['好,算喇。', '好,算了。'],
  ['啱唔啱?', '對不對?'], ['唔啱', '不對'], ['啱', '對'], ['搞掂', '做完了'], ['再講', '再說一次'],
  ['暫時未有嘢可以再嚟。', '暫時還沒有可以再來一次的。'], ['你想再嚟邊一個呢?', '你想再來哪一個呢?'], ['再開多次。', '再打開一次。'],
  ['返屋企', '回家'], ['食藥', '吃藥'], ['覆診', '複診'], ['睇醫生', '看醫生'], ['睇牙', '看牙'], ['買餸', '買菜'],
  ['今日係', '今天是'], [',而家', ',現在'], ['搭車', '坐車'], ['揸車', '開車'], ['行路', '走路'], ['去屋企', '回家'], ['屋企', '家'],
  ['聽日', '明天'], ['後日', '後天'], ['今日', '今天'], ['每日', '每天'], ['逢星期', '每個星期'], ['朝早', '早上'], ['下晝', '下午'],
  ['夜晚', '晚上'], ['點正', '點整'], [',同埋', ',還有'], ['個鐘之後', '個小時之後'], ['起身', '起床']
];
function punctuate(x) { return x.replace(/([\u4e00-\u9fff])([A-Za-z])/g, '$1 $2').replace(/([A-Za-z])([\u4e00-\u9fff])/g, '$1 $2').replace(/,/g, '\uFF0C').replace(/:/g, '\uFF1A').replace(/\?/g, '\uFF1F').replace(/!/g, '\uFF01').replace(/;/g, '\uFF1B'); }
function toMandarin(x) { return TO_MANDARIN.reduce(function (s, p) { return s.split(punctuate(p[0])).join(punctuate(p[1])); }, x); }

// American wording is the default; British swaps the day and month and a few words.
function british(x) {
  return x.replace(/\b(\d{1,2})\/(\d{1,2})\b/g, '$2/$1').replace(/(\d) AM\b/g, '$1 am').replace(/(\d) PM\b/g, '$1 pm')
    .replace(/\btransit\b/g, 'public transport').replace(/\bTransit\b/g, 'Public transport')
    .replace(/Checked off/g, 'Ticked off').replace(/buy groceries/g, 'do the food shopping');
}

// ---------- time ----------

var PERIODS = [
  ['凌晨|半夜', 'night'], ['朝頭早|朝早|早上|上晝|上午|今朝|聽朝|後朝|清晨|每朝|朝朝', 'am'],
  ['正午|中午|晏晝', 'noon'], ['下晝|下午', 'pm'], ['傍晚|今晚|聽晚|夜晚|晚上|晚黑|每晚|晚晚|夜晚黑', 'eve']
];

function findPeriod(s) {
  var best = null;
  PERIODS.forEach(function (p) {
    var re = new RegExp(p[0], 'g'), m;
    while ((m = re.exec(s))) if (!best || m.index >= best.i) best = { i: m.index, kind: p[1] };
  });
  return best ? best.kind : null;
}

function applyPeriod(h, kind) {
  if (h > 12 || h === 0) return h;
  if (kind === 'am') return h === 12 ? 12 : h;
  if (kind === 'night') return h === 12 ? 0 : h;
  if (kind === 'noon') return h === 12 || h === 11 ? h : (h < 6 ? h + 12 : h);
  if (kind === 'pm') return h === 12 ? 12 : h + 12;
  if (kind === 'eve') return h === 12 ? 0 : (h <= 4 ? h : h + 12);
  return h;
}

// Every clock time in the sentence: { hour, minute, kind, start, end }.
// Cantonese shorthand: 七點三 = 7:15 and 三點九 = 3:45 (each clock number is five minutes).
function findTimes(s) {
  var out = [], m;
  var re = new RegExp(
    '(\\d{1,2}):(\\d{2})\\s*([ap]\\.?m\\.?)?' +
    '|(\\d{1,2})\\.(\\d)(?!\\d)' +
    '|(' + N + ')點(?:踏)?(?:(半)|(正|鐘)|搭?(' + N + ')個字|搭(' + N + ')|(三)刻|(一)刻|(' + N + ')分|(' + N + '))?鐘?' +
    '|(\\d{1,2})\\s*([ap]\\.?m\\.?)', 'gi');
  while ((m = re.exec(s))) {
    var h, min = 0, kind = null;
    if (m[1]) { h = +m[1]; min = +m[2]; kind = m[3] ? (/^a/i.test(m[3]) ? 'AM' : 'PM') : null; }
    else if (m[4]) { h = +m[4]; min = +m[5] * 5; }
    else if (m[15]) { h = +m[15]; kind = /^a/i.test(m[16]) ? 'AM' : 'PM'; }
    else {
      h = num(m[6]);
      if (h == null) { var tail = m[6].slice(-1); h = num(tail); }   // e.g. 星期一七點
      if (m[7]) min = 30;
      else if (m[9]) min = num(m[9]) * 5;
      else if (m[10]) min = num(m[10]) * 5;
      else if (m[11]) min = 45;
      else if (m[12]) min = 15;
      else if (m[13]) min = num(m[13]);
      else if (m[14]) { var v = num(m[14]); min = v == null ? 0 : (v <= 11 && !/^[0零〇]/.test(m[14]) ? v * 5 : v); }
    }
    if (h == null || h > 24 || min == null || min > 59) continue;
    var from = out.length ? out[out.length - 1].end : 0;
    var before = s.slice(from, m.index);
    if (kind === 'AM') { h = h % 12; kind = 'set'; }
    else if (kind === 'PM') { h = h % 12 + 12; kind = 'set'; }
    else {
      kind = findPeriod(before) || (out.length && !/改/.test(before) ? null : kind);
      if (h === 24) { h = 0; kind = 'set'; }
      else if (h > 12 || h === 0) kind = 'set';
      else if (kind) { h = applyPeriod(h, kind); }
    }
    out.push({ hour: h, minute: min, kind: kind, start: m.index, end: m.index + m[0].length, nextDay: kind === 'eve' && h <= 4 });
  }
  return out;
}

// "十分鐘後", "半個鐘後", "個半鐘之後", "三個字後" -> minutes from now
function findDelay(s) {
  var after = '(?:之後|以後|後|過後)', m;
  var pre = /(?:過|計時|倒數|倒計時|timer|等)/i.test(s);
  function hit(re) { m = s.match(new RegExp(re + '(' + after + ')?')); return m && (m[m.length - 1] || pre); }
  if (hit('(' + N + ')個半(?:鐘頭|鐘|小時)')) return { min: num(m[1]) * 60 + 30, m: m[0] };
  if (hit('個半(?:鐘頭|鐘|小時)')) return { min: 90, m: m[0] };
  if (hit('半個?(?:鐘頭|鐘|小時)')) return { min: 30, m: m[0] };
  if (hit('(' + N + ')個?(?:鐘頭|鐘|小時)(?:零?(' + N + ')分鐘?)?')) return { min: num(m[1]) * 60 + (m[2] ? num(m[2]) : 0), m: m[0] };
  if (hit('(' + N + ')個字')) return { min: num(m[1]) * 5, m: m[0] };
  if (hit('(' + N + ')分鐘?')) return { min: num(m[1]), m: m[0] };
  return null;
}

// Which day(s): { offset } or { weekdays: [0-6] } or { weekday, next } or {}
function findDay(s) {
  if (/每日|日日|每天|天天|每朝|每晚|朝朝|晚晚/.test(s)) return { weekdays: [0, 1, 2, 3, 4, 5, 6] };
  if (/平日|返工日/.test(s)) return { weekdays: [1, 2, 3, 4, 5] };
  var m = s.match(/(?:逢|每個?|逢每個?)(?:星期|禮拜|周|週)([一二三四五六日天至到同、 ]+?)(?=$|[^一二三四五六日天至到同、 ])/);
  if (m) {
    var part = m[1].replace(/天/g, '日').replace(/(?:星期|禮拜)/g, '');
    var after = s.slice(m.index + m[0].length);
    if (/^[點]/.test(after)) part = part.slice(0, -1);      // 逢星期一七點: 七 is not matched, 三點 would be
    var range = part.match(/([一二三四五六日])[至到]([一二三四五六日])/), days = [];
    if (range) {
      var a = WEEK.indexOf(range[1]), b = WEEK.indexOf(range[2]);
      for (var i = a; ; i = (i + 1) % 7) { days.push(i); if (i === b) break; }
    } else part.split('').forEach(function (c) { var d = WEEK.indexOf(c); if (d >= 0 && days.indexOf(d) < 0) days.push(d); });
    if (days.length) return { weekdays: days.sort() };
  }
  if (/大後日/.test(s)) return { offset: 3 };
  if (/後日|後朝|後晚/.test(s)) return { offset: 2 };
  if (/聽日|聽朝|聽晚|第二日/.test(s)) return { offset: 1 };
  if (/今日|今朝|今晚|今個?夜/.test(s)) return { offset: 0 };
  m = s.match(/(下個?)?(?:星期|禮拜|週|周)([一二三四五六日天])/);
  if (m) return { weekday: WEEK.indexOf(m[2] === '天' ? '日' : m[2]), next: !!m[1] };
  m = s.match(new RegExp('(' + N + ')月(' + N + ')[號日]'));
  if (m) return { month: num(m[1]), date: num(m[2]) };
  m = s.match(new RegExp('(' + N + ')號'));
  if (m) return { date: num(m[1]) };
  return {};
}

function resolveDay(day, now) {
  var d = new Date(now); d.setHours(0, 0, 0, 0);
  if (day.offset != null) d.setDate(d.getDate() + day.offset);
  else if (day.weekday != null) {
    var add = (day.weekday - d.getDay() + 7) % 7;
    if (day.next) {                                    // "next" = the week starting next Monday
      var toMonday = (8 - d.getDay()) % 7 || 7;
      add = toMonday + (day.weekday + 6) % 7;
    }
    d.setDate(d.getDate() + add);
  } else if (day.date != null) {
    var today = d.getTime();
    if (day.month != null) { d.setMonth(day.month - 1, day.date); if (d.getTime() < today) d.setFullYear(d.getFullYear() + 1); }
    else { d.setDate(day.date); if (d.getTime() < today) d = new Date(d.getFullYear(), d.getMonth() + 1, day.date); }
  } else return null;
  return d;
}

// ---------- speaking times back ----------

function sayTime(h, m) {
  var p = h < 5 ? '凌晨' : h < 12 ? '朝早' : h < 13 ? '中午' : h < 18 ? '下晝' : '夜晚';
  var h12 = h % 12 || 12;
  return p + (h12 === 2 ? '兩' : zh(h12)) + '點' + (m === 0 ? '正' : m === 30 ? '半' : (m < 10 ? '零' : '') + zh(m) + '分');
}
function enTime(h, m) { return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); }

function sayDate(d, now) {
  var a = new Date(now); a.setHours(0, 0, 0, 0);
  var b = new Date(d); b.setHours(0, 0, 0, 0);
  var diff = Math.round((b - a) / 864e5);
  if (diff === 0) return ['今日', 'today'];
  if (diff === 1) return ['聽日', 'tomorrow'];
  if (diff === 2) return ['後日', 'in two days'];
  return [zh(b.getMonth() + 1) + '月' + zh(b.getDate()) + '號星期' + WEEK[b.getDay()],
    WEEK_EN[b.getDay()] + ' ' + (b.getMonth() + 1) + '/' + b.getDate()];
}
function sayDays(w) {
  if (w.length === 7) return ['每日', 'every day'];
  if (w.join() === '1,2,3,4,5') return ['平日星期一至五', 'weekdays'];
  return ['逢星期' + w.map(function (i) { return WEEK[i]; }).join('、'), 'every ' + w.map(function (i) { return WEEK_EN[i]; }).join(', ')];
}
function describe(a, now) {
  var h = a.hour, m = a.minute, when;
  if (a.weekdays && a.weekdays.length) when = sayDays(a.weekdays);
  else { var d = new Date(a.at); when = sayDate(d, now); h = d.getHours(); m = d.getMinutes(); }
  return [when[0] + sayTime(h, m) + (a.label ? ',' + a.label : ''), when[1] + ' ' + enTime(h, m) + (a.label ? ' (' + a.label + ')' : '')];
}

// ---------- replies ----------

function reply(say, en, extra) {
  say = punctuate(say);
  var r = { say: say, en: en, action: null, pending: null, buttons: [] };
  for (var k in extra || {}) r[k] = extra[k];
  return r;
}
var YES_NO = [{ label: '✓ 啱', text: '啱' }, { label: '✗ 唔啱', text: '唔啱' }];

function confirm(say, en, action, done, doneEn) {
  return reply(say + ',啱唔啱?', en + ' Is that right?', {
    pending: { kind: 'confirm', action: action, done: done, doneEn: doneEn }, buttons: YES_NO
  });
}

// ---------- alarms ----------

function buildAlarms(s, now, label, forced) {
  var delay = findDelay(s);
  if (delay) {
    if (!(delay.min > 0 && delay.min <= 1440)) return { alarms: [] };
    return { alarms: [{ at: now + delay.min * 60000, label: label }], delay: delay.min };
  }
  var times = findTimes(s), day = findDay(s);
  if (!times.length) return { alarms: [] };
  var wake = /起身|起床|叫醒|瞓醒/.test(s), ask = false, alarms = [];
  times.forEach(function (t) {
    var h = t.hour, kind = t.kind || (forced ? 'forced' : null);
    if (!t.kind && forced) h = applyPeriod(h, forced);
    if (!kind && wake) { kind = 'am'; h = applyPeriod(h, 'am'); }
    if (day.weekdays) {
      if (!kind && h <= 12) ask = true;
      var w = day.weekdays;
      if (t.nextDay) w = w.map(function (x) { return (x + 1) % 7; }).sort();
      alarms.push({ hour: h, minute: t.minute, weekdays: w, label: label });
      return;
    }
    var d = resolveDay(day, now);
    if (d) {
      if (t.nextDay) d.setDate(d.getDate() + 1);
      var at = new Date(d); at.setHours(h, t.minute, 0, 0);
      if (!kind) {
        // Today: pick whichever of am/pm is still ahead. Other days: ask.
        var pm = new Date(d); pm.setHours(h % 12 + 12, t.minute, 0, 0);
        if (d.toDateString() === new Date(now).toDateString() && at.getTime() <= now) at = pm; else ask = true;
      }
      if (at.getTime() <= now && day.weekday != null) at.setDate(at.getDate() + 7);
      alarms.push({ at: at.getTime(), label: label, past: at.getTime() <= now });
    } else {
      var c = new Date(now); c.setHours(h, t.minute, 0, 0);
      var step = kind ? 24 : 12;
      if (!kind && h === 12) c.setHours(0, t.minute, 0, 0);
      while (c.getTime() <= now) c = step === 24 ? new Date(c.getFullYear(), c.getMonth(), c.getDate() + 1, h, t.minute) : new Date(c.getTime() + 12 * 36e5);
      alarms.push({ at: c.getTime(), label: label });
    }
  });
  return { alarms: alarms, ask: ask };
}

// What the alarm is for: the words left once time and command words are gone.
function alarmLabel(s) {
  if (/起身|起床|叫醒/.test(s)) return '起身';
  var m = s.match(/(?:提醒我|提我|提醒|記得|叫我|通知我)(.*)$/);
  var r = m ? m[1] : (s.match(/計時.*?(?:分鐘?|鐘頭|鐘|小時)(.*)$/) || [])[1] || '';
  return stripTime(r).replace(/^(?:要|去|記得|話)(?=.{2})/, '').replace(/(?:呀|啊|啦|喇|吖|嘅|唔該|鬧鐘)+$/g, '').trim();
}
function stripTime(r) {
  var d = findDelay(r); if (d) r = r.replace(d.m, '');
  findTimes(r).reverse().forEach(function (t) { r = r.slice(0, t.start) + r.slice(t.end); });
  return r
    .replace(/(?:逢|每個?)(?:星期|禮拜)[一二三四五六日天至到、]+/g, '')
    .replace(/下?個?(?:星期|禮拜)[一二三四五六日天]/g, '')
    .replace(new RegExp(N + '月' + N + '[號日]|' + N + '號', 'g'), '')
    .replace(/大後日|後日|聽日|今日|聽朝|今朝|今晚|聽晚|每日|日日|每朝|每晚|平日|朝頭早|朝早|早上|上晝|上午|下晝|下午|晏晝|中午|夜晚|晚上|傍晚|凌晨|半夜/g, '')
    .replace(/^[同和,\s]+|[\s]+$/g, '').replace(/\s+/g, ' ').trim();
}

// Same time and same reason as one she has: don't save it twice.
function alreadySet(a, ctx) {
  return (ctx.alarms || []).some(function (o) {
    if ((o.label || '') !== (a.label || '') || !o.weekdays !== !a.weekdays) return false;
    if (!a.weekdays) return Math.floor(o.at / 6e4) === Math.floor(a.at / 6e4);
    return o.hour === a.hour && o.minute === a.minute && o.weekdays.slice().sort().join() === a.weekdays.slice().sort().join();
  });
}

function setAlarms(s, ctx, forced) {
  var label = alarmLabel(s), b = buildAlarms(s, ctx.now, label, forced);
  if (!b.alarms.length) {
    return reply('你想幾點響呢?', 'What time should it ring?', { pending: { kind: 'alarmTime', text: s } });
  }
  if (b.ask) {
    return reply('係朝早定係夜晚呢?', 'Morning or evening?', {
      pending: { kind: 'ampm', text: s },
      buttons: [{ label: '☀️ 朝早', text: '朝早' }, { label: '🌙 下晝/夜晚', text: '夜晚' }]
    });
  }
  if (b.alarms.some(function (a) { return a.past; })) {
    return reply('嗰個時間已經過咗喇。你想改幾點呢?', 'That time has already passed. What time instead?', { pending: { kind: 'alarmTime', text: label ? '提我' + label : '較鬧鐘' } });
  }
  var parts = b.alarms.map(function (a) { return describe(a, ctx.now); });
  var say = parts.map(function (p) { return p[0]; }).join(',同埋'), en = parts.map(function (p) { return p[1]; }).join(' and ');
  if (b.delay) {                                        // short timers start right away, no question
    var word = b.delay === 30 ? '半個鐘' : b.delay % 60 === 0 ? (b.delay === 120 ? '兩' : zh(b.delay / 60)) + '個鐘' : b.delay < 100 ? (b.delay === 2 ? '兩' : zh(b.delay)) + '分鐘' : null;
    return reply('好,' + (word ? word + '之後' : say) + '會響。', 'OK, ringing ' + en + '.', { action: { type: 'setAlarms', alarms: b.alarms } });
  }
  if (b.alarms.every(function (a) { return alreadySet(a, ctx); })) {
    return reply('呢個鬧鐘已經有喇,' + say + '會響。', 'That alarm is already set. Rings ' + en + '.');
  }
  return confirm('較鬧鐘,' + say, 'Set alarm: ' + en + '.', { type: 'setAlarms', alarms: b.alarms }, '較好喇,' + say + '會響。', 'Done. Rings ' + en + '.');
}

function clockOf(a) { if (a.weekdays && a.weekdays.length) return [a.hour, a.minute]; var d = new Date(a.at); return [d.getHours(), d.getMinutes()]; }

// Which saved alarm does she mean? null = none named.
function matchAlarms(s, ctx) {
  var t = findTimes(s)[0], list = ctx.alarms || [];
  if (t) return list.filter(function (a) {
    var c = clockOf(a);
    return c[1] === t.minute && (t.kind ? c[0] === t.hour : c[0] % 12 === t.hour % 12);
  });
  var named = list.filter(function (a) { return a.label && has(s, a.label); });
  return named.length ? named : null;
}
function listWords(list, ctx) {
  return [list.map(function (a) { return describe(a, ctx.now)[0]; }).join(';'), list.map(function (a) { return describe(a, ctx.now)[1]; }).join('; ')];
}
function pickOne(list, s, kind, ctx) {
  var w = listWords(list, ctx);
  return reply('你有' + countWord(list.length) + '個鬧鐘:' + w[0] + '。係邊一個呢?', 'You have ' + list.length + ': ' + w[1] + '. Which one?', {
    pending: { kind: 'pick', then: kind, text: s },
    buttons: list.slice(0, 4).map(function (a) { var c = clockOf(a); return { label: sayTime(c[0], c[1]), text: sayTime(c[0], c[1]), id: a.id }; })
  });
}
function countWord(n) { return n === 2 ? '兩' : zh(n); }

function cancelAlarms(s, ctx, only) {
  var all = ctx.alarms || [];
  if (!all.length) return reply('你而家冇較到鬧鐘。', 'There are no alarms set in this app.');
  var hit = only || (/全部|所有|晒/.test(s) ? all : matchAlarms(s, ctx));
  if (hit && !hit.length) return reply('搵唔到嗰個鬧鐘。你有:' + listWords(all, ctx)[0] + '。', 'No alarm at that time. You have: ' + listWords(all, ctx)[1] + '.');
  if (!hit) { if (all.length > 1) return pickOne(all, s, 'cancel', ctx); hit = all; }
  var w = listWords(hit, ctx);
  return confirm('取消鬧鐘,' + w[0], 'Cancel alarm: ' + w[1] + '.', { type: 'cancelAlarms', ids: hit.map(function (a) { return a.id; }) }, '取消咗喇。', 'Cancelled.');
}

function editAlarm(s, ctx, only) {
  var all = ctx.alarms || [];
  if (!all.length) return reply('你而家冇較到鬧鐘。你可以話:聽朝七點叫我起身。', 'There are no alarms to change.');
  var cut = s.search(/改做|改到|改成|改為|改去|改/), from = s.slice(0, cut), to = s.slice(cut);
  var hit = only || matchAlarms(from, ctx);
  if (hit && !hit.length) return reply('搵唔到嗰個鬧鐘。你有:' + listWords(all, ctx)[0] + '。', 'No alarm at that time. You have: ' + listWords(all, ctx)[1] + '.');
  if (!hit) { if (all.length > 1) return pickOne(all, s, 'edit', ctx); hit = all; }
  if (hit.length > 1) return pickOne(hit, s, 'edit', ctx);
  var old = hit[0], t = findTimes(to)[0];
  if (!t) return reply('你想改做幾點呢?', 'Change it to what time?', { pending: { kind: 'editTime', id: old.id } });
  var h = t.hour;
  if (!t.kind) { var oh = clockOf(old)[0]; h = oh >= 12 ? h % 12 + 12 : h % 12; }   // keep the same half of the day
  var fresh = { label: old.label };
  if (old.weekdays && old.weekdays.length) { fresh.hour = h; fresh.minute = t.minute; fresh.weekdays = old.weekdays; }
  else {
    var base = resolveDay(findDay(to), ctx.now) || new Date(old.at), d = new Date(base);
    d.setHours(h, t.minute, 0, 0);
    if (t.nextDay && clockOf(old)[0] > 4) d.setDate(d.getDate() + 1);
    if (d.getTime() <= ctx.now) d.setDate(d.getDate() + 1);
    fresh.at = d.getTime();
  }
  var a = describe(old, ctx.now), b = describe(fresh, ctx.now);
  return confirm('將' + a[0] + ',改做' + b[0], 'Change ' + a[1] + ' to ' + b[1] + '.', { type: 'setAlarms', alarms: [fresh], replace: [old.id] }, '改好喇,' + b[0] + '。', 'Changed to ' + b[1] + '.');
}

// ---------- to-do list (saved in Apple's Reminders app) ----------

function addTask(s, ctx) {
  var title = stripTime(s.replace(/^.*?(?:記低|寫低|記住|加落清單|加入清單|加落去|提醒我|提我|記得)/, ''))
    .replace(/^(?:我要|我|要|話|去)(?=.{2})/, '').replace(/(?:落|入|加落|加入)(?:去)?(?:張|個)?(?:清單|list)$/i, '').replace(/(?:呀|啊|啦|喇|吖|唔該)+$/g, '').trim();
  if (!title) return reply('你想我記低啲咩呢?', 'What should I write down?', { pending: { kind: 'task' } });
  var day = resolveDay(findDay(s), ctx.now), t = findTimes(s)[0], due = null, hasTime = false, en = '', say = '';
  if (day || t) {
    var d = day || new Date(new Date(ctx.now).setHours(0, 0, 0, 0));
    var h = t ? t.hour : 9, mi = t ? t.minute : 0;
    if (t && !t.kind && h < 7) h += 12;                 // "三點開會" means 3 PM
    d.setHours(h, mi, 0, 0);
    if (!day && d.getTime() <= ctx.now) d.setDate(d.getDate() + 1);
    due = d.getTime(); hasTime = !!t;
    var w = sayDate(d, ctx.now);
    say = w[0] + (t ? sayTime(h, mi) : '') + ','; en = ' (' + w[1] + (t ? ' ' + enTime(h, mi) : '') + ')';
  }
  return reply('記低咗喇:' + say + title + '。', 'Saved to Reminders: ' + title + en + '.', { action: { type: 'addTask', title: title, due: due, hasTime: hasTime } });
}
function listTasks(ctx) {
  var t = ctx.tasks || [];
  if (!t.length) return reply('清單上面冇嘢要做。', 'The to-do list is empty.');
  var top = t.slice(0, 5);
  return reply('你有' + countWord(t.length) + '樣嘢要做:' + top.map(function (x) { return x.title; }).join(';') + (t.length > 5 ? ';仲有其他。' : '。'),
    t.length + ' to do: ' + top.map(function (x) { return x.title; }).join('; ') + (t.length > 5 ? '; and more.' : '.'));
}
function finishTask(s, ctx) {
  var words = s.replace(/搞掂|做完|[做買食交洗寄打]咗|完成|剔走|剔咗|刪除|取消|唔使|清單|我|已經|喇|啦|嘅|呢樣|嗰樣|件事/g, '').trim();
  var t = ctx.tasks || [];
  if (!t.length) return reply('清單上面冇嘢要做。', 'The to-do list is empty.');
  var hit = words ? t.filter(function (x) { return has(x.title, words) || has(words, x.title); }) : (t.length === 1 ? t : []);
  if (hit.length !== 1) {
    var some = (hit.length ? hit : t).slice(0, 4);
    return reply('係邊一樣呢?', 'Which one is finished?', { pending: { kind: 'done' }, buttons: some.map(function (x) { return { label: x.title, text: x.title, id: x.id }; }) });
  }
  return markDone(hit[0]);
}
function markDone(x) { return reply('好嘢,「' + x.title + '」剔咗喇。', 'Checked off: ' + x.title + '.', { action: { type: 'finishTask', id: x.id } }); }

// ---------- getting around (Google Maps) ----------

var RIDE = /uber|的士|叫車|叫架車|打車/i;
var URGENT = /[心胸]口.{0,4}(?:痛|翳|頂住)|胸.{0,2}痛|心臟病|(?:唞|透|抖|呼吸|吸).{0,2}(?:唔到|不到|困難)|唔夠氣|起唔到身|起不來|暈低|暈倒|中風|流好多血|流血不止|食錯藥|食多咗藥|吃錯藥|火燭|着火|著火|chest pain|can'?t breathe|stroke|heart attack|call 911|九一一|911/i;
var SCAM = /(?:有人|打(?:電話|嚟|來)|話我|叫我|呃).*(?:過錢|過數|轉賬|轉錢|匯錢|gift ?card|禮品卡|密碼|驗證碼|社安號|social security|俾錢|保釋)/i;
var LOST = /[蕩盪]失路|迷路|唔識路|唔知(?:道)?(?:自己|我)?喺邊|唔知(?:道)?(?:自己|我)?而家喺邊|^(?:i'?m |i am |im )?lost$/i;
var MODES = { transit: ['搭 bus 或者 subway ', 'by transit'], driving: ['揸車', 'by car'], walking: ['行路', 'on foot'], uber: ['Uber', 'by Uber'] };
function findMode(s) {
  if (RIDE.test(s)) return 'uber';
  if (/揸車|駕車|開車|自己揸/.test(s)) return 'driving';
  if (/行路|步行|走路|行去|行過去/.test(s)) return 'walking';
  if (/搭|坐|巴士|地鐵|火車|公車|公交|小巴|港鐵/.test(s)) return 'transit';
  return null;
}
// Opens Uber with the trip filled in. She still sees the price and presses the button there herself.
function uberURL(dest, origin) {
  return 'https://m.uber.com/ul/?action=setPickup&' + (origin ? 'pickup[formatted_address]=' + encodeURIComponent(origin) : 'pickup=my_location') +
    '&dropoff[formatted_address]=' + encodeURIComponent(dest);
}
function mapsURL(dest, mode, origin) {
  return 'https://www.google.com/maps/dir/?api=1' + (origin ? '&origin=' + encodeURIComponent(origin) : '') +
    '&destination=' + encodeURIComponent(dest) + '&travelmode=' + mode + (mode === 'driving' && !origin ? '&dir_action=navigate' : '');
}
function tidyPlace(p) {
  return p.replace(/^(?:去|到|返)/, '').replace(/(?:呀|啊|啦|喇|吖|呢|嘅|唔該|點樣去|點去|點行|點搭車?|要點樣?|應該|搭咩車|要搭咩車|搭咩巴士|坐咩車|邊度)+$/g, '')
    .replace(/(?:點樣|點|應該|要)$/, '').replace(/(?:搭|坐)(?:巴士|地鐵|火車|公車|車|小巴)(?:去)?$/, '').trim();
}
function go(dest, mode, origin, ctx) {
  var place = dest, words = dest;
  if (/^(?:屋企|我屋企|家|家裏|家裡|屋)$/.test(dest)) {
    if (!ctx.home) return reply('我未知道你屋企地址。叫屋企人喺設定度加返。', 'Home address is not set. Add it in Family settings.');
    place = ctx.home; words = '屋企';
  }
  if (!mode) return reply('去' + words + ',你想搭 bus、subway,定係揸車呢?', 'To ' + dest + ': transit or driving?', {
    pending: { kind: 'mode', dest: dest, origin: origin || null },
    buttons: [{ label: '🚌 Bus / subway', text: '搭車' }, { label: '🚗 揸車', text: '揸車' }, { label: '🚕 Uber', text: 'Uber' }]
  });
  if (mode === 'uber') return reply('好,開 Uber 去' + words + '。睇清楚價錢先好撳。', 'Opening Uber to ' + dest + '. Check the price before you press.', {
    action: { type: 'open', url: uberURL(place, origin), recent: (words === '屋企' ? '返屋企' : '去 ' + words) + ' (Uber)' }
  });
  return reply('好,幫你搵點樣' + MODES[mode][0] + '去' + words + '。', 'Opening Google Maps to ' + dest + ' ' + MODES[mode][1] + '.', {
    action: { type: 'open', url: mapsURL(place, mode, origin), recent: (words === '屋企' ? '返屋企' : '去 ' + words) + ' (' + { transit: 'bus / subway', driving: '揸車', walking: '行路' }[mode] + ')' }
  });
}
function directions(s, ctx) {
  var mode = findMode(s), origin = null, m = s.match(/(?:由|從)(.+?)(?:去|到)(.+)$/);
  if (m) { origin = m[1].replace(/(?:搭|坐)(?:巴士|地鐵|火車|車)$|揸車$|行路$/, '').trim(); return go(tidyPlace(m[2]), mode, /^(?:呢度|而家)/.test(origin) ? null : origin, ctx); }
  if (/(?:返|番|回)(?:屋企|家)/.test(s)) return go('屋企', mode, null, ctx);
  m = s.match(/(?:點樣|點)去(.+)$/) || s.match(/(?:帶我去|我想去|我要去|想去|要去|車去|士去|鐵去|路去|行去|坐去|去到|導航去|導航到|去)(.+)$/);
  var dest = m ? tidyPlace(m[1]) : '';
  if (!dest || /^(?:邊|邊度|咩)$/.test(dest)) return reply('你想去邊度呢?', 'Where would you like to go?', { pending: { kind: 'dest', mode: mode } });
  return go(dest, mode, null, ctx);
}
// "I need gas", "the car is out of gas": she wants a gas station, whatever words she uses.
var GAS = /入油|(?:入|加|冇|冇晒|要)油站|加油|冇油|冇晒油|汽油|油站/;
function nearby(s) {
  if (GAS.test(s)) s = '附近 gas station';
  var q = s.replace(/附近|呢度|喺|最近嘅?|周圍|邊度有|邊度|有冇|有無|有咩|幫我|幫手|搵下|搵|間|我想|我要|嘅|呀|呢|啊|有/g, '').trim();
  if (!q) return reply('你想搵啲咩呢?', 'What are you looking for?', { pending: { kind: 'near' } });
  return reply('好,幫你搵附近嘅' + q + '。', 'Searching Google Maps for nearby: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + ' 附近'), recent: '附近 ' + q } });
}

// Opening an app by its name. Names stay in English, the way she says them.
var APPS = [
  [/youtube/i, 'YouTube', 'https://www.youtube.com'], [/we ?chat|微信/i, 'WeChat', 'weixin://'],
  [/google ?maps?|地圖/i, 'Google Maps', 'https://www.google.com/maps'], [/chrome|google/i, 'Google', 'https://www.google.com']
];
function appNamed(s) {
  if (!/^(?:唔該|幫我|我想|我要)*(?:打開|開|open|睇下|睇|去)(?:個|返)? ?[A-Za-z 微信地圖]+(?:呀|啦|喇)?$/i.test(s)) return null;
  return APPS.filter(function (a) { return a[0].test(s); })[0] || null;
}
function openApp(s) {
  var a = appNamed(s);
  return reply('好,開 ' + a[1] + '。', 'Opening ' + a[1] + '.', { action: { type: 'open', url: a[2] } });
}

function webSearch(s) {
  var q = s.replace(/幫我|唔該|我想|上網|[上喺]?\s*(?:google|谷歌)\s*(?:上面|度|下(?![晝午]))?|搵下|搵|查下|查|睇下|呀$|呢$/gi, '').replace(/(?:需)?要咩材料|用咩材料|有咩材料|咩材料|嘅材料/, ' 材料').replace(/\s+/g, ' ').trim();
  if (!q) return reply('你想搵啲咩呢?', 'What are you looking for?', { pending: { kind: 'web' } });
  return reply('好,幫你上 Google 搵' + q + '。', 'Searching Google for: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(q), recent: 'Google: ' + q } });
}

// ---------- "again": recent places and searches ----------

function again(ctx) {
  var list = (ctx.recents || []).slice(0, 4);
  if (!list.length) return reply('暫時未有嘢可以再嚟。', 'Nothing recent to repeat yet.');
  return reply('你想再嚟邊一個呢?', 'Which one again?', {
    pending: { kind: 'again' }, buttons: list.map(function (r) { return { label: r.title, text: r.title, id: r.id }; })
  });
}
function openAgain(r) { return reply('好,再開多次。', 'Opening again: ' + r.title + '.', { action: { type: 'open', url: r.url, recent: r.title } }); }

// ---------- how-tos ----------

function listHowTos(ctx) {
  var list = (ctx.howtos || []).slice(0, 5);
  if (!list.length) return reply('暫時未有教學。叫屋企人加返。', 'No how-tos saved yet. Add some in Family settings.');
  return reply('我識教你呢啲:' + list.map(function (h) { return h.title; }).join('、') + '。你想學邊樣呢?', 'I can teach you these. Which one?', {
    buttons: list.map(function (h) { return { label: h.title, text: '點樣' + h.title, id: h.id }; })
  });
}
function howTo(s, ctx) {
  var list = ctx.howtos || [];
  var hit = list.filter(function (h) { return [h.title].concat(h.keywords || []).some(function (k) { return k && has(s, k); }); })[0];
  if (hit && hit.steps.length) return step(hit, 0);
  var q = s.replace(/^(?:可唔可以|可以|唔該|你|幫我|我想知|我想學)*/, '').replace(/(?:呀|呢|啊|吖)+$/, '').replace(/[上喺]?\s*youtube\s*(?:上面|度)?/gi, '').replace(/^\s*(?:搵片|睇片|搵下|搵|睇下|睇)(?:教我)?/, '').trim();
  return reply('好,我喺 YouTube 搵片教你。', 'No family instructions for that, so searching YouTube for: ' + q + '.', { action: { type: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), recent: 'YouTube: ' + q } });
}
function step(h, i) {
  var last = i === h.steps.length - 1;
  return reply('第' + zh(i + 1) + '步:' + h.steps[i] + (last ? '。做完就得喇。' : ''), 'Step ' + (i + 1) + ' of ' + h.steps.length + ': ' + h.steps[i], {
    pending: { kind: 'steps', id: h.id, i: i },
    buttons: (last ? [{ label: '✓ 搞掂', text: '搞掂' }] : [{ label: '下一步 ▶', text: '下一步' }]).concat([{ label: '🔁 再講', text: '再講' }])
  });
}

// ---------- answers to a question the app just asked ----------

var YES = /^(?:啱呀?|啱喇|啱啦|啱嘅|係呀?|係啊|係嘅|係喇|好呀?|好啊|好啦|好喇|好|得呀?|得喇|得啦|冇問題|無問題|就咁|冇錯|無錯|對|ok|okay|yes|正確|可以|嗯|啱 ?啱)+$/i;
var NO = /^(?:唔啱|唔係|唔好|唔使|唔要|錯|錯咗|錯喇|唔得|不對|不是|不|no|取消|算|算喇|算啦|冇嘢|冇事)(?:呀|啊|喇|啦)?/i;

function answer(s, ctx) {
  var p = ctx.pending, bare = s.replace(/\s/g, '');
  var quit = /^(?:算|算喇|算啦|算數|取消|唔使喇?|唔使啦|唔要喇?|冇嘢|冇事|停)$/.test(bare);
  if (p.kind === 'confirm') {
    if (YES.test(bare)) return reply(p.done, p.doneEn, { action: p.action });
    var fix = p.action.type === 'setAlarms' && findTimes(s).length && !intent(s);   // "係八點" on its own
    if (NO.test(bare) || fix) {
      var rest = s.replace(NO, '').replace(/^(?:係|要|我要|應該係)/, '').trim();
      // "唔啱,係八點" -> redo with the new time
      if (p.action.type === 'setAlarms' && findTimes(rest).length) {
        var old = p.action.alarms[0], extra = findDay(rest), prefix = '';
        if (old.weekdays && !Object.keys(extra).length) prefix = old.weekdays.length === 7 ? '每日' : '逢星期' + old.weekdays.map(function (i) { return WEEK[i]; }).join('、') + ' ';
        else if (old.at && !Object.keys(extra).length) { var dd = new Date(old.at); prefix = (dd.getMonth() + 1) + '月' + dd.getDate() + '號 '; }
        if (!findTimes(rest)[0].kind) prefix += clockOf(old)[0] >= 12 ? '下晝' : '朝早';
        var r = setAlarms(prefix + rest + '提我' + (old.label || ''), ctx);
        if (r.pending && r.pending.action && p.action.replace) r.pending.action.replace = p.action.replace;
        return r;
      }
      return reply('好,冇改到任何嘢。你可以撳個掣再講過。', 'OK, nothing was changed. Press the button to try again.');
    }
    return null;
  }
  if (quit) return reply('好,算喇。', 'OK, never mind.');
  switch (p.kind) {
    case 'alarmTime': return findTimes(s).length || findDelay(s) ? setAlarms(s + ' ' + p.text, ctx) : null;
    case 'editTime':
      var a = (ctx.alarms || []).filter(function (x) { return x.id === p.id; });
      return a.length && findTimes(s).length ? editAlarm('改做' + s, ctx, a) : null;
    case 'ampm':
      var k = findPeriod(s);
      if (!k && /早|朝/.test(s)) k = 'am';
      if (!k && /夜|晚/.test(s)) k = 'eve';
      return k ? setAlarms(p.text, ctx, k === 'eve' ? 'pm' : k) : null;
    case 'pick':
      var hit = matchAlarms(s, ctx);
      if (/全部|所有/.test(s) && p.then === 'cancel') return cancelAlarms(s, ctx);
      if (!hit || !hit.length) return null;
      return p.then === 'cancel' ? cancelAlarms(p.text, ctx, hit) : editAlarm(p.text, ctx, hit);
    case 'task': return addTask('記低' + s, ctx);
    case 'done':
      var t = (ctx.tasks || []).filter(function (x) { return fold(x.title) === fold(s) || (bare && has(x.title, bare)); });
      return t.length === 1 ? markDone(t[0]) : null;
    case 'mode':
      var m = findMode(s) || (/車/.test(s) ? 'transit' : null);
      return m ? go(p.dest, m, p.origin, ctx) : null;
    case 'dest': return intent(s) && !/去|返/.test(s) ? null : (/去|返/.test(s) ? directions(s, ctx) : go(tidyPlace(s), findMode(s) || p.mode, null, ctx));
    case 'near': return nearby(s);
    case 'web': return webSearch(s);
    case 'again':
      var plain = function (x) { return fold(clean(fromEnglish(fromMandarin(x)))).replace(/ /g, '').toLowerCase(); }, want = plain(s);
      var same = (ctx.recents || []).slice(0, 4).filter(function (r) {
        var title = plain(r.title);
        return title === want || (want.length > 1 && title.indexOf(want) >= 0);
      });
      return same.length === 1 ? openAgain(same[0]) : null;
    case 'steps':
      var h = (ctx.howtos || []).filter(function (x) { return x.id === p.id; })[0];
      if (!h) return null;
      if (/下一步|跟住|然後|繼續|好|得|做咗|之後/.test(s)) return p.i + 1 < h.steps.length ? step(h, p.i + 1) : reply('做完喇,叻呀!', 'All steps finished.');
      if (/再講|再嚟|聽唔到|重複|咩話|多次/.test(s)) return step(h, p.i);
      if (/上一步|之前/.test(s)) return step(h, Math.max(0, p.i - 1));
      if (/搞掂|完|得喇/.test(s)) return reply('叻呀!', 'Well done.');
      return null;
  }
  return null;
}

// ---------- what kind of request is this? ----------

function intent(s) {
  if (URGENT.test(s) && !/提我|提醒|記低|買/.test(s)) return 'sos';
  if (SCAM.test(s) && !/提我|提醒/.test(s)) return 'scam';
  if (appNamed(s)) return 'openApp';
  if (/^(?:再嚟(?:一次|多次|過)?|(?:頭先|上次|啱啱)(?:嗰個|嗰度)?)(?:呀|啦)?$/.test(s)) return 'again';
  var alarm = /鬧鐘|鬧鈴|alarm/i.test(s), timed = findTimes(s).length > 0, delay = !!findDelay(s);
  if (/你識做咩|可以做咩|點樣用你|點用你|有咩功能|幫手教|救命/.test(s)) return /救命/.test(s) ? 'sos' : 'help';
  if (/記低|寫低|加落清單|加入清單|加落.*清單/.test(s)) return 'addTask';
  if (/(?:改做|改到|改成|改為|改去|改)/.test(s) && (alarm || timed)) return 'editAlarm';
  if (alarm && /取消|刪|唔要|唔使|熄|閂|剷/.test(s)) return 'cancelAlarm';
  if (alarm && /有咩|有冇|幾多個|邊幾個|睇|讀|幾點(?:響|嘅)|咩/.test(s) && !timed) return 'listAlarms';
  if (alarm) return 'setAlarm';
  if (/清單|要做咩|有咩要做|有咩做|有咩嘢要做|咩事要做|記低咗咩/.test(s) && !/剔|刪|搞掂|做完/.test(s)) return 'listTasks';
  if (/清單/.test(s) && /讀|睇|開/.test(s)) return 'listTasks';
  if (/搞掂|做完|剔走|剔咗|[做買食交洗寄打]咗/.test(s)) return 'finishTask';
  if (/計時|倒數|timer/i.test(s) || (delay && /叫|提|響|通知/.test(s))) return 'setAlarm';
  if (/叫醒|起身|起床/.test(s) && (timed || /叫/.test(s))) return 'setAlarm';
  if (/提我|提醒|叫我|記得/.test(s)) return timed || (/[食吃]藥/.test(s)) ? 'setAlarm' : 'addTask';
  if (/而家幾點|幾點鐘|幾點呀|幾多點|^幾點$|今日幾號|幾月幾號|星期幾|禮拜幾/.test(s) && !/去|搭|巴士|開門/.test(s)) return 'time';
  if (/附近|邊度有|最近嘅|最近有/.test(s) || GAS.test(s)) return 'nearby';
  if (/上網|google|谷歌|(?:要|用|有)咩材料|咩材料|嘅材料/i.test(s)) return 'webSearch';
  if (LOST.test(s)) return 'lost';
  if (/教我(?:啲)?咩|有咩(?:你)?(?:識)?教|有咩教學|有咩說明|識教咩|教咩嘢/.test(s)) return 'listHowTos';
  if (RIDE.test(s)) return 'go';
  if (/點樣去|點去|帶我去|想去|要去|導航|(?:返|番|回)(?:屋企|家)|(?:巴士|地鐵|火車|搭車|坐車|揸車|開車|行路|走路|步行|公車)去|(?:由|從).+(?:去|到)|^去/.test(s)) return 'go';
  if (/點樣|點整|點煮|點用|點開|點搞|點做|點洗|點換|點較|教我|教下|點先|係咩|咩意思|點解|youtube|搵片|睇片/i.test(s) || /.+點(?:用|開|整|煮|搞)/.test(s)) return 'howTo';
  if (/地址/.test(s) || /搭.+去|坐.+去/.test(s)) return 'go';
  return null;
}

function help(en) {
  return reply('你可以話:聽朝七點叫我起身。或者:記低買牛奶。或者:搭 bus 去唐人街。或者:點樣用吸塵機。',
    en || 'Examples: wake me at 7 tomorrow; write down buy milk; take the bus to Chinatown; how do I use the vacuum.');
}

function think(text, ctx) {
  var r = decide(text, ctx), p = ctx.pending;
  // Missed her answer? Ask the same question again rather than dropping it.
  if (r.lost && p && p.again) return reply('我聽唔清楚。' + p.again.say, 'Did not catch that. ' + p.again.en, { pending: p, buttons: p.again.buttons, lost: true });
  if (r.pending) r.pending.again = { say: r.say, en: r.en, buttons: r.buttons };
  return r;
}

// ---------- sums ----------
// "八十四加二十", "84 蚊俾 20% 貼士", "一百二十蚊八折", "96 蚊三個人分". Only when the whole sentence is a sum.
function plainNumber(x) {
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
function tidyNumber(n) { return String(Math.round(n * 100) / 100); }
function sum(text) {
  var NUM = '(\\d+(?:\\.\\d+)?|[零〇一二兩两三四五六七八九十百千萬万]+(?:[點点][零〇一二三四五六七八九]+)?)', UNIT = '(?:蚊|元|塊錢|塊|块钱|块|dollars?|bucks?)?';
  var s = String(text || '').toLowerCase().replace(/[，,](?=\d{3})/g, '').replace(/[\s，,。？?！!$＄]/g, '').replace(/^(?:都都|幫我|帮我|請|请|唔該|計下|計計|計一下|算一下|算算|計|计下|计|算)+/, '').replace(/(?:即係|等於|等于|係|是|=|總共|一共|總共係|有)*(?:幾多錢?|几多钱?|多少錢?|多少钱?)?(?:呀|啊|呢)?$/, '');
  var m, a, b, r;
  var pct = function (x) { return /^[\d.]+[%％]$/.test(x) ? parseFloat(x) : plainNumber(x.replace(/^百分之/, '').replace(/[%％]$/, '')); }, PCT = '(百分之[零一二兩两三四五六七八九十]+|百分之[\\d.]+|[\\d.]+[%％])';
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:加|俾|畀|給|给|有|要俾)?' + PCT + '(?:嘅|的)?(?:貼士|贴士|小費|小费|tips?)$')))) {
    a = plainNumber(m[1]); r = a * pct(m[2]) / 100;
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

function decide(text, ctx) {
  var total = sum(text);
  if (total) return total;
  if (/計數機|计数机|計算機|计算器|計算器|calculator|幫我計數|我想計數/i.test(text)) return reply('唔使開。講條數俾我聽就得,例如八十四加二十。', 'No need to open it. Just tell me the sum, like 84 plus 20.');
  var s = clean(fromEnglish(fromMandarin(text)));
  if (!s) return reply('我聽唔到,再撳個掣講多次。', 'Heard nothing. Press the button and try again.', { pending: ctx.pending || null });
  // A how-to's own steps win while she is in the middle of one.
  if (ctx.pending) { var a = answer(s, ctx); if (a) return a; }
  var named = (ctx.howtos || []).some(function (h) { return [h.title].concat(h.keywords || []).some(function (k) { return k && has(s, k); }); });
  switch (intent(s)) {
    case 'sos': return reply('如果有危險,即刻打九一一!', 'If this is an emergency, call 911 now.', { buttons: [], action: null });
    case 'help': return help();
    case 'addTask': return addTask(s, ctx);
    case 'editAlarm': return editAlarm(s, ctx);
    case 'cancelAlarm': return cancelAlarms(s, ctx);
    case 'listAlarms':
      var l = ctx.alarms || [];
      if (!l.length) return reply('你而家冇較到鬧鐘。', 'There are no alarms set in this app.');
      var w = listWords(l, ctx);
      return reply('你有' + countWord(l.length) + '個鬧鐘:' + w[0] + '。', l.length + ' alarm(s): ' + w[1] + '.');
    case 'setAlarm': return setAlarms(s, ctx);
    case 'listTasks': return listTasks(ctx);
    case 'finishTask': return finishTask(s, ctx);
    case 'time':
      var d = new Date(ctx.now);
      return reply('今日係' + zh(d.getMonth() + 1) + '月' + zh(d.getDate()) + '號,星期' + WEEK[d.getDay()] + ',而家' + sayTime(d.getHours(), d.getMinutes()) + '。',
        'It is ' + WEEK_EN[d.getDay()] + ', ' + enTime(d.getHours(), d.getMinutes()) + '.');
    case 'nearby': return nearby(s);
    case 'again': return again(ctx);
    case 'openApp': return openApp(s);
    case 'webSearch': return webSearch(s);
    case 'scam': return reply('小心,可能係呃人!唔好過錢,唔好講密碼。收線先,再問屋企人。', 'Careful, this may be a scam. Send no money and share no passwords. Hang up and ask family.');
    case 'lost': var home = go('屋企', null, null, ctx); home.say = punctuate('唔使驚。') + home.say; home.en = 'Don\'t worry. ' + home.en; return home;
    case 'go': return directions(s, ctx);
    case 'howTo': return /點解|為咩/.test(s) ? webSearch(s) : howTo(s, ctx);
    case 'listHowTos': return listHowTos(ctx);
  }
  if (named) return howTo(s, ctx);
  var r = help('Not understood: "' + s + '". Read out some examples.');
  r.say = punctuate('唔好意思,我唔明。') + r.say;
  // A general question: look it up. Anything else: say so, and offer to look it up.
  if (/點解|幾點|幾時|幾多|幾錢|邊個|邊位|邊間|邊度|係咩|咩係|有咩|點算|為咩|多唔多|得唔得|好唔好食/.test(s) && s.length > 3) return webSearch(s);
  r.buttons = [{ label: '🔍 上 Google 搵', text: '上網搵 ' + s }];
  r.lost = true;
  return r;
}

// English for the EN toggle: button names, and the most common alarm labels.
var BUTTON_EN = [['唔啱', 'No'], ['啱', 'Yes'], ['朝早', 'Morning'], ['下晝', 'Afternoon or evening'], ['Bus / subway', 'Transit'], ['揸車', 'Drive'], ['行路', 'Walk'], ['上 Google', 'Search Google'], ['Uber', 'Uber'], ['下一步', 'Next step'], ['再講', 'Say it again'], ['搞掂', 'Done']];
var LABEL_EN = [['起身', 'wake up'], ['食藥', 'take medicine'], ['吃藥', 'take medicine'], ['看醫生', 'see the doctor'], ['買菜', 'buy groceries'], ['覆診', 'follow-up visit'], ['睇醫生', 'see the doctor'], ['睇牙', 'dentist'], ['買餸', 'buy groceries'], ['買牛奶', 'buy milk'], ['屋企', 'home'], ['唐人街', 'Chinatown']];
function buttonEnglish(b) {
  for (var i = 0; i < BUTTON_EN.length; i++) if (b.label.indexOf(BUTTON_EN[i][0]) >= 0 && b.label.length < 18 && !b.id) return BUTTON_EN[i][1];
  var t = findTimes(b.label)[0];
  return t && b.id ? enTime(t.hour, t.minute) : '';
}

// Swift calls this with plain text in and out.
function thinkJSON(text, ctxJSON) {
  var ctx = JSON.parse(ctxJSON), r = think(text, ctx), mandarin = ctx.dialect === 'mandarin', uk = ctx.english === 'uk';
  LABEL_EN.forEach(function (p) { r.en = r.en.split(p[0]).join(p[1]); });
  r.buttons = (r.buttons || []).map(function (b) {
    var own = b.id && !findTimes(b.label).length;                 // her own to-do title: leave as is
    if (r.pending && r.pending.kind === 'again') return { label: toMandarin(b.label), text: b.text, en: '' };
    return { label: own ? b.label : toMandarin(b.label), text: b.text, en: uk ? british(buttonEnglish(b)) : buttonEnglish(b) };
  });
  // On screen: always standard written Chinese. Out loud: Cantonese, unless the family picked Mandarin.
  r.show = toMandarin(r.say);
  if (mandarin) r.say = r.show;
  if (uk) r.en = british(r.en);
  return JSON.stringify(r);
}
if (typeof module !== 'undefined') module.exports = { think: think, thinkJSON: thinkJSON, findTimes: findTimes, findDelay: findDelay, clean: clean };
