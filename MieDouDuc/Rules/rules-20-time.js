// Times and days, and the shape of every answer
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
      // 星期二十點 is Tuesday at ten, not a day at twenty o'clock
      if (m[6].length > 1 && m[6].charAt(0) === '二' && /(?:星期|禮拜|[週周])$/.test(s.slice(0, m.index))) { m[6] = m[6].slice(1); m[0] = m[0].slice(1); m.index += 1; }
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
    if (/^[一1]$/.test(m[6] || '') && !m[7] && !m[8] && !m[9] && !m[10] && !m[11] && !m[12] && !m[13] && !m[14] && !/鐘/.test(m[0])) {      // 一點 is also "a little"
      var pre = s.slice(0, m.index), post = s.slice(m.index + m[0].length);
      if (!findPeriod(pre.slice(-6)) && (/(?:買|有|加|放|食|飲|落|早|快|慢|大|細|多|少|好|平|近|遲|整|俾|要|攞|煮|小聲|大聲)(?:咗|了)?\s*$/.test(pre) || /^\s*(?:糖|鹽|水|油|不|唔|菜|肉|米|嘢|東西|都|也)/.test(post))) continue;
    }
    if (/(?:血糖|血壓|體溫|燒到?|度數|A1C)[^ ]{0,3}$/i.test(s.slice(0, m.index))) continue;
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
  if (m) return { date: num(m[1]), nextMonth: /下個?月/.test(s) };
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
    else if (day.nextMonth) d = new Date(d.getFullYear(), d.getMonth() + 1, day.date);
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
  if (w.join() === '0,6') return ['逢星期六日', 'weekends'];
  if (w.length >= 3 && w[w.length - 1] - w[0] === w.length - 1) return ['逢星期' + WEEK[w[0]] + '至' + WEEK[w[w.length - 1]], WEEK_EN[w[0]] + ' to ' + WEEK_EN[w[w.length - 1]]];     // 一至六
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

var ALARM_SET = [{ label: '⏰ 睇鬧鐘', text: '我有咩鬧鐘' }];
function confirm(say, en, action, done, doneEn) {
  return reply(say + ',啱唔啱?', en + ' Is that right?', {
    pending: { kind: 'confirm', action: action, done: done, doneEn: doneEn }, buttons: YES_NO
  });
}
