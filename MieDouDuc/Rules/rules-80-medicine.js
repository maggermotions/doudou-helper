// Her medicine
// ---------- her medicine ----------
function medicines(s, ctx) {
  var list = (ctx.alarms || []).filter(function (a) { return a.label && has(a.label, '藥'); });
  if (!list.length || /加/.test(s)) return reply((list.length ? '' : '而家未有食藥提醒。') + '每日幾點提你食藥呢?', 'What time every day should he remind you to take medicine?', { pending: { kind: 'alarmTime', text: '每日提我食藥' } });
  var w = listWords(list, ctx);
  return reply('你嘅食藥時間:' + w[0] + '。', 'Medicine times: ' + w[1] + '.', { buttons: [{ label: '＋ 加一個', text: '加食藥提醒' }] });
}

// Only when the app has its own medicine screens (ctx.meds). Reminders are notifications with took it / later / skip.
var MED_WORD = /藥|丸|膠囊|阿士匹靈|阿司匹林|必理痛|抗生素|胰島素|[食吃][一二兩三半1-3]?[粒顆]|維他命|維生素|鈣片|魚油|medicine|vitamin/i;
var MED_NOTES = [
  [/(?:飯後|食完飯|吃完飯|食飽|with food|after (?:food|meals?))(?:[食吃])?/ig, '饭后吃'], [/(?:空腹|空肚|飯前|empty stomach)(?:[食吃])?/ig, '空腹吃'],
  [/(?:要)?(?:飲多啲水|多飲水|多喝水|飲多杯水)/g, '多喝水'], [/(?:唔好|不要|唔可以|不能|唔要)(?:飲|喝)酒|no alcohol/ig, '不要喝酒'], [/(?:唔好|不要|唔可以|不能|唔要)[食吃]?西柚(?:汁)?|no grapefruit/ig, '不要吃西柚']
];
function medAct(open, say, en, draft) { return reply(say, en, { action: { type: 'med', open: open, draft: draft || null } }); }
// Medicines often have English names, so whole English sentences work here too.
var MED_EN = '(?:medicines?|medications?|meds?|pills?|tablets?|vitamins?|supplements?)';
function medEnglish(text) {
  if (!/[A-Za-z]/.test(text)) return text;
  var WK = { mon: '一', tue: '二', wed: '三', thu: '四', fri: '五', sat: '六', sun: '日' }, days = '', x = ' ' + text + ' ';
  x = x.replace(/\b(?:on |every )weekdays?\b/ig, function () { days = '一至五'; return ' '; })
    .replace(/\b(?:(?:every|each|on) )?(?:mon|tues?|wednes|thurs?|fri|satur|sun)days?\b(?:\s*(?:,|and|&)\s*(?=(?:mon|tues|wednes|thurs|fri|satur|sun)day))?/ig, function (a) { days += WK[a.match(/mon|tue|wed|thu|fri|sat|sun/i)[0].toLowerCase()]; return ' '; })
    .replace(/\bonce (?:a day|daily|every day)\b/ig, ' 每日一次 ').replace(/\b(?:twice|two times|2 times) (?:a day|daily|every day)\b/ig, ' 每日兩次 ').replace(/\b(?:three|3) times (?:a day|daily|every day)\b/ig, ' 每日三次 ')
    .replace(/\b(?:every|each|in the) morning(?: at)? (\d{1,2}(?::\d{2})?)(?!\d| ?mg| ?[ap]\.?m)/ig, ' $1 am ').replace(/\b(?:every|each) (?:night|evening)(?: at)? (\d{1,2}(?::\d{2})?)(?!\d| ?mg| ?[ap]\.?m)/ig, ' $1 pm ')
    .replace(/\b(?:at )?(\d{1,2}(?::\d{2})?) in the morning\b/ig, ' $1 am ').replace(/\b(?:at )?(\d{1,2}(?::\d{2})?) (?:at night|in the evening|in the afternoon)\b/ig, ' $1 pm ')
    .replace(/\b(?:at )?noon\b/ig, ' 12:00 pm ').replace(/\bat (\d{1,2})(?![\d:]| ?mg| ?[ap]\.?m)/ig, ' $1:00 ')
    .replace(/\b(?:every ?day|daily|each day)\b/ig, ' 每日 ')
    .replace(/\b(?:please|can you|could you|i want to|i need to|help me)\b/ig, ' ')
    .replace(/\b(?:add|set up|create|new)\b(?:\s+(?:an?|my|the|new|another))*(?:\s+(?:medicines?|medications?|meds?|pills?|tablets?|reminders?)\b)?(?:\s+(?:for|called|named)\b)?/ig, ' ')
    .replace(/\bremind me(?: to)?(?: (?:take|have))?\b|\b(?:take|taking)\b/ig, ' ')
    .replace(/(^|\s)(?:(?:my|the|some|an?) )?(?:medicines?|medications?|meds?|pills?|tablets?)(?=\s|$)/ig, ' ').replace(/(^|\s)(?:at|the|an?|for|my|called)(?=\s*(?:$|[一-鿿\d]))/ig, ' ');
  return ((days ? '逢星期' + days + ' ' : '') + x.replace(/\band\b|&/ig, ' ／ ')).replace(/\s+/g, ' ').trim();
}
function emptyDraft() { return { meds: [{ name: '', notes: [], other: '' }], times: [480], days: [0, 1, 2, 3, 4, 5, 6] }; }
var NO_EVERY_N = '我未識得每隔幾個鐘或者隔日提你。問下藥劑師每日幾點食,再話俾我聽。';
function medicineTalk(text, s, ctx) {
  var raw = String(text || '').replace(/[，。？！,.?!\s]+/g, ' ').trim();
  if (/記低|寫低|清單|買|記下|\bbuy\b/i.test(s) || /鬧鐘|天氣|\bweather\b/i.test(s + raw) || /\bto (?:my |the )?(?:shopping |to-?do )?list\b/i.test(raw)) return null;
  if (/[食吃](?:咗|了|過).{0,3}藥?.{0,3}(?:未|冇|沒有|嗎)(?:呀|啊)?$|有冇[食吃].*藥|(?:did|have) i (?:take|taken)/i.test(raw)) return medStatus(ctx);
  if (/(?:記錄|紀錄|過去|七日|七天|7 ?日|7 ?天).{0,6}藥|藥.{0,6}(?:記錄|紀錄)|medicine (?:log|record)/i.test(raw)) return medAct('log', '呢度係過去七日嘅食藥記錄。', 'The last 7 days.');
  if (/^(?:我)?(?:已經|頭先|啱啱|剛剛|剛才|今朝|今日)*[食吃](?:咗|了)(?:藥)?(?:喇|啦|了)?$|^(?:i )?took (?:it|(?:my |the )?(?:medicines?|medications?|meds?|pills?|vitamins?))$/i.test(raw)) return medAct('took', '好。', 'Took it.');
  // She names one: let her tap it, so the others in that reminder aren't marked by mistake.
  if (/^(?:我)?(?:已經|啱啱|剛剛|今日)?(?:頭先|今朝|今晚|琴晚)?[食吃](?:咗|了)[^未冇嗎]{1,12}(?:喇|啦|了)?$/.test(raw) && MED_WORD.test(raw)) return medAct('list', '撳返嗰次,就可以記低。', 'Tap that dose to record it.');
  if (/藥.{0,3}(?:幾點|幾時|什麼時候)[食吃]/.test(raw)) return medAct('list', '呢度係你嘅藥。', 'Her medicines.');
  var aboutMed = MED_WORD.test(raw) || new RegExp('\\b' + MED_EN + '\\b', 'i').test(raw);
  if (aboutMed && /取消|刪|停|唔要|唔使|唔再|唔好再|唔好提|移除|攞走|\b(?:cancel|delete|remove|stop)\b/i.test(raw)) return medAct('list', '撳返嗰個提醒,就可以改或者刪。藥本身停唔停,問咗醫生先。', 'Tap the reminder to change or delete it. Ask the doctor before stopping a medicine.');
  if (aboutMed && /唔好[食吃]|不要[食吃]|唔可以[食吃]|唔[食吃]得|\bdon'?t take\b/i.test(MED_NOTES.reduce(function (t, n) { return t.replace(n[0], ' '); }, raw))) return medAct('list', '呢度係你嘅藥。唔使食嗰隻,撳一下就可以刪咗個提醒。', 'Her medicines. Tap one to delete its reminder.');
  if (aboutMed && EVERY_N.test(raw)) return medAct('list', NO_EVERY_N, 'He cannot do "every few hours" or "every other day". Set fixed times instead.');
  var when = findDay(s), often = !!when.weekdays || /[一二兩三]次|\b(?:every|daily|each|twice|times a day)\b/i.test(raw), once = !often && (Object.keys(when).length > 0 || !!findDelay(s) || /\b(?:today|tonight|tomorrow)\b/i.test(raw));
  var named = !once && (new RegExp('\\b(?:add|new|set up|create)\\b.*\\b' + MED_EN + '\\b|\\bremind me to (?:take|have)\\b(?! (?:out|off|back|(?:the |a |my )?(?:trash|garbage|dog|bus|train|taxi|kids?|grandson|grandkids|son|daughter|bath|shower|nap|walk|break|picture|photo|lunch|dinner|breakfast|clothes|laundry))\\b)', 'i').test(raw) || /^(?:幫我|唔該|我要|我想)*(?:加|新增|設)(?:多)?(?:一?[隻種個])?\s*(?:藥\s*)?(?:[A-Za-z]|維他命|維生素|鈣片|魚油)/.test(raw) ||
    /(?:提我|提醒我?|我要|記得)[食吃]\s*(?:[A-Za-z]|維他命|維生素|鈣片|魚油)/.test(raw) || /^(?:vitamin|multivitamin|fish oil|calcium|aspirin|tylenol|lipitor|metformin|維他命|維生素|鈣片|魚油)[\sA-Za-z0-9]*$/i.test(raw));
  if (named && !/加落|加入/.test(raw)) {
    var e = fillMed(raw, emptyDraft(), ctx.dialect === 'mandarin', ctx.now);
    return e.heard ? medAct('edit', e.say, e.en, e.draft) : medAct('edit', '講藥名,同幾點食。或者打字都得。', 'Say the name and the times, or type them.', emptyDraft());
  }
  if (!once && !findTimes(s).length && /^(?:幫我|唔該|麻煩你?|請|可唔可以)*(?:提醒|提|記得提|記得提醒)(?:返|下|番)?我?(?:要|記得)?[食吃](?!咗|完|飯)[^，,]{1,12}(?:藥|丸|膠囊|片)$/.test(raw)) {
    var g = fillMed(raw, emptyDraft(), ctx.dialect === 'mandarin', ctx.now);
    if (g.heard) return medAct('edit', g.say, g.en, g.draft);
  }
  if (MED_WORD.test(raw) && (/(?:加|新|set).{0,4}藥|[食吃]藥提醒|藥.{0,3}提醒|add.*medicine/i.test(raw) || (often && /提我|提醒|記得|食|吃|remind|叫我/i.test(raw)))) {
    var f = fillMed(raw, emptyDraft(), ctx.dialect === 'mandarin', ctx.now);
    return f.heard ? medAct('edit', f.say, f.en, f.draft) : medAct('edit', '講藥名,同幾點食。或者打字都得。', 'Say the name and the times, or type them.', emptyDraft());
  }
  if (/^(?:我嘅|我的|我)?(?:食|吃)?藥$|(?:要|今日|今天)[食吃](?:咩|乜嘢|什麼)藥|(?:咩|什麼)藥要[食吃]|幾點[食吃]藥|[食吃]藥時間|^(?:(?:show|see|open) )?(?:me )?(?:my )?(?:medicines?|medications?|meds|pills)$/i.test(raw)) return medAct('list', '呢度係你嘅藥。', 'Her medicines.');
  return null;
}
// He only knows what she told him, so he never says it's fine to take more.
function medStatus(ctx) {
  var list = ctx.doses || [], open = false, ask = '唔肯定就問下屋企人先,唔好食多咗。';
  // Medicine she had him write down somewhere else: on her list, or as an alarm. He can't know whether she took it.
  var until = new Date(ctx.now).setHours(24, 0, 0, 0), noted1 = (ctx.tasks || []).filter(function (t) { return MED_WORD.test(fold(t.title)) || MED_WORD.test(t.title) || /药|维他命|维生素|钙片|鱼油/.test(t.title); }).filter(function (t) { return !t.due || t.due * 1000 < until; }).slice(0, 3);
  var ringing = (ctx.alarms || []).filter(function (a) { return MED_WORD.test(a.label || ''); }).slice(0, 3);
  var other = (noted1.length ? '清單上面仲有:' + noted1.map(function (t) { var w = whenOf(t, ctx.now); return (w ? w + ',' : '') + t.title; }).join(';') + ',未剔。' : '') + (ringing.length ? '食藥鬧鐘:' + ringing.map(function (a) { return describe(a, ctx.now)[0]; }).join(';') + '。' : '');
  var otherEn = (noted1.length ? ' On her list, not ticked: ' + noted1.map(function (t) { return t.title; }).join('; ') + '.' : '') + (ringing.length ? ' Alarms: ' + ringing.map(function (a) { return describe(a, ctx.now)[1]; }).join('; ') + '.' : '');
  if (!list.length) return medAct('list', '我冇你今日食藥嘅記錄,所以唔知你食咗未。' + other + ask, 'No record for today, so he cannot tell whether she took it.' + otherEn);
  var say = list.map(function (d) {
    var t = sayTime(Math.floor(d.min / 60), d.min % 60), out = [];
    if (d.took.length) out.push(d.took.join('、') + '食咗喇');
    if (d.skipped.length) out.push(d.skipped.join('、') + '跳過咗');
    if (d.left.length) { open = true; out.push(d.left.join('、') + '仲未記錄'); }
    return t + ',' + out.join(',') + '。';
  }).join('');
  return medAct('list', say + other + (open || other ? ask : ''), list.map(function (d) { return enTime(Math.floor(d.min / 60), d.min % 60) + ': ' + (d.left.length ? 'not recorded' : d.took.length ? 'taken' : 'skipped'); }).join('; ') + '.' + otherEn);
}
// A name, times, days and notes, in any order. Saying more corrects or adds to the draft.
function fillMed(text, draft, mandarin, now) {
  MED_NOTES.forEach(function (n) { if (/[a-z]/i.test(n[0].source)) text = String(text || '').replace(n[0], ' ' + n[1].replace('饭后吃', '飯後食').replace('空腹吃', '空腹食').replace('不要喝酒', '唔好飲酒').replace('不要吃', '唔好食') + ' '); });
  var d = JSON.parse(JSON.stringify(draft)), rest = medEnglish(String(text || '')).replace(/[，。？！、,.?!]/g, ' '), more = /仲有|加埋|同埋|還有|另外|\balso\b/i.test(rest), notes = [];
  MED_NOTES.forEach(function (n) { var after = rest.replace(n[0], ' '); if (after !== rest) { notes.push(n[1]); rest = after; } });
  rest = rest.replace(/仲有|加埋|同埋(?=\s*$)|還有|另外|\balso\b/ig, ' ').replace(/提醒我|提我|提醒|記得|叫我|幫我|我要|我想|要[食吃]|設|加(?:一種|隻)?藥|新藥|食藥|吃藥|\b(?:remind me to|take|add|medicine)\b/ig, ' ');
  var count = rest.match(/(?:每日|一日|每天|一天|日日)?\s*([一二兩三123])\s*次/), weekly = /星期|禮拜|[周週][一二三四五六日]/.test(rest);
  var plain = clean(fromEnglish(fromMandarin(rest.replace(/([一二兩三123])\s*次/g, ' ')))).replace(/每日|日日|一日/g, ' ').replace(/(?:每|逢)?個?(星期|禮拜)/g, '逢$1');
  var plan = buildAlarms((weekly ? '' : '每日 ') + plain, now, ''), timed = findTimes(plain).length > 0;
  if (plan.ask) plan = buildAlarms((weekly ? '' : '每日 ') + plain, now, '', 'am');
  if (!more) {
    var days = findDay((weekly ? '' : '每日 ') + plain).weekdays;
    if (timed && plan.alarms.length && plan.alarms[0].weekdays) { d.times = plan.alarms.map(function (a) { return a.hour * 60 + a.minute; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, c) { return a - c; }).slice(0, 4); }
    else if (count) d.times = [[480], [480, 1200], [480, 780, 1200]][/[一1]/.test(count[1]) ? 0 : /[二兩2]/.test(count[1]) ? 1 : 2];
    if (days && (weekly || timed)) d.days = days;
  }
  rest = rest.replace(/(^|\s)加(?:多)?(?=\s|$|維|鈣|魚|[A-Za-z])/g, ' ');
  var names = fold(rest).replace(/(?:每|逢)?(?:个)?(?:星期|礼拜|[周週])[一二三四五六日天至到、]+/g, ' ').replace(/每日|每天|日日|一日|一天|每晚|每朝|[一二两三123]\s*次|朝早|早上|早晨|上昼|上午|下昼|下午|晏昼|中午|夜晚|晚上|今晚|听朝|凌晨|睡觉前|瞓觉前|every day|daily|morning|evening|night|\bat\b|\band\b/ig, ' ')
    .replace(/(?:\d{1,2}(?::\d{2})?\s*[ap]\.?m\.?|\d{1,2}:\d{2}|[\d一二两三四五六七八九十]+点(?:半|正|钟|[一二三四五六七八九十]+分?)?)/ig, ' ').replace(/[食吃]/g, ' ').replace(/(^|\s)(?:同|和|跟)(?=\s|$)/g, ' ／ ').replace(/(^|\s)(?:药|逢)(?=\s|$)/g, ' ')
    .replace(/([一-鿿]) +([A-Za-z]\d{0,2})(?![A-Za-z])/g, '$1_$2').replace(/([A-Za-z0-9.-]) +(?=[A-Za-z0-9])/g, '$1_').split(/\s+|同|和|／/).map(function (x) { return x.replace(/_/g, ' ').replace(/^(?:粒|颗|[一二两三]粒|[一二两三]颗)|(?:[一二两三]?[粒颗])$/g, '').trim(); })
    .filter(function (x) { return x && !/^[呀嗯啊呃哦吖]+$/.test(x) && !/^(?:要|嘅|的|呀|啦|喇|改|改做|改成|系|係|唔系|唔係|做|药|我|在|喺)$/.test(x); });
  names = names.map(function (x) { return /^[A-Za-z0-9 .-]+$/.test(x) ? x.replace(/(^| )([a-z])(?!(?:g|cg|l)\b)/g, function (a, sp, c) { return sp + c.toUpperCase(); }) : x; });      // "vitamin d" -> "Vitamin D"
  if (names.length) {
    var made = names.map(function (x) { return { name: x, notes: [], other: '' }; });
    if (more) d.meds = d.meds.filter(function (m) { return m.name; }).concat(made); else if (made.length === 1 && d.meds.length) d.meds[0].name = made[0].name; else d.meds = made;
  }
  (names.length && !more ? d.meds : d.meds.slice(-1)).forEach(function (m) { notes.forEach(function (n) { if (m.notes.indexOf(n) < 0) m.notes.push(n); }); });
  if (!(names.length || notes.length || timed || count || weekly)) return { heard: false, draft: draft, say: '我聽唔清楚。講藥名,同幾點食。', en: 'Did not catch a name, a time or a note.' };
  var days2 = d.days.length === 7 ? '每日' : '星期' + d.days.map(function (x) { return WEEK[x]; }).join('、');
  var said = function (x) { return mandarin ? x : x.replace('不要喝', '唔好飲').replace('不要吃', '唔好食').replace('多喝水', '飲多啲水').replace('饭后', '飯後').replace(/吃/g, '食'); };
  return { heard: true, draft: d, say: d.meds.map(function (m) { return (m.name || '未有藥名') + (m.notes.length ? ',' + said(m.notes.join(',')) : ''); }).join('。') + '。' + days2 + ',' + d.times.map(function (t) { return sayTime(Math.floor(t / 60), t % 60); }).join(',') + '。啱就撳保存。',
    en: d.meds.map(function (m) { return m.name || '(no name yet)'; }).join(' + ') + ', ' + d.times.map(function (t) { return enTime(Math.floor(t / 60), t % 60); }).join(' and ') + '. Press Save if that is right.' };
}
// Swift calls this while the medicine form is open. q: { text, draft, mandarin, now }
function fillMedJSON(json) {
  var q = JSON.parse(json), bare = String(q.text).replace(/[，。！,.!\s]/g, '');
  if (bare.length < 6 && /^(?:啱|係|好|保存|存低|對|對的|是|ok|save|yes)/i.test(bare)) return JSON.stringify({ save: true });
  if (EVERY_N.test(String(q.text || ''))) return JSON.stringify({ save: false, heard: true, draft: q.draft, say: q.mandarin ? toMandarin(punctuate(NO_EVERY_N)) : punctuate(NO_EVERY_N), show: toMandarin(punctuate(NO_EVERY_N)), en: 'Fixed times only.' });
  var f = fillMed(q.text, q.draft, q.mandarin, q.now), say = punctuate(f.say);
  return JSON.stringify({ save: false, heard: f.heard, draft: f.draft, say: q.mandarin ? toMandarin(say) : say, show: toMandarin(say), en: f.en });
}

// ---------- exact words in photo guides (做法) ----------
// The medicine rule for anything the family writes: a translation may change the words, never a number or a unit.
// numbersKeptJSON('吃两粒，每粒 500 毫克', 'Take 2 tablets, 500 mg each') -> {"ok":true}. Swift blocks the translation when ok is false.
var GUIDE_ZH_DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
var GUIDE_EN_NUMBER = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, half: 0.5, once: 1, twice: 2, both: 2 };
var GUIDE_UNITS = [[/毫克|mg\b|milligrams?/gi, 'mg'], [/微克|mcg\b|µg|micrograms?/gi, 'mcg'], [/毫升|ml\b|milliliters?|millilitres?/gi, 'ml'], [/(?:^|[^毫微])克|(?:^|[^a-z])g\b|grams?/gi, 'g'],
  [/国际单位|國際單位|\biu\b|international units?/gi, 'iu'], [/%|百分之|percent/gi, '%'], [/°\s*f|华氏|華氏/gi, '°f'], [/°\s*c|摄氏|攝氏/gi, '°c']];
// Chinese numerals up to 9999: 十二 -> 12, 二十 -> 20, 一百零五 -> 105.
function guideChineseNumber(x) {
  var total = 0, now = 0, places = { 十: 10, 百: 100, 千: 1000 };
  for (var i = 0; i < x.length; i++) {
    var c = x[i];
    if (c in GUIDE_ZH_DIGIT) now = GUIDE_ZH_DIGIT[c];
    else if (c in places) { total += (now || 1) * places[c]; now = 0; }
  }
  return total + now;
}
function guideNumbers(text) {
  var s = String(text || '').toLowerCase(), out = [];
  // 3/4, 1.5, 1,000
  s = s.replace(/\d+(?:[.,]\d+)*(?:\/\d+)?/g, function (n) {
    var v = n.indexOf('/') > 0 ? n.split('/')[0] / n.split('/')[1] : Number(n.replace(/,(?=\d{3}\b)/g, ''));
    out.push(Math.round(v * 1000) / 1000); return ' ';
  });
  s = s.replace(/[零〇一二两兩三四五六七八九十百千]+(?:点[零〇一二三四五六七八九]+)?|半/g, function (n) {
    if (n === '半') { out.push(0.5); return ' '; }
    if (/^[十百千]$/.test(n) && n !== '十') return n;
    var parts = n.split('点'), v = guideChineseNumber(parts[0]);
    if (parts[1]) v = Number(v + '.' + parts[1].split('').map(function (c) { return GUIDE_ZH_DIGIT[c]; }).join(''));
    out.push(v); return ' ';
  });
  s.replace(/[a-z]+/g, function (w) { if (w in GUIDE_EN_NUMBER) out.push(GUIDE_EN_NUMBER[w]); return w; });
  return out;
}
function guideUnits(text) {
  var s = String(text || ''), out = [];
  GUIDE_UNITS.forEach(function (u) { (s.match(u[0]) || []).forEach(function () { out.push(u[1]); }); });
  return out;
}
function guideSameBag(a, b) {
  var x = a.slice().sort().join('|'), y = b.slice().sort().join('|');
  return x === y;
}
// Every number and unit in one line is in the other, the same number of times. "一" on its own in Chinese is often just "a": ignored when English has no number there.
function numbersKept(original, translated) {
  var a = guideNumbers(original), b = guideNumbers(translated);
  var looseOne = function (from, to) { var extra = from.filter(function (n) { return n === 1; }).length - to.filter(function (n) { return n === 1; }).length; for (var i = 0; i < extra; i++) from.splice(from.indexOf(1), 1); };
  if (/[一]/.test(original) && !/\b(?:one|1|a single|once)\b/i.test(translated)) looseOne(a, b);
  if (/[一]/.test(translated) && !/\b(?:one|1|a single|once)\b/i.test(original)) looseOne(b, a);
  var numbersOk = guideSameBag(a.map(String), b.map(String)), unitsOk = guideSameBag(guideUnits(original), guideUnits(translated));
  return { ok: numbersOk && unitsOk, numbers: [a, b], units: [guideUnits(original), guideUnits(translated)] };
}
function numbersKeptJSON(original, translated) { return JSON.stringify(numbersKept(original, translated)); }
