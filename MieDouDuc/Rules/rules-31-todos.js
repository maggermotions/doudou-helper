// Her to-do list: add, ask, tick off, delete
// ---------- to-do list (saved in Apple's Reminders app) ----------

function addTask(s, ctx) {
  var put = s.match(/^(?:記低)?(?:幫我|將|把)*(.+?)(?:加|放|寫|擺)(?:落|入|到)(?:去)?(?:個|張|我嘅|我)*清單(?:度|入面|上面)?$/);
  if (put) s = '記低' + put[1];          // "牛奶加落清單": what she wants comes first
  s = s.replace(/^.*清單(?:上面|入面|度)?(?:加|寫)(?:多|上|埋|入|返)?/, '記低');
  var title = stripTime(s.replace(/^.*?(?:記低|寫低|記住|加落清單|加入清單|加落去|提醒我|提我|記得)/, ''))
    .replace(/^(?:我要|我|要|話|去)(?=.{2})/, '').replace(/(?:落|入|加落|加入)(?:去)?(?:張|個)?(?:清單|list)$/i, '').replace(/(?:呀|啊|啦|喇|吖|唔該)+$/g, '').trim();
  if (isMixed(s) || isMixed(title)) title = title.replace(/[A-Za-z][A-Za-z' ]*[A-Za-z]/g, function (x) { return inChineseThing(x) || x; }).replace(/([一-鿿]) +(?=[一-鿿])/g, '$1').trim();
  var bits = title.replace(/^買/, '').split(/[ 、,]+|同埋|同/).filter(Boolean);
  if (bits.length > 1 && bits.every(isThing)) title = (/^買/.test(title) ? '買' : '') + bits.join('、');
  if (!title) return reply('你想我記低啲咩呢?', 'What should I write down?', { pending: { kind: 'task' } });
  var w = taskWhen(s, ctx.now);
  if (!w) return askTaskWhen('記低咗喇:' + title + '。', 'Saved to Reminders: ' + title + '. ', title, ctx, { type: 'addTask', title: title, due: null, hasTime: false });
  var words = taskWords(w, ctx.now), add = { type: 'addTask', title: title, due: w.due, hasTime: w.hasTime, every: w.hasTime ? w.every : '', days: w.days };
  if (!w.hasTime) return askTaskTime('記低咗喇:' + words[0] + ',' + title + '。', 'Saved to Reminders: ' + title + ' (' + words[1] + '). ', title, s, add);
  return reply('記低咗喇:' + words[0] + ',' + title + '。', 'Saved to Reminders: ' + title + ' (' + words[1] + ').', { buttons: [{ label: '📋 睇清單', text: '睇清單' }], action: add });
}

// How often: '' once, or daily, weekly, monthly, yearly. null: she didn't say.
function howOften(s) {
  if (/每日|日日|每天|天天|每朝|每晚|朝朝|晚晚|every ?day|daily/i.test(s)) return { every: 'daily', days: [] };
  var d = findDay(s);
  if (d.weekdays) return { every: 'weekly', days: d.weekdays };
  if (/(?:逢|每個?|逢每個?)(?:星期|禮拜|週|周)|every ?week|weekly/i.test(s)) return { every: 'weekly', days: [] };
  if (/(?:逢|每個?)月|月月|every ?month|monthly/i.test(s)) return { every: 'monthly', days: [] };
  if (/(?:逢|每)年|年年|every ?year|yearly/i.test(s)) return { every: 'yearly', days: [] };
  if (/[一1]次|唔(?:使|好|要|需要)?重複|once/i.test(s)) return { every: '', days: [] };
  return null;
}
// When to remind her of something to do. null: no day, time or repeat in it.
function taskWhen(s, now, half) {
  var delay = findDelay(s), often = howOften(s), t = findTimes(s)[0], day = findDay(s);
  if (delay && delay.min > 0) return { due: now + delay.min * 60000, hasTime: true, every: '', days: [], said: true };
  var d = /下個?(?:星期|禮拜|週|周)(?![一二三四五六日天])/.test(s) ? resolveDay({ offset: 7 }, now) : resolveDay(day, now);
  if (!d && !t && !(often && often.every)) return null;
  var h = t ? t.hour : 9, mi = t ? t.minute : 0, unsure = false;
  if (t && !t.kind) {
    if (half) h = applyPeriod(h, half);
    else if (h < 7) h += 12;                            // "三點開會" means 3 PM
    else if (h < 12) unsure = true;
  }
  var r = { hasTime: !!t, every: often ? often.every : '', days: often ? often.days : [], said: !!often, unsure: unsure };
  var at = d || new Date(new Date(now).setHours(0, 0, 0, 0));
  at.setHours(h, mi, 0, 0);
  if (t && t.nextDay) at.setDate(at.getDate() + 1);
  if (d && unsure && at.getTime() <= now && at.getTime() + 432e5 > now) { at.setHours(h + 12); r.unsure = false; }
  if (r.days.length) { while (r.days.indexOf(at.getDay()) < 0 || at.getTime() <= now) at.setDate(at.getDate() + 1); }
  else if (!d && at.getTime() <= now) {
    if (unsure && at.getTime() + 432e5 > now) { at.setHours(h + 12); r.unsure = false; }      // nine has passed: tonight
    else at.setDate(at.getDate() + 1);
  }
  if (at.getTime() <= now && r.every === 'daily') at.setDate(at.getDate() + 1);
  if (at.getTime() <= now && r.every === 'monthly') at.setMonth(at.getMonth() + 1);
  if (at.getTime() <= now && r.every === 'yearly') at.setFullYear(at.getFullYear() + 1);
  r.due = at.getTime();
  r.past = !!t && r.due <= now;
  return r;
}
// "逢星期三朝早九點正", for saying back what was saved.
function taskWords(w, now) {
  var d = new Date(w.due), day = sayDate(d, now);
  if (w.every === 'daily') day = ['每日', 'every day'];
  if (w.every === 'weekly') day = sayDays(w.days && w.days.length ? w.days : [d.getDay()]);
  if (w.every === 'monthly') day = ['每個月' + zh(d.getDate()) + '號', 'every month on day ' + d.getDate()];
  if (w.every === 'yearly') day = ['每年' + zh(d.getMonth() + 1) + '月' + zh(d.getDate()) + '號', 'every year on ' + (d.getMonth() + 1) + '/' + d.getDate()];
  return [day[0] + (w.hasTime ? sayTime(d.getHours(), d.getMinutes()) : ''), day[1] + (w.hasTime ? ' ' + enTime(d.getHours(), d.getMinutes()) : '')];
}
var NO_REMINDER = { label: '唔使提', text: '唔使提' }, PICK_TIME = { label: '⏰ 自己揀', text: '設提醒時間' };
// It's saved first and asked about afterwards, so walking away loses nothing.
function askTaskWhen(say, en, title, ctx, action) {
  var evening = new Date(ctx.now).getHours() < 19;
  return reply(say + '想我幾時提你呢?', en + 'When should he remind her?', {
    action: action || null, pending: { kind: 'taskWhen', title: title, text: '', again: { say: punctuate('想我幾時提你呢?'), en: 'When should he remind her?', buttons: [PICK_TIME, NO_REMINDER] } },
    buttons: [evening ? { label: '今晚七點', text: '今晚七點' } : { label: '明晚七點', text: '聽晚七點' }, { label: '明早九點', text: '聽朝九點' }, PICK_TIME, NO_REMINDER]
  });
}
function askTaskTime(say, en, title, text, action) {
  return reply(say + '幾點提你呢?', en + 'What time?', {
    action: action || null, pending: { kind: 'taskWhen', title: title, text: text },
    buttons: /今晚|聽晚|每晚|夜晚/.test(text) ? [{ label: '夜晚七點', text: '夜晚七點' }, { label: '夜晚九點', text: '夜晚九點' }, PICK_TIME]
      : [{ label: '朝早九點', text: '朝早九點' }, { label: '下晝三點', text: '下晝三點' }, { label: '夜晚七點', text: '夜晚七點' }, PICK_TIME]
  });
}
function scheduled(title, w, now, moon) {
  var words = taskWords(w, now), act = { type: 'scheduleTask', due: w.due, hasTime: true, every: w.every, days: w.days };
  if (moon && moon.length) { var clock0 = new Date(w.due), next0 = moonDue(moon, clock0.getHours(), clock0.getMinutes(), now), mw = moonNames(moon); return reply('好,' + mw[0] + sayTime(clock0.getHours(), clock0.getMinutes()) + '提你' + title + '。', 'OK: ' + mw[1] + ' at ' + enTime(clock0.getHours(), clock0.getMinutes()) + ' (' + title + ').', { action: { type: 'scheduleTask', due: next0, hasTime: true, every: 'moon', days: moon }, buttons: [{ label: '📋 睇清單', text: '睇清單' }] }); }
  if (w.said) return reply('好,' + words[0] + '提你' + title + '。', 'OK: ' + words[1] + ' (' + title + ').', { action: act, buttons: [{ label: '📋 睇清單', text: '睇清單' }] });
  // Once, unless she says otherwise. He doesn't ask and doesn't wait; the button is there if she wants it.
  return reply('好,' + words[0] + '提你。', 'OK: ' + words[1] + ', once.', {
    action: act, pending: { kind: 'taskRepeat', title: title, due: w.due, quiet: true }, buttons: [{ label: '📋 睇清單', text: '睇清單' }, { label: '🔁 要重複', text: '重複' }]
  });
}
// Her answer to "when?" or "again?". null: she is talking about something else.
function taskAnswer(s, p, ctx) {
  // "唔係七點係八點", "改做八點": the last time counts, in the same half of the day as before.
  var fixing = /^(?:唔係|唔啱|錯咗?|不是|不對|改做|改到|改成|改)/.test(s.trim());
  if (fixing) {
    var fixed = s.trim().replace(/^(?:唔係|唔啱|錯咗?|不是|不對|改做|改到|改成|改)(?:呀|啊|喇)?[ ,]*/, '');
    if (findTimes(fixed).length > 1 && /係|是/.test(fixed)) fixed = fixed.slice(Math.max(fixed.lastIndexOf('係'), fixed.lastIndexOf('是')) + 1);
    fixed = fixed.replace(/^(?:係|是|應該係|應該是)[ ,]*/, '').trim();
    if (findTimes(fixed).length) { s = fixed; if (p.due && !findPeriod(s) && !findTimes(s)[0].kind) s = (new Date(p.due).getHours() < 12 ? '朝早' : '下晝') + s; }
    else if (fixed.length > 1 && !howOften(fixed) && !taskWhen(fixed, ctx.now)) {          // he misheard the thing itself
      var name = (inChineseThing(fixed) || fixed).replace(/^(?:記低|買(?=.))/, ''), title = /^買/.test(p.title) ? '買' + name : name;
      return reply('改咗做' + title + '。', 'Changed to: ' + title + '.', { action: { type: 'renameTask', title: title }, pending: p.kind === 'taskWhen' ? { kind: 'taskWhen', title: title, text: p.text || '' } : { kind: 'taskRepeat', title: title, due: p.due }, buttons: (p.again && p.again.buttons) || [] });
    } else if (fixed) s = fixed;
  }
  // "豆腐", "仲有薑": the next thing for the list, not an answer
  var next = s.trim().replace(/^(?:仲有|仲要|還有|同埋|再加|加埋|另外|and|also)[ ,]*/i, '').replace(/(?:呀|啊|喇|啦)$/, '');
  if (next.split(/[ 、,]|同/).filter(Boolean).every(function (x) { return isThing(x.trim()); }) && next.trim()) return addTask('記低買' + next.replace(/^買/, ''), ctx);
  var bare = s.replace(/\s/g, ''), list = { buttons: [{ label: '📋 睇清單', text: '睇清單' }] };
  var no = /^(?:算|算喇|算啦|算數|取消|停|冇嘢|冇事|no|唔使|唔要|唔好|唔需要|唔知|唔記得|唔知道|諗唔起|忘記了?|忘了|未知|未決定|遲啲先?|遲些|之後先|隨便|冇所謂|later|notsure|idon'?tknow)(?:提|道|提醒|設|時間|喇|啦|呀|我|你|住|多謝|謝謝|唔該|晒|了|thanks)*$/i.test(bare);
  // "記低買蛋" or "聽日天氣點" in the middle of it is a new request.
  var rest = stripTime(s).replace(/提醒|提|我|你|要|想|好|啦|吧|喇|呀|就|係|喺|左右|大概|鐘|重複|淨係|只係|每個?|逢|下個?|星期|禮拜|月|年|[一1]次|得|嘅|咁|嗰日|正/g, '').replace(/\s/g, '');
  if (!no && rest.length > 1 && intent(s)) return null;
  if (p.kind === 'taskRepeat') {
    if (no || /^(?:唔使重複|唔重複|唔好重複)/.test(bare)) return reply('好,淨係提一次。', 'OK, just once.', list);
    var often = howOften(s);
    if (findTimes(s).length || (!often && taskWhen(s, ctx.now))) return taskAnswer(s, { kind: 'taskWhen', title: p.title, text: '', due: p.due }, ctx);      // she changed the time instead
    if (often && !often.every) return reply('好,淨係提一次。', 'OK, just once.', list);
    if (often) {
      var due = new Date(p.due);
      if (often.days.length) while (often.days.indexOf(due.getDay()) < 0) due.setDate(due.getDate() + 1);
      return scheduled(p.title, { due: due.getTime(), hasTime: true, every: often.every, days: often.days, said: true }, ctx.now, p.moon);
    }
    if (p.quiet && YES.test(bare.replace(/多謝|唔該|謝謝/g, '') || '好')) return reply('好。', 'OK.', list);
    if (YES.test(bare) || /^(?:要|重複|要重複)(?:呀|啊)?$/.test(bare)) return reply('每日,每個星期,定係每個月?', 'Every day, every week or every month?', {
      pending: { kind: 'taskRepeat', title: p.title, due: p.due }, buttons: [{ label: '每日', text: '每日' }, { label: '每個星期', text: '每個星期' }, { label: '每個月', text: '每個月' }]
    });
    return null;
  }
  if (no) return reply(p.text ? '好。已經記低咗。' : '好,唔提你。已經記低咗。', 'OK, no time set. It is on the list.', list);
  var half = p.unsure ? findPeriod(s) || (/早|朝/.test(s) ? 'am' : /夜|晚/.test(s) ? 'eve' : null) : null;
  var text = findTimes(s).length && findDay(s).offset != null ? s : ((p.text || '') + ' ' + s).trim();
  if (p.unsure && findTimes(s).length) text = s;
  if (p.due && !resolveDay(findDay(s), ctx.now) && !howOften(s)) text = (new Date(p.due).getMonth() + 1) + '月' + new Date(p.due).getDate() + '號 ' + s;      // same day, another time
  if (!findTimes(s).length && !findDelay(s) && !half && !taskWhen(s, ctx.now)) {
    if (YES.test(bare)) return askTaskWhen('好。', 'OK. ', p.title, ctx);
    if (!findPeriod(s)) return null;
    return askTaskTime('', '', p.title, text);                                  // "夜晚" on its own
  }
  var w = half ? taskWhen(p.text, ctx.now, half === 'eve' ? 'pm' : half) : taskWhen(text, ctx.now);
  if (!w) return null;
  if (!w.hasTime) return askTaskTime(taskWords(w, ctx.now)[0] + ',', taskWords(w, ctx.now)[1] + '. ', p.title, text);
  if (w.unsure) return reply('係朝早定係夜晚呢?', 'Morning or evening?', {
    pending: { kind: 'taskWhen', title: p.title, text: text, unsure: true }, buttons: [{ label: '☀️ 朝早', text: '朝早' }, { label: '🌙 夜晚', text: '夜晚' }]
  });
  if (w.past) return reply('嗰個時間已經過咗喇。你想改幾點呢?', 'That time has already passed. What time instead?', { pending: { kind: 'taskWhen', title: p.title, text: '' }, buttons: [PICK_TIME] });
  return scheduled(p.title, w, ctx.now, p.moon);
}
var ADD_TASK = { label: '＋ 記低一樣', text: '記低' };
// "今日夜晚六點正", "星期六", or "" for something without a day
function whenOf(x, now) {
  if (!x.due) return '';
  var d = new Date(x.due * 1000), a = new Date(now), gap = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  var day = gap === 0 ? '今日' : gap === 1 ? '聽日' : gap === 2 ? '後日' : gap === -1 ? '尋日' : gap > 2 && gap < 7 ? '星期' + WEEK[d.getDay()] : zh(d.getMonth() + 1) + '月' + zh(d.getDate()) + '號';
  return day + (x.timed ? sayTime(d.getHours(), d.getMinutes()) : '');
}
// Reads the list out, with the day and hour of each. `days`: only those, such as "聽日".
function readList(ctx, day) {
  var t = (ctx.tasks || []).slice(), start = null, length = 1, name = '';
  if (day === 'week') { start = new Date(ctx.now); length = 7; name = '呢七日'; }
  else if (day) { var probe = noted('嘢', day, '', ctx), at = probe.action && probe.action.due; if (at) { start = new Date(at); name = whenOf({ due: at / 1000 }, ctx.now); } }
  var some = t;
  if (start) {
    var from = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime(), to = from + length * 864e5, today = from <= ctx.now;
    some = t.filter(function (x) { return x.due ? x.due * 1000 < to && (x.due * 1000 >= from || today) : today; });          // today takes in what is overdue, and what has no day
  }
  var left = (ctx.doses || []).filter(function (d) { return (d.left || []).length; }).length, pills = left && (!start || (start.getTime() <= ctx.now + 1 || name === '今日')) ? '今日仲有藥未食。' : '';
  var extra = { list: true, buttons: [] };          // the list has its own ＋ 加一件 beside 要做的事
  if (!some.length) return reply((name || '清單上面') + '冇嘢要做。' + pills + (start && t.length ? '清單上面仲有' + countWord(t.length) + '樣嘢。' : ''), (start ? 'Nothing to do then. ' : 'The to-do list is empty. ') + (t.length && start ? t.length + ' on the whole list.' : ''), extra);
  // More than 3: say only how many. She can ask for the list, or look at the screen.
  if (some.length > 3) return reply((name ? name + '有' : '你有') + countWord(some.length) + '樣嘢要做。' + pills, some.length + ' to do.', extra);
  var top = some.slice(0, 3);
  return reply((name ? name + '有' : '你有') + countWord(some.length) + '樣嘢要做:' + top.map(function (x) { var w = whenOf(x, ctx.now); if (name && w.indexOf(name) === 0) w = w.slice(name.length); return (w ? w + ',' : '') + x.title; }).join(';') + '。' + pills,
    some.length + ' to do: ' + top.map(function (x) { return x.title; }).join('; ') + '.', extra);
}
// "有冇嘢要提我?", "我聽日有咩做?", "is there anything I should remember?" The question is made of nothing but these words.
var ASK_ZH = /都都|話(?:俾|畀|給)我(?:知|聽)|[讀講說念](?:返|出嚟|出來|下|俾|畀|給)*(?:我)?(?:聽)?|告訴我|幫我|唔該|請|可唔可以|可不可以|而家|現在|等陣|等下|跟住|之後|接住|今個|呢個|這個|下個|有冇|有無|有沒有|係咪|是不是|會唔會|得唔得閒?|唔好|不要|唔記得|冇記|忘記|忘了|記住|記得|記低|提醒事項|提醒|提示|提|事項|清單|安排|節目|計劃|行程|得閒|有空|需要|應該|未做|要做|什麼|乜嘢|咩嘢|任何|其他|所有|全部|幾多|星期|禮拜|週|事情|東西|要|想|做|有|冇|沒|仲|還|咩|乜|啲|些|嘢|野|事|約|好|咗|了|未|冇|係|是|嘅|的|樣|件|個|我|你|呀|啊|嗎|呢|㗎|架|喇|啦|睇|下|吓|今|\s/g;
var ASK_EN = /\b(?:hey|hi|ok|doudou|so|please|can|could|would|you|tell|read|show|give|me|my|out|loud|again|is|are|was|there|anything|any|something|everything|all|else|that|i|i'm|we|should|need|needs|have|has|got|get|to|do|does|did|for|of|on|in|at|the|a|an|what|what's|whats|which|remind|reminding|reminders?|remember|forget|forgot|forgotten|forgetting|to-?dos?|tasks?|things?|stuff|lists?|schedule|scheduled|agenda|plans?|planned|appointments?|coming|up|left|still|supposed|going|happening|busy|free|this|next|week|day|now|later|about|know|want|if)\b/ig;
function askList(text, ctx) {
  var x = String(text || '').trim().replace(/[’‘]/g, "'").replace(/[。，,.!?！？]+/g, ' ').trim(), han = /[一-鿿]/.test(x), days = pieces(x, DAYS);
  if (!x || x.length > 70) return null;
  var rest = x.replace(DAYS, ' ').replace(HOURS, ' ');
  if (!(han ? /有冇|有無|有沒有|咩|乜|什麼|係咪|是不是|嗎|得唔得|幾多|所有|全部|[讀念]/.test(x) : /^(?:(?:hey|hi|ok|doudou|so|please|can you|could you)[, ]+)*(?:is|are|do|does|did|what|what's|whats|which|any|anything|read|tell|show|am|have|should)\b/i.test(x))) return null;
  if (!(han ? /提|記|做|安排|節目|計劃|行程|得閒|有空|清單|未|約|todo|to-?do|list|reminder|事/i.test(x) : /remind|remember|forg[eo]t|to-?do|task|\blist|schedule|agenda|plan|appointment|need to do|have to do|supposed to|what do i have|anything (?:on|for)|busy|free/i.test(x))) return null;
  if (han && /^(?:幫我|唔該|你)*(?:做|想做)|^你/.test(x) && !/提|記|清單/.test(x)) return null;                   // "你做緊咩?" is about him
  rest = rest.replace(ASK_EN, ' ').replace(ASK_ZH, '').trim();
  if (rest) return null;
  return readList(ctx, days[0] || (/(?:今個?|呢個|這個?) ?(?:星期|禮拜|週)|\bthis week\b/i.test(x) ? 'week' : ''));
}
// "幾時睇醫生?": on her list first, before anybody looks it up online. null when it isn't about something of hers.
var WHEN = /幾時|幾點(?:鐘)?|邊日|邊一日|幾號|星期幾|禮拜幾|什麼時候|哪天|哪一天|\b(?:when|what (?:time|day))\b/i;
var MINE = /睇醫生|看醫生|醫生|覆診|複診|睇牙|看牙|牙醫|約咗|約了|預約|appointment|doctor|dentist/i;
function whenTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+/g, ' ').trim();
  if (ctx.pending || x.length > 40 || !WHEN.test(x) || /藥|開門|閂門|關門|收工|開檔|營業|到站|巴士|地鐵|\b(?:bus|train|subway|open|close|medicine|pill)\b|天氣|落雨|而家|現在|提(?:醒)?我|叫我|記低|上網|google|youtube|好日子|吉日|啱|適合/i.test(x)) return null;
  var core = x.replace(DAYS, ' ').replace(new RegExp(WHEN.source, 'ig'), ' ').replace(/\b(?:is|my|the|do|i|have|to|am|seeing|see|go(?:ing)?|did|for|with|at|on|it|next)\b/ig, ' ').replace(/我哋|我|要|去|係|嘅|的|呀|啊|呢|喇|個|下次|下一次|約咗|約了|約|有冇|是|㗎|架|話過|記低咗|\s/g, '');
  var kin = /醫生|覆診|複診|doctor/i.test(x) ? /医生|醫生|复诊|覆诊|覆診|複診|doctor|\bdr\b/i : /牙|dentist/i.test(x) ? /牙|dentist/i : null;
  var hit = (ctx.tasks || []).filter(function (t) { return (core.length > 1 && (has(t.title, core) || (t.title.length > 1 && has(core, t.title)))) || (kin && kin.test(t.title)) || (/appointment|預約|約/.test(x) && /约|約|appointment/i.test(t.title)); });
  if (!hit.length) return MINE.test(x) ? reply('清單上面冇寫。你想我記低嘅話,話我知係幾時。', "It isn't on her list. She can tell him when it is.", { buttons: [{ label: '📋 睇清單', text: '睇清單' }] }) : null;
  var r = reply(hit.slice(0, 3).map(function (t) { var w = whenOf(t, ctx.now); return w ? t.title + '係' + w : t.title + ',冇寫時間'; }).join(';') + '。', hit.slice(0, 3).map(function (t) { var d = t.due && new Date(t.due * 1000); return t.title + ': ' + (d ? sayDate(d, ctx.now)[1] + (t.timed ? ' ' + enTime(d.getHours(), d.getMinutes()) : '') : 'no time written'); }).join('; ') + '.', { buttons: [{ label: '📋 睇清單', text: '睇清單' }] });
  r.written = punctuate(hit.slice(0, 3).map(function (t) { var w = whenOf(t, ctx.now); return w ? t.title + '是' + toMandarin(w) : t.title + ',沒寫時間'; }).join(';') + '。');
  return r;
}
// "我唔記得咗鎖匙擺喺邊": not a thing to do. If she once had it written down, he tells her.
function whereIsIt(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, ''), things = /鎖匙|鑰匙|眼鏡|銀包|錢包|電話|手機|遙控|證件|護照|存摺|張卡|\b(?:keys?|glasses|wallet|purse|phone|remote|passport)\b/i;
  var lost = /(?:唔記得|唔知|忘記|忘了|不記得).{0,10}(?:擺|放|擱|收)(?:咗|了|低|到)*(?:喺|在|去)?(?:咗)?(?:邊|哪)|(?:擺|放|收)(?:咗|了)?(?:喺|在|去)(?:邊|哪)/.test(x) || (/唔見咗|唔見了|不見了|搵唔到|找不到|冇咗|\b(?:lost|can'?t find|where (?:is|are|did i put))\b/i.test(x) && things.test(x));
  if (ctx.pending || !lost || /記低|提我|路/.test(x)) return null;
  if (/電話|手機|\bphone\b/i.test(x) && !/遙控|殼|號碼|number/i.test(x)) return reply('部電話喺你手度呀!', 'The phone is in her hand.');
  var core = (x.match(things) || [''])[0], hit = core ? (ctx.tasks || []).filter(function (t) { return has(t.title, core); }) : [];
  if (hit.length) return reply('你記低過:' + hit[0].title + '。', 'She once wrote down: ' + hit[0].title + '.');
  return reply('我冇記錄喎。慢慢諗下,最後喺邊度用過佢。下次話我知「記低鎖匙喺抽屜」,我就幫你記住。', 'No note about that. Next time she can tell him where she puts it.');
}
// "每逢初一十五提我食齋": every month, by the lunar calendar.
function moonNames(days) { return ['每個月農曆' + days.map(function (d) { return d === 15 ? '十五' : moonDay(d); }).join('同'), 'lunar day ' + days.join(' and ') + ' of every month']; }
function moonDue(days, h, mi, now) {
  var d = new Date(now), n = dayNumber(d.getFullYear(), d.getMonth() + 1, d.getDate());
  for (var k = n; k < n + 70; k++) { var a = dateOf(k), o = moonOf(a[0], a[1], a[2]), at = new Date(a[0], a[1] - 1, a[2], h, mi).getTime(); if (o && days.indexOf(o.d) >= 0 && at > now) return at; }
  return null;
}
function moonTask(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, '');
  if (ctx.pending || !/每|逢|\bevery\b/i.test(x) || /年|每日|日日/.test(x)) return null;
  var re = /初[一二三四五六七八九十]|(?:二十|廿)[一二三四五六七八九]?(?![號日點分])|十五(?![號日點分個])/g, found = x.match(re);
  if (!found || !(/初/.test(x) || /農曆|舊曆|陰曆|月圓/.test(x)) || !/提|記|叫|拜|食|吃|remind/i.test(x)) return null;
  var days = found.map(moonNumber).filter(function (d, i, all) { return d && all.indexOf(d) === i; }).sort(function (a, b) { return a - b; });
  var s = clean(fromEnglish(fromMandarin(x))), t = findTimes(s)[0], h = t ? (!t.kind && t.hour < 7 ? t.hour + 12 : t.hour) : 9, mi = t ? t.minute : 0;
  var what = stripTime(s.replace(re, ' ')).replace(/每個?月|每逢|逢|每個?|農曆|舊曆|陰曆|嘅|幫我|唔該|提醒|提|記低|記得|叫|我|要|都|同埋|嘅時候/g, ' ').replace(/(?:^| )(?:同|和|、)(?= |$)/g, ' ').replace(/^[\s、同和]+|\s+/g, '').replace(/(?:呀|啊|啦|喇)$/, '');
  if (!days.length || !what) return null;
  var due = moonDue(days, h, mi, ctx.now), w = moonNames(days); if (!due) return null;
  return reply('記低咗喇:' + w[0] + ',' + what + '。' + sayTime(h, mi) + '提你。', 'Saved to Reminders: ' + what + ', ' + w[1] + ' at ' + enTime(h, mi) + '.', {
    action: { type: 'addTask', title: what, due: due, hasTime: true, every: 'moon', days: days }, pending: { kind: 'taskWhen', title: what, text: '', moon: days, due: due, quiet: true },
    buttons: t ? [{ label: '📋 睇清單', text: '睇清單' }] : [{ label: '夜晚七點', text: '夜晚七點' }, { label: '📋 睇清單', text: '睇清單' }]
  });
}
function listTasks(ctx) {
  return readList(ctx, '');
}
function finishTask(s, ctx) {
  var words = s.replace(/搞掂|做完|[做買食交洗寄打倒淋拎攞還去睇掃煮換整飲約見]咗|完成|剔走|剔咗|刪除|取消|唔使|清單|我|已經|喇|啦|嘅|呢樣|嗰樣|件事/g, '').trim();
  var t = ctx.tasks || [];
  if (!t.length) return reply('清單上面冇嘢要做。', 'The to-do list is empty.');
  var hit = words ? t.filter(function (x) { return has(x.title, words) || has(words, x.title); }) : (t.length === 1 ? t : []);
  if (hit.length !== 1) {
    var some = (hit.length ? hit : t).slice(0, 4);
    return reply('係邊一樣呢?', 'Which one is finished?', { pending: { kind: 'done' }, buttons: some.map(function (x) { return { label: x.title, text: x.title, id: x.id }; }) });
  }
  return markDone(hit[0]);
}
// "刪除買牛奶", "唔要買牛奶喇": takes it off without marking it done. Returns null if she isn't talking about the list.
function deleteTask(s, ctx) {
  var t = ctx.tasks || [], words = s.replace(/^(?:幫我|唔該|將|把)+/, '').replace(/清單(?:上面?|入面|裡面|度)?嘅?|刪除|刪走|刪咗?|移除|取消|攞走|唔要|唔使|佢|呢樣|嗰樣|件事|喇|啦|呀|嘅$/g, '').trim();
  var hit = words.length > 1 ? t.filter(function (x) { return has(x.title, words) || has(words, x.title); }) : [];
  if (!hit.length && !/清單/.test(s)) return null;
  if (!t.length) return listTasks(ctx);
  if (hit.length !== 1) {
    return reply('想刪除邊一樣呢?', 'Which one should be deleted?', { pending: { kind: 'delete' }, buttons: (hit.length ? hit : t).slice(0, 4).map(function (x) { return { label: x.title, text: x.title, id: x.id }; }) });
  }
  return confirm('刪除「' + hit[0].title + '」', 'Delete: ' + hit[0].title + '.', { type: 'deleteTask', id: hit[0].id }, '刪除咗喇。', 'Deleted.');
}
function markDone(x) { return reply('好嘢,「' + x.title + '」剔咗喇。', 'Checked off: ' + x.title + '.', { action: { type: 'finishTask', id: x.id } }); }

// ---------- "set a reminder for Saturday" ----------
// The asking (幫我 set 個提醒, 星期六提醒我, "set a reminder for") is taken off; the day, the hour and the thing itself are kept.
var WDAY = '(?:mon|tues|wednes|thurs|fri|satur|sun)day';
var DAYS = new RegExp('(?:(?:呢|這|今|下)(?:一)?個?|下下個?)?(?:星期|禮拜|週|周)(?:[一二三四五六日天]|末)|大後日|大後天|後日|後天|聽日|聽朝|聽晚|明天|明早|明晚|今日|今天|今晚|(?:\\d{1,2}|[一二三四五六七八九十]{1,2})月(?:\\d{1,2}|[一二三四五六七八九十廿]{1,3})(?:號|日)|(?:\\d{1,2}|[一二三四五六七八九十廿]{1,3})號(?!線|車|巴|公|房|門|碼)|(?:\\b(?:on|for|this|next|coming) )*\\b' + WDAY + '\\b(?: (?:morning|afternoon|evening|night))?|\\b(?:for )?(?:tomorrow|tonight|today)(?: (?:morning|afternoon|evening|night))?\\b', 'ig');
var HOURS = /(?:朝早|上晝|早上|上午|下晝|下午|夜晚|晚上|中午|晏晝|凌晨)? ?(?:[\d]{1,2}|十[一二]?|[一二兩三四五六七八九]) ?點(?:鐘|正|半|(?:[一二三四五]?十[一二三四五六七八九]?|\d{1,2})分?)?|(?:\b(?:at|for) )?\b\d{1,2}(?::\d\d)? ?(?:am|pm)\b|(?:\bat )\d{1,2}(?::\d\d)?\b|朝早|上晝|下晝|夜晚|晏晝|\bin the (?:morning|afternoon|evening)\b/ig;
var ASK_SET = /(?:(?:set ?up|set|設定|設置|設|加|整|開|新增|建立|create|make|add|put|較|定)(?:返|咗)? ?(?:一)?(?:個|an?|the|my)? ?)?(?:new )?(?:提醒(?:事項)?|提示|提提|reminders?)(?:事項)?/i;
function pieces(x, re) { return (String(x).match(re) || []).map(function (w) { return w.trim(); }); }
function remindTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, ''), p = ctx.pending, han = /[一-鿿]/.test(x);
  // He knows the day and asked what it's for.
  if (p && p.kind === 'task' && p.when) {
    if (/^(?:算|算喇|算啦|算數|取消|唔使喇?|唔使啦|冇嘢|冇事|cancel|stop|no|never ?mind)$/i.test(x.replace(/\s/g, ''))) return reply('好,算喇。', 'OK, never mind.');
    if (pieces(x, DAYS).length) return null;
    var what = x.replace(/^(?:幫我|唔該|提醒我|提我|記低|記住|remind me(?: to)?|to)+ ?/i, '');
    return noted(/(?:點|am|pm)/i.test(p.when) ? what.replace(HOURS, ' ') : what, pieces(p.when, DAYS)[0] || p.when, pieces(p.when + ' ' + what, HOURS)[0] || '', ctx);
  }
  if (!p && /^(?:幫我|唔該|我想|please |can you )*(?:取消|刪除?|唔要|cancel|delete|remove)/i.test(x) && ASK_SET.test(x) && pieces(x, DAYS).length && !/鬧鐘|alarm/i.test(x)) return decide('睇清單', Object.assign({}, ctx, { noted: true }));
  if (p || !x || x.length > 70 || /每|逢|every|daily|weekly|取消|刪|唔要|唔使|cancel|delete|remove|改|change|鬧鐘|alarm|食藥|吃藥|medicine|pill|\bmeds?\b|幾點|幾時|天氣|weather/i.test(x)) return null;
  var day = pieces(x, DAYS), hour = pieces(x, HOURS), rest = x;
  if (!day.length) return null;
  var noun = ASK_SET.test(x) && (/(?:提醒|提示|reminder)(?!我|你|下我|返我)/i.test(x)), me = /(?:提醒|提|remind)(?:下|返|番|吓)? ?(?:我|me)/i.test(x);
  var plan = !noun && !me && /^(?:我哋?|我們)?.{0,14}?(?:要|有|約咗|約了|約|需要|得)/.test(x) && !/今日|今天|今晚|點去|點樣|點搭|點行|搭|坐車|揸車|開車|行路|邊|咩|乜|幾|嗎|落雨|凍|熱|叫醒|起身|叫我|附近|新聞|有冇|youtube|google|uber/i.test(x) && /^(?:我哋?|我們)? ?$/.test(x.slice(0, x.search(DAYS)));
  if (!noun && !me && !plan) return null;
  rest = rest.replace(DAYS, ' ').replace(HOURS, ' ');
  if (noun) rest = rest.replace(ASK_SET, ' ');
  rest = rest.replace(/(?:提醒|提)(?:下|返|番|吓)? ?我/g, ' ').replace(/\bremind me\b/ig, ' ');
  if (plan) rest = rest.replace(/^\s*(?:我哋?|我們)?\s*(?:我哋?|我們)?\s*(?:需要|要)?/, ' ');
  var before;
  do { before = rest; rest = rest.trim().replace(/^(?:幫我|幫手|唔該|麻煩你?|可唔可以|可以|能不能|請|我想|我要|叫我|記得|set|設定|設置|加|我|你|想|要|同我|俾我|都都|去?做個|一個|個|嘅|的|係|喺|在|，|,|please|can you|could you|help me|i want to|i need to|i want|i need|i'd like to|i'd like|to|for|on|at|that|about|of|a|an|the|and|doudou)(?=$|\s|[一-鿿]|[,，])/i, '').replace(/(?:嘅|的|set|設定|設置|加|一個|個|一|呀|啊|啦|喇|吖|得唔得|好唔好|可以嗎|好嗎|嗎|for me|please|\bfor|\bon|\bat|\bto)$/i, '').trim(); } while (rest !== before);
  rest = rest.replace(/\s+(?=[一-鿿])|([一-鿿])\s+/g, '$1').trim();
  if (!rest || /^(?:set|設定|設置|加|create|add|make|記低|一個|個)$/i.test(rest)) {
    var when = (day[0].replace(/^for /i, '') + ' ' + (hour[0] || '')).trim(), shown = day[0].replace(/^(?:(?:on|for|this|next|coming) )+/i, '');
    return reply('好,' + shown + (hour[0] ? hour[0].replace(/^(?:at|for) /i, '') : '') + '。提你做咩呢?', 'Remind her ' + when.replace(/^on /i, '').replace(/(?:星期|禮拜|週|周)([一二三四五六日天])/, function (a, d) { return { 一: 'Monday', 二: 'Tuesday', 三: 'Wednesday', 四: 'Thursday', 五: 'Friday', 六: 'Saturday', 日: 'Sunday', 天: 'Sunday' }[d]; }).replace(/^(?:呢|這|今)個?/, 'this ').replace(/^下個?/, 'next ') + '. About what?', { pending: { kind: 'task', when: when } });
  }
  // "下晝三點提我" with an hour rings like an alarm; the alarm rules do that.
  return noun || plan || !hour.length || /(?:提醒|提)(?:下|返)? ?我$/.test(x) ? noted(rest, day[0], hour[0] || '', ctx) : null;
}
// Into the one form that the to-do rules know best.
function noted(what, day, hour, ctx) {
  var free = Object.assign({}, ctx, { pending: null, noted: true }), r;
  if (/[一-鿿]/.test(what) || /[一-鿿]/.test(day)) {
    var d = day.replace(/^(?:(?:on|for|this|next|coming) )+/i, '').replace(/^(?:呢|這|今)一?個?(?=星|禮|週|周)/, '').replace(/^(mon|tues|wednes|thurs|fri|satur|sun)day.*$/i, function (a, w) { return '星期' + { mon: '一', tues: '二', wednes: '三', thurs: '四', fri: '五', satur: '六', sun: '日' }[w.toLowerCase()]; }).replace(/^tomorrow.*$/i, '聽日').replace(/^today.*$/i, '今日').replace(/^tonight$/i, '今晚');
    r = decide('記低' + d + hour.replace(/^(?:at|for) /i, '') + what, free);
  } else if (hour) r = decide('add ' + what + ' ' + day.replace(/^for /i, '') + ' ' + (/^at/i.test(hour) ? hour : 'at ' + hour), free);
  else r = decide('remind me ' + day.replace(/^for /i, '') + ' to ' + what, free);
  // "Wednesday at 3", said on a Wednesday at four: next week's.
  if (!ctx.later && r.action && r.action.type === 'addTask' && r.action.hasTime && r.action.due < ctx.now && /星期|禮拜|週|周|day\b/i.test(day)) {
    var week = new Date(r.action.due); week.setDate(week.getDate() + 7);
    return noted(what, (week.getMonth() + 1) + '月' + week.getDate() + '號', hour, Object.assign({}, ctx, { later: true }));
  }
  return r;
}

// ---------- taking things off her to-do list ----------
var DROP = /刪除|刪掉|刪走|刪晒|刪咗|刪了|刪|移除|取消|攞走|拎走|拿走|抹(?:走|咗|去|掉)|劃(?:走|掉|咗)|清(?:空|除|晒|走|掉)|\b(?:delete|remove|cancel|clear|erase|get rid of|cross (?:off|out)|take off)\b/i;
var LIST_WORDS = /提醒(?:事項)?|清單|要做嘅嘢|事項|\b(?:reminders?|to-?dos?|tasks?|list)\b/i;
function whichOne(list, ctx, say, en) {
  return reply(say || '想刪除邊一樣呢?', en || 'Which one should be deleted?', list.length > 4 ? { pending: { kind: 'delete' }, list: true } : { pending: { kind: 'delete' }, buttons: list.map(function (x) { return { label: x.title, text: x.title, id: x.id }; }) });
}
function sureDelete(x) { return confirm('刪除「' + x.title + '」', 'Delete: ' + x.title + '.', { type: 'deleteTask', id: x.id }, '刪除咗喇。', 'Deleted.'); }
function dropTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, ''), t = ctx.tasks || [];
  if (ctx.pending || !DROP.test(x) || /鬧鐘|鬧鈴|alarm|藥|維他命|唔想再食|medicine|vitamin|\bmeds?\b|pill|天氣|weather|城市|city|收藏|bookmark|翻譯|translate|訂單|order|訂閱|subscription|航班|flight|信用卡|戶口|account|email|短信|相片|photo|\bapp\b|youtube|google|(?:點樣?|怎麼|how (?:to|do)).{0,6}(?:刪|取消|delete|cancel|remove)|提(?:醒)?我|remind me|記低/i.test(x)) return null;
  var named = LIST_WORDS.test(x), all = /全部|所有|晒|清空|一次過|\b(?:everything|all)\b/i.test(x) || /^(?:please |can you )*(?:clear|empty) (?:my |the )?(?:whole )?(?:to-?do )?(?:list|reminders)/i.test(x);
  var days = pieces(x, DAYS), rest = x.replace(DAYS, ' ').replace(HOURS, ' ').replace(DROP, ' ').replace(LIST_WORDS, ' ')
    .replace(/幫我|唔該|我想|我要|將|把|嗰個|那個|呢個|這個|嗰樣|呢樣|嗰件|呢件|件事|上面|入面|裡面|全部|所有|晒|佢|它|喇|啦|呀|啊|得唔得|嘅|的|個(?=$| )|\b(?:please|can you|could you|the|my|from|off|for|on|about|it|that|this|one|all|everything|to|of|a)\b/ig, ' ').replace(/\s+/g, ' ').trim();
  if (!t.length) return named || all ? listTasks(ctx) : null;
  if (all && rest.length < 2 && !days.length) return confirm('刪除全部' + countWord(t.length) + '樣嘢', 'Delete all ' + t.length + ' to-dos.', { type: 'deleteTasks', ids: t.map(function (y) { return y.id; }) }, '全部刪除咗喇。', 'All deleted.');
  if (days.length) {
    var probe = noted('嘢', days[0], '', ctx), at = probe.action && probe.action.due;
    var same = at ? t.filter(function (y) { return y.due && new Date(y.due * 1000).toDateString() === new Date(at).toDateString(); }) : [];
    var fit = rest.length > 1 ? same.filter(function (y) { return has(y.title, rest) || has(rest, y.title); }) : same;
    if (fit.length) same = fit;
    if (same.length === 1) return sureDelete(same[0]);
    if (same.length) return whichOne(same, ctx);
    return named ? whichOne(t, ctx, '嗰日冇嘢要做。想刪除邊一樣呢?', 'Nothing to do that day. Which one should be deleted?') : null;
  }
  var nth = rest.match(/^第 ?([一二三四五六七八九1-9])(?:個|樣|件|項)?$/) || x.match(/\b(first|second|third|last)\b/i), last = /最後|\blast\b/i.test(x);
  if (last) return sureDelete(t[t.length - 1]);
  if (nth) { var n = { first: 1, second: 2, third: 3 }[String(nth[1]).toLowerCase()] || '一二三四五六七八九'.indexOf(nth[1]) + 1 || +nth[1]; return t[n - 1] ? sureDelete(t[n - 1]) : whichOne(t, ctx); }
  if (rest.length < 2) return whichOne(t, ctx);
  var words = [rest].concat(/[一-鿿]/.test(rest) ? [] : [taskInChinese(rest) || rest]);
  var hit = t.filter(function (y) { return words.some(function (w) { return w && (has(y.title, w) || has(w, y.title)); }); });
  if (!hit.length) hit = t.filter(function (y) { return words.some(function (w) {            // two characters in a row, or a whole English word, the same
    var a = fold(w).toLowerCase(), b = fold(y.title).toLowerCase(), i;
    if (/[一-鿿]/.test(a)) { for (i = 0; i < a.length - 1; i++) if (/^[一-鿿]{2}$/.test(a.substr(i, 2)) && b.indexOf(a.substr(i, 2)) >= 0) return true; return false; }
    return a.split(' ').some(function (one) { return one.length > 2 && b.split(/\W+/).indexOf(one) >= 0; });
  }); });
  if (hit.length === 1) return sureDelete(hit[0]);
  if (hit.length) return whichOne(hit, ctx);
  return named || /刪|抹|劃|delete|remove|erase|cross/i.test(x) ? whichOne(t, ctx, '我搵唔到「' + rest + '」。想刪除邊一樣呢?', 'Nothing called "' + rest + '". Which one should be deleted?') : null;
}
