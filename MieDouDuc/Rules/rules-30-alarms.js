// Alarms
// ---------- alarms ----------

function buildAlarms(s, now, label, forced) {
  var delay = findDelay(s);
  if (delay) {
    if (!(delay.min > 0 && delay.min <= 1440)) return { alarms: [] };
    return { alarms: [{ at: now + delay.min * 60000, label: label, timer: delay.min * 60 }], delay: delay.min };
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
    .replace(/(?:逢|每個?|下個?)(?:星期|禮拜|月)|每年/g, '')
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
    return reply('你想幾點響呢?', 'What time should it ring?', { action: { type: 'alarmPicker', text: s }, pending: { kind: 'alarmTime', text: s } });
  }
  if (b.ask) {
    return reply('係朝早定係夜晚呢?', 'Morning or evening?', {
      pending: { kind: 'ampm', text: s },
      buttons: [{ label: '☀️ 朝早', text: '朝早' }, { label: '🌙 下晝/夜晚', text: '夜晚' }]
    });
  }
  if (b.alarms.some(function (a) { return a.past; })) {
    return reply('嗰個時間已經過咗喇。你想改幾點呢?', 'That time has already passed. What time instead?', { action: { type: 'alarmPicker', text: label ? '提我' + label : '較鬧鐘' }, pending: { kind: 'alarmTime', text: label ? '提我' + label : '較鬧鐘' } });
  }
  var parts = b.alarms.map(function (a) { return describe(a, ctx.now); });
  var say = parts.map(function (p) { return p[0]; }).join(',同埋'), en = parts.map(function (p) { return p[1]; }).join(' and ');
  if (b.delay) {                                        // short timers start right away, no question
    var word = b.delay === 30 ? '半個鐘' : b.delay % 60 === 0 ? (b.delay === 120 ? '兩' : zh(b.delay / 60)) + '個鐘' : b.delay < 100 ? (b.delay === 2 ? '兩' : zh(b.delay)) + '分鐘' : null;
    return reply('好,' + (word ? word + '之後' : say) + '會響。', 'OK, ringing ' + en + '.', { action: { type: 'setAlarms', alarms: b.alarms }, buttons: ALARM_SET });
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
  var off = list.map(function (a) { return (a.skips || []).filter(function (x) { return x >= new Date(ctx.now).setHours(0, 0, 0, 0); }).map(function (x) { return sayDate(new Date(x), ctx.now); }); });
  return [list.map(function (a, i) { return describe(a, ctx.now)[0] + off[i].map(function (d) { return ',' + d[0] + '唔響'; }).join(''); }).join(';'), list.map(function (a, i) { return describe(a, ctx.now)[1] + off[i].map(function (d) { return ' (not ' + d[1] + ')'; }).join(''); }).join('; ')];
}
// "聽日唔使叫我起身": only that day, never the whole repeating alarm. null when it isn't about one day.
function skipTalk(text, ctx, only) {
  var x = String(text || '').trim(), all = ctx.alarms || [];
  if (x.length > 40 || /每|逢|日日|朝朝|晚晚|以後|永遠|以后|\bevery\b|always|any ?more/i.test(x) || !/唔使|唔好|唔要|唔需要|不要|不用|不必|取消|跳過|停|\b(?:don'?t|do not|no|skip|cancel)\b/i.test(x) || !/叫(?:醒)?我|起身|起床|鬧鐘|鬧鈴|響|提(?:醒)?我|\b(?:wake|alarm)\b/i.test(x) || /改|清單|唔好(?:唔記得|忘)/.test(x)) return null;
  var s = clean(fromEnglish(fromMandarin(isMixed(x) ? swapWords(x, MIX1) : x))).replace(/聽日|明天/g, '聽日'), eng = whenInEnglish(x).when, day = resolveDay(findDay(s + (/[一-鿿]/.test(x) ? '' : ' ' + eng)), ctx.now);
  if (!day || !all.length) return null;
  var wk = day.getDay(), at = day.getTime(), today = new Date(ctx.now).toDateString() === day.toDateString(), off = function (a) { return (a.skips || []).some(function (k) { return new Date(k).toDateString() === day.toDateString(); }); };
  var rings = all.filter(function (a) { return a.weekdays && a.weekdays.length ? a.weekdays.indexOf(wk) >= 0 : new Date(a.at).toDateString() === day.toDateString(); });
  var reminding = /提(?:醒)?我/.test(x) && !/叫|起身|起床|鬧/.test(x), label = all.filter(function (a) { return a.label && a.label !== '起身' && has(s, a.label); });
  if (reminding && !label.length) return null;                                   // something on her list, not an alarm
  var t = findTimes(s)[0], word = sayDate(day, ctx.now);
  if (only) rings = only; else {
    if (t) rings = rings.filter(function (a) { var c = clockOf(a); return c[1] === t.minute && (t.kind ? c[0] === t.hour : c[0] % 12 === t.hour % 12); });
    if (label.length) rings = rings.filter(function (a) { return label.indexOf(a) >= 0; });
    else if (/起身|起床|叫醒|wake/i.test(x) && rings.some(function (a) { return a.label === '起身'; })) rings = rings.filter(function (a) { return a.label === '起身'; });
  }
  if (today) { var gone = rings.filter(function (a) { var c = clockOf(a); return new Date(day).setHours(c[0], c[1], 0, 0) <= ctx.now; }); if (gone.length && gone.length === rings.length) return reply('今日嗰個已經響過喇。', "Today's has already rung."); rings = rings.filter(function (a) { return gone.indexOf(a) < 0; }); }
  if (!rings.length) return reply(word[0] + '冇鬧鐘會響。', 'No alarm rings ' + word[1] + '.');
  if (rings.every(off)) return reply('得,' + word[0] + '本身已經唔會響。', 'It was already off for ' + word[1] + '.');
  if (rings.length > 1) return pickOne(rings, x, 'skip', ctx);
  var a = rings[0], c = clockOf(a), name = sayTime(c[0], c[1]);
  if (!(a.weekdays && a.weekdays.length)) return cancelAlarms('', ctx, [a]);
  return reply('淨係' + word[0] + name + '唔響,之後照舊。啱唔啱?', 'Skip only ' + word[1] + ' ' + enTime(c[0], c[1]) + '. After that it rings as usual. Is that right?', {
    pending: { kind: 'confirm', action: { type: 'skipAlarms', ids: [a.id], day: at }, done: punctuate('好,' + word[0] + '唔響。之後照舊。'), doneEn: 'OK, off ' + word[1] + ' only.' },
    buttons: YES_NO.concat([{ label: '以後都唔使', text: '以後都唔使' }])
  });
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
  // "逢星期六日唔使叫我": those days off, not the whole alarm
  var off = /週末|周末|weekends?/i.test(s) ? [0, 6] : /(?:逢|每個?)(?:星期|禮拜|周|週)/.test(s) ? (findDay(s).weekdays || []) : [];
  if (off.length && hit.length === 1 && hit[0].weekdays && hit[0].weekdays.length) {
    var old = hit[0], keep = old.weekdays.filter(function (d) { return off.indexOf(d) < 0; });
    if (keep.length && keep.length < old.weekdays.length) {
      var fresh = { label: old.label, hour: old.hour, minute: old.minute, weekdays: keep }, a = describe(old, ctx.now), b = describe(fresh, ctx.now);
      return confirm('將' + a[0] + ',改做' + b[0], 'Change ' + a[1] + ' to ' + b[1] + '.', { type: 'setAlarms', alarms: [fresh], replace: [old.id] }, '改好喇,' + b[0] + '。', 'Changed to ' + b[1] + '.');
    }
  }
  var w = listWords(hit, ctx);
  return confirm('取消鬧鐘,' + w[0], 'Cancel alarm: ' + w[1] + '.', { type: 'cancelAlarms', ids: hit.map(function (a) { return a.id; }) }, '取消咗喇。', 'Cancelled.');
}

// "改做每日", "星期一至五", "淨係響一次": which days. null when she said none.
function oftenOf(x) {
  if (/每日|每天|日日|天天|每朝|每晚|every ?day|daily/i.test(x)) return [0, 1, 2, 3, 4, 5, 6];
  if (/(?:星期|禮拜|週|周)一(?:至|到|去)(?:星期|禮拜)?五|返工(?:嘅)?日子?|平日|weekdays?|mon(?:day)?\s*(?:to|-|–)\s*fri/i.test(x)) return [1, 2, 3, 4, 5];
  if (/(?:星期|禮拜)六日|週末|周末|weekends?/i.test(x)) return [0, 6];
  if (/一次|唔(?:使|好)重複|不(?:用|要)?重複|淨係(?:聽日|今日|響一次)|once|唔好每日/i.test(x)) return [];
  return null;
}
function editAlarm(s, ctx, only) {
  var all = ctx.alarms || [];
  if (!all.length) return reply('你而家冇較到鬧鐘。你可以話:聽朝七點叫我起身。', 'There are no alarms to change.');
  var cut = s.search(/改做|改到|改成|改為|改去|改/), from = s.slice(0, cut), to = s.slice(cut);
  var hit = only || matchAlarms(from, ctx);
  if (hit && !hit.length) return reply('搵唔到嗰個鬧鐘。你有:' + listWords(all, ctx)[0] + '。', 'No alarm at that time. You have: ' + listWords(all, ctx)[1] + '.');
  if (!hit) { if (all.length > 1) return pickOne(all, s, 'edit', ctx); hit = all; }
  if (hit.length > 1) return pickOne(hit, s, 'edit', ctx);
  var old = hit[0], t = findTimes(to)[0], often = oftenOf(to), c1 = clockOf(old);
  if (t && !/改(?:做|到|成|為|去)/.test(to) && t.hour % 12 === c1[0] % 12 && t.minute === c1[1]) t = null;     // "改七點個鬧鐘": the 7:00 names the alarm
  if (often && !t) {                                     // only the days change
    var kept = { label: old.label };
    if (often.length) { kept.hour = c1[0]; kept.minute = c1[1]; kept.weekdays = often; }
    else { var d1 = new Date(ctx.now); d1.setHours(c1[0], c1[1], 0, 0); if (d1.getTime() <= ctx.now) d1.setDate(d1.getDate() + 1); kept.at = d1.getTime(); }
    var o1 = describe(old, ctx.now), n1 = describe(kept, ctx.now);
    return confirm('將' + o1[0] + ',改做' + n1[0], 'Change ' + o1[1] + ' to ' + n1[1] + '.', { type: 'setAlarms', alarms: [kept], replace: [old.id] }, '改好喇,' + n1[0] + '。', 'Changed to ' + n1[1] + '.');
  }
  var move = to.match(/遲|晚|後|早|前/), by = move && findDelay('計時' + to.replace(/改(?:做|到|成)?/, ''));
  if (by && /改(?:做|到|成)?(?:遲|晚|後|早|前)|(?:遲|早)(?:啲|咗)?/.test(to)) {          // "改遲半個鐘"
    var sign = /早|前/.test(move[0]) ? -1 : 1, c0 = clockOf(old), total = (c0[0] * 60 + c0[1] + sign * by.min + 1440) % 1440, later = { label: old.label };
    if (old.weekdays && old.weekdays.length) { later.hour = Math.floor(total / 60); later.minute = total % 60; later.weekdays = old.weekdays; } else later.at = old.at + sign * by.min * 60000;
    if (!later.at || later.at > ctx.now) { var o = describe(old, ctx.now), nw = describe(later, ctx.now); return confirm('將' + o[0] + ',改做' + nw[0], 'Change ' + o[1] + ' to ' + nw[1] + '.', { type: 'setAlarms', alarms: [later], replace: [old.id] }, '改好喇,' + nw[0] + '。', 'Changed to ' + nw[1] + '.'); }
  }
  if (!t) return reply('你想改做幾點,或者改邊幾日響呢?', 'Change it to what time, or which days? The wheels show it now.', { action: { type: 'alarmPicker', text: '改鬧鐘', replace: old.id }, pending: { kind: 'editTime', id: old.id } });
  var h = t.hour;
  if (!t.kind) { var oh = clockOf(old)[0]; h = oh >= 12 ? h % 12 + 12 : h % 12; }   // keep the same half of the day
  var fresh = { label: old.label };
  var days = often || old.weekdays || [];                 // "改做每日八點": the days change too
  if (days.length) { fresh.hour = h; fresh.minute = t.minute; fresh.weekdays = days; }
  else {
    var base = resolveDay(findDay(to), ctx.now) || new Date(old.at || ctx.now), d = new Date(base);
    d.setHours(h, t.minute, 0, 0);
    if (t.nextDay && clockOf(old)[0] > 4) d.setDate(d.getDate() + 1);
    if (d.getTime() <= ctx.now) d.setDate(d.getDate() + 1);
    fresh.at = d.getTime();
  }
  var a = describe(old, ctx.now), b = describe(fresh, ctx.now);
  return confirm('將' + a[0] + ',改做' + b[0], 'Change ' + a[1] + ' to ' + b[1] + '.', { type: 'setAlarms', alarms: [fresh], replace: [old.id] }, '改好喇,' + b[0] + '。', 'Changed to ' + b[1] + '.');
}
// ---------- timers ----------
// "二十分鐘", "60秒", "個半鐘", "兩分半鐘", "1 hour 30 min" -> seconds. 0: no length in it. `left` is what else was said.
var SMALL_EN = { half: 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty-five': 45, 'forty five': 45, fifty: 50, sixty: 60, ninety: 90 };
function timeLength(text) {
  var x = ' ' + String(text || '').replace(/兩/g, '二').replace(/两/g, '二').replace(/点/g, '點') + ' ', sec = 0, en = '(\\d+(?:\\.\\d+)?|half an?|an?|' + Object.keys(SMALL_EN).filter(function (k) { return k.length > 2; }).join('|') + ')', zhN = '(\\d+(?:\\.\\d+)?|[零一二三四五六七八九十百]+)';
  var value = function (w) { w = String(w).trim().toLowerCase().replace(/^half an?$/, 'half'); return SMALL_EN[w] !== undefined ? SMALL_EN[w] : /^[\d.]+$/.test(w) ? +w : num(w) || 0; };
  var take = function (re, f) { x = x.replace(re, function () { sec += f.apply(null, arguments); return ' '; }); };
  take(new RegExp('\\b' + en + ' ?(?:hours?|hrs?) and (?:a )?half\\b', 'i'), function (a, n) { return value(n) * 3600 + 1800; });
  take(new RegExp('\\b' + en + ' and a half (hours?|hrs?|minutes?|mins?)\\b', 'i'), function (a, n, u) { return (value(n) + 0.5) * (/^h/i.test(u) ? 3600 : 60); });
  take(new RegExp('\\b' + en + ' ?(?:hours?|hrs?|h)\\b', 'i'), function (a, n) { return value(n) * 3600; });
  take(new RegExp('\\b' + en + ' ?(?:minutes?|mins?|m)\\b', 'i'), function (a, n) { return value(n) * 60; });
  take(new RegExp('\\b' + en + ' ?(?:seconds?|secs?|s)\\b', 'i'), function (a, n) { return value(n); });
  take(new RegExp(zhN + ' ?個半 ?(?:鐘頭|鐘|小時)'), function (a, n) { return value(n) * 3600 + 1800; });
  take(/個半 ?(?:鐘頭|鐘|小時)/, function () { return 5400; });
  take(/半個? ?(?:鐘頭|鐘|小時)(?!意)/.test(x) && !/分半鐘/.test(x) ? /半個? ?(?:鐘頭|鐘|小時)/ : /^$/, function () { return 1800; });
  take(new RegExp(zhN + ' ?分半(?:鐘)?'), function (a, n) { return value(n) * 60 + 30; });
  take(/半分鐘/, function () { return 30; });
  take(new RegExp(zhN + ' ?個? ?(?:鐘頭|小時|鐘(?!意))(?:半)?'), function (a, n) { return value(n) * 3600 + (/半$/.test(a) ? 1800 : 0); });
  take(new RegExp(zhN + ' ?分(?:鐘)?(?!之)'), function (a, n) { return value(n) * 60; });
  take(new RegExp(zhN + ' ?個字'), function (a, n) { return value(n) * 300; });
  take(new RegExp(zhN + ' ?秒(?:鐘)?'), function (a, n) { return value(n); });
  return { sec: Math.round(sec), left: x.trim() };
}
function lengthWords(sec) {
  var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), c = sec % 60, n = function (v) { return v === 2 ? '兩' : zh(v); };
  var say = !h && m === 30 && !c ? '半個鐘' : h && m === 30 && !c ? n(h) + '個半鐘' : !h && m && c === 30 ? n(m) + '分半鐘' : (h ? n(h) + '個鐘' : '') + (m ? n(m) + '分鐘' : '') + (c ? n(c) + '秒' : '');
  var one = function (v, w) { return v ? v + ' ' + w + (v === 1 ? '' : 's') : ''; };
  return [say, [one(h, 'hour'), one(m, 'minute'), one(c, 'second')].filter(Boolean).join(' ')];
}
var TIMER_WORD = /計時器?|倒數|倒計時|定時器|\btimer\b|count ?down/i;
function runningTimers(ctx) { return (ctx.alarms || []).filter(function (a) { return a.timer && a.at > ctx.now; }).sort(function (a, b) { return a.at - b.at; }); }
function startTimer(sec, label, ctx) {
  if (sec > 86400) return reply('計時最長係一日。更耐嘅話,講日子同時間,我幫你較鬧鐘。', 'A timer can be up to one day. For longer, say the day and time.');
  var w = lengthWords(sec), end = new Date(ctx.now + sec * 1000);
  return reply('好,' + (label ? label + ',' : '') + w[0] + '之後會響。', 'OK, ringing in ' + w[1] + (label ? ' (' + label + ')' : '') + ', at ' + enTime(end.getHours(), end.getMinutes()) + '.', { action: { type: 'setAlarms', alarms: [{ at: ctx.now + sec * 1000, label: label, timer: sec }] } });
}
function timerTalk(text, ctx) {
  var x = simpleShai(String(text || '')).trim().replace(/[。，,.!?！？]+$/g, ''), on = runningTimers(ctx), named = TIMER_WORD.test(x);
  if (x.length > 50 || (ctx.pending && !/^steps$/.test(ctx.pending.kind)) || /鬧鐘|天氣|youtube|google|點樣|點用|how (?:to|do)/i.test(x)) return null;
  // how long is left?
  if ((named || on.length) && /仲(?:有|要|剩)(?:返)?(?:幾耐|幾多|多久|幾分鐘|幾多分鐘)|還(?:有|要|剩)(?:多久|多少|幾分鐘)|剩(?:返|下)?(?:幾耐|幾多|多少)|(?:how much|how long).{0,14}(?:left|remain|timer)|time (?:is )?left/i.test(x) && !/bus|巴士|車|地鐵|[a-z]\d{1,3}\b/i.test(x)) {
    if (!on.length) return reply('而家冇計緊時。', 'No timer is running.');
    var left = on.slice(0, 3).map(function (a) { var sec = Math.max(1, Math.round((a.at - ctx.now) / 1000)); if (sec > 600) sec = Math.round(sec / 60) * 60; var w = lengthWords(sec); return [(a.label ? a.label + ',' : '') + '仲有' + w[0], (a.label ? a.label + ': ' : '') + w[1] + ' left']; });
    var r = reply(left.map(function (l) { return l[0]; }).join(';') + '。', left.map(function (l) { return l[1]; }).join('; ') + '.');
    r.written = toMandarin(r.say).replace(/仲有/g, '還有');
    return r;
  }
  if (!named) return null;
  var ids = function (list) { return list.map(function (a) { return a.id; }); };
  if (/繼續|恢復|再開始|\b(?:resume|continue|unpause)\b/i.test(x)) {
    var held = on.filter(function (a) { return a.paused; });
    return held.length ? reply('好,繼續計時。', 'Timer running again.', { action: { type: 'resumeTimers', ids: ids(held) } }) : reply(on.length ? '個計時一直行緊。' : '而家冇計緊時。', on.length ? 'It is already running.' : 'No timer is running.');
  }
  if (/暫停|停一停|停住先|\b(?:pause|hold)\b/i.test(x)) {
    var going = on.filter(function (a) { return !a.paused; });
    return going.length ? reply('暫停咗。想繼續就話我知。', 'Timer paused.', { action: { type: 'pauseTimers', ids: ids(going) } }) : reply(on.length ? '已經暫停緊。' : '而家冇計緊時。', on.length ? 'It is already paused.' : 'No timer is running.');
  }
  if (/停|取消|唔使|唔要|熄|閂|刪|不要|不用|\b(?:stop|cancel|end|turn off|delete|clear)\b/i.test(x)) {
    return on.length ? reply('停咗計時喇。', 'Timer stopped.', { action: { type: 'cancelAlarms', ids: on.map(function (a) { return a.id; }) } }) : reply('而家冇計緊時。', 'No timer is running.');
  }
  if (/買|記低|提我買|清單/.test(x)) return null;
  var l = timeLength(x);
  if (!l.sec) return findTimes(x).length ? null : reply('計幾耐呢?', 'How long?', { action: { type: 'timerPicker' }, pending: { kind: 'timer' }, buttons: [5, 10, 20, 30].map(function (m) { return { label: m + ' 分鐘', text: m + '分鐘' }; }) });
  var label = l.left.replace(new RegExp(TIMER_WORD.source, 'ig'), ' ').replace(/幫我|唔該|麻煩你?|請|我想|我要|較(?:返|個)?|設(?:定)?|開(?:始)?|整|一?個|之後|以後|後|叫我|提(?:醒)?我|通知我|響|得唔得|呀|啊|啦|喇|嘅|的|\b(?:please|can you|could you|set|start|make|a|an|the|for|of|on|with|and|in|to|me|my|up|remind|ring|doudou)\b/ig, ' ').replace(/\s+/g, ' ').trim();
  return startTimer(l.sec, /^[\w\s]{0,2}$/.test(label) ? '' : label.slice(0, 12), ctx);
}
