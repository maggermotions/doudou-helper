// Requests typed in plain English
// ---------- plain English, typed by the family ----------
// Everyday things in Chinese, so Mom can read what they put on her list.
var THINGS = ('eggs?=雞蛋|milk=牛奶|bread=麵包|rice=米|water=水|butter=牛油|cheese=芝士|sugar=糖|salt=鹽|flour=麵粉|(?:cooking )?oil=油|soy sauce=豉油|vinegar=醋|tofu=豆腐|noodles?=麵|chicken=雞|beef=牛肉|pork=豬肉|fish=魚|shrimps?=蝦|meat=肉|vegetables?|veggies=菜|bok choy=白菜|' +
  'tomato(?:e?s)?=番茄|potato(?:es)?=薯仔|onions?=洋蔥|garlic=蒜頭|ginger=薑|carrots?=紅蘿蔔|green onions?|scallions?=蔥|mushrooms?=菇|corn=粟米|cucumbers?=青瓜|apples?=蘋果|oranges?=橙|bananas?=香蕉|grapes?=提子|watermelon=西瓜|lemons?=檸檬|fruits?=生果|tea=茶|coffee=咖啡|juice=果汁|yogurt=乳酪|' +
  'toilet paper=廁紙|tissues?=紙巾|paper towels?=廚房紙|soap=番梘|shampoo=洗頭水|toothpaste=牙膏|laundry detergent|detergent=洗衣液|dish soap=洗潔精|batter(?:y|ies)=電池|light ?bulbs?=燈膽|trash bags?|garbage bags?=垃圾袋|umbrella=遮|flowers?=花|gifts?|presents?=禮物|stamps?=郵票|groceries=餸|' +
  '(?:the )?rent=租|(?:the )?electric(?:ity)? bill=電費|(?:the )?gas bill=煤氣費|(?:the )?phone bill=電話費|(?:the )?bills?=賬單').split('|');
(function () {                                           // "a|b=中" was split at the first bar: join it again
  var out = [], open = '';
  THINGS.forEach(function (x) { open += (open ? '|' : '') + x; if (/=/.test(x) && (open.match(/\(/g) || []).length === (open.match(/\)/g) || []).length) { var i = open.lastIndexOf('='); out.push([new RegExp('^(?:some |more |the |an? |fresh )*(?:' + open.slice(0, i) + ')$', 'i'), open.slice(i + 1)]); open = ''; } });
  THINGS = out;
})();
var JOBS = [[/^pay (.+)$/i, '交'], [/^(?:buy|get|pick up|grab) (.+)$/i, '買'], [/^water (?:the |my )?(?:plants?|flowers)$/i, '淋花'], [/^take out (?:the )?(?:trash|garbage)$/i, '倒垃圾'], [/^(?:do (?:the |my )?)?laundry$/i, '洗衫'], [/^(?:go to |see |visit )?(?:the |a |my )?dentist(?: appointment)?$/i, '睇牙醫'],
  [/^(?:go to |see |visit )?(?:the |a |my )?doctor(?:'?s)?(?: appointment)?$/i, '睇醫生'], [/^(?:go to )?(?:the )?bank$/i, '去銀行'], [/^(?:go )?(?:grocery )?shopping$/i, '買餸'], [/^(?:feed|walk) (?:the |my )?dog$/i, '餵狗'], [/^feed (?:the |my )?cat$/i, '餵貓']];
function inChineseThing(x) {
  x = x.trim().replace(/\s+/g, ' ');
  for (var i = 0; i < THINGS.length; i++) if (THINGS[i][0].test(x)) return THINGS[i][1];
  return null;
}
// "milk and bread" -> 牛奶同麵包. Anything it doesn't know stays in English.
function taskInChinese(x, buying) {
  x = x.trim().replace(/[.!?]+$/, '').replace(/^(?:an? |the |some |to )+(?=\S)/i, '').trim();
  for (var i = 0; i < JOBS.length; i++) {
    var m = x.match(JOBS[i][0]);
    if (!m) continue;
    if (!m[1]) return JOBS[i][1];
    var what = taskInChinese(m[1], false);
    return /[一-鿿]/.test(what) ? JOBS[i][1] + what : x;
  }
  var parts = x.split(/\s*,\s*(?:and )?|\s+and\s+/i), known = parts.map(inChineseThing);
  if (known.every(Boolean)) return (buying ? '買' : '') + known.join('、');
  return x;
}
// Days, times and repeats, in the words the rest of this file understands.
var DAYS_EN = { mon: '一', tue: '二', tues: '二', wed: '三', wednes: '三', thu: '四', thur: '四', thurs: '四', fri: '五', sat: '六', satur: '六', sun: '日' };
function whenInEnglish(text) {
  var when = [], half = '', x = ' ' + text.replace(/[,.!?]+(?=\s|$)/g, ' ') + ' ';
  function take(re, f) { x = x.replace(re, function () { var y = typeof f === 'function' ? f.apply(null, arguments) : f; if (y) when.push(y); return ' '; }); }
  take(/\s(?:every ?day|daily|each day)(?=\s)/i, '每日'); take(/\s(?:every|each) (?:morning|night|evening)(?=\s)/i, function (a) { half = /morning/i.test(a) ? '朝早' : '夜晚'; return '每日'; });
  take(/\s(?:every|each|on) weekdays?(?=\s)/i, '平日');
  take(/\s(every |each |next |this |on )?(mon|tues?|wed(?:nes)?|thu(?:r|rs)?|fri|sat(?:ur)?|sun)(?:day)?(s)?(?=\s)/i, function (a, how, d, many) { if (!/day/i.test(a) && !how) return ''; return (/every|each/i.test(how || '') || many ? '逢' : /next/i.test(how || '') ? '下個' : '') + '星期' + DAYS_EN[d.toLowerCase()]; });
  take(/\s(?:every|each) week(?=\s)|\sweekly(?=\s)/i, '每個星期'); take(/\s(?:every|each) month(?=\s)|\smonthly(?=\s)/i, '每個月'); take(/\s(?:every|each) year(?=\s)|\s(?:yearly|annually)(?=\s)/i, '每年');
  take(/\s(?:on )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?(?=\s)/i, function (a, mo, d) { return ('janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(mo.toLowerCase()) / 3 + 1) + '月' + d + '號'; });
  take(/\s(?:on )?(\d{1,2})\/(\d{1,2})(?=\s)/, function (a, mo, d) { return mo <= 12 && d <= 31 ? +mo + '月' + +d + '號' : ''; });
  take(/\s(?:the )?day after tomorrow(?=\s)/i, '後日'); take(/\stomorrow(?=\s)/i, '聽日'); take(/\stoday(?=\s)/i, '今日'); take(/\stonight(?=\s)/i, function () { half = '夜晚'; return '今日'; }); take(/\snext week(?=\s)/i, '下個星期'); take(/\snext month(?=\s)/i, '下個月');
  take(/\sin (an?|one|\d+) hours? and a half(?=\s)/i, function (a, n) { return (/^\d/.test(n) ? +n * 60 + 30 : 90) + '分鐘後'; });
  take(/\s(?:in (\d+|an?|half an) (hours?|minutes?|mins?))(?=\s)/i, function (a, n, u) { return /half/i.test(n) ? '半個鐘後' : (/^a/i.test(n) ? 1 : n) + (/h/i.test(u) ? '個鐘後' : '分鐘後'); });
  x = x.replace(/\s(?:in the |this )?(morning|afternoon|evening|night)(?=\s)/i, function (a, b) { half = /morning/i.test(b) ? '朝早' : /after/i.test(b) ? '下晝' : '夜晚'; return ' '; });
  take(/\s(?:at )?noon(?=\s)/i, '中午12點');
  take(/\s(?:at |by |around )?(\d{1,2})(?::(\d{2}))? ?([ap])\.?m\b\.?/i, function (a, h, m, p) { half = ''; return h + ':' + (m || '00') + p + 'm'; });
  take(/\s(?:at |by |around )(\d{1,2})(?::(\d{2}))?(?: ?o'?clock)?(?=\s)|\s(\d{1,2}):(\d{2})(?=\s)|\s(\d{1,2}) ?o'?clock(?=\s)/i, function (a, h, m, h2, m2, h3) { var t = half + (h || h2 || h3) + '點' + (+(m || m2 || 0) ? (m || m2) + '分' : ''); half = ''; return t; });
  if (half) when.push(half);
  return { when: when.join(' '), rest: x.replace(/\s+/g, ' ').replace(/^\s*(?:on|at|for)\s|\s(?:on|at|for|by)\s*$/ig, ' ').trim() };
}
// Her answer to his question, typed in English.
function answerInEnglish(text) {
  var x = text.trim().replace(/[.!?]+$/, '');
  if (/^(?:no|nope|no thanks?(?: you)?|not? (?:needed|necessary)|don'?t|skip|never ?mind|cancel|no reminder|no need)$/i.test(x)) return '唔使';
  if (/^(?:yes|yep|yeah|sure|ok(?:ay)?|right|correct|please|yes please|that'?s right)$/i.test(x)) return '啱';
  if (/^(?:just |only )?(?:once|one time|1 time)$|^(?:don'?t|no) repeat$/i.test(x)) return '一次';
  if (/^(?:the )?(?:bus|train|subway|transit)$/i.test(x)) return '搭巴士';
  if (/^(?:drive|driving|car|by car)$/i.test(x)) return '揸車';
  var half = { morning: '朝早', am: '朝早', afternoon: '下晝', evening: '夜晚', night: '夜晚', pm: '夜晚' }[x.toLowerCase().replace(/^(?:in the |at )/, '')];
  if (half) return half;
  if (/^\d{1,2}(?::\d{2})?$/.test(x)) x = 'at ' + x;
  var w = whenInEnglish(x);
  return w.when && w.rest.length < 3 ? w.when : null;
}
// A request in English that nothing else understood. null: he really doesn't know.
function plainEnglish(text, ctx) {
  var x = String(text || '').trim().replace(/[.?!]+$/, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' '), m;
  if (!/[A-Za-z]{2}/.test(x) || /[一-鿿]/.test(x)) return null;
  x = x.replace(/^(?:(?:hey|hi|hello|ok|okay|please)[, ]+)?(?:dou ?dou[, ]+)?(?:(?:please|can you|could you|would you|will you|help me(?: to)?|i(?:'d| would) like (?:you )?to)[, ]+)*(?=\S)/i, '').trim();
  if (/\b(?:gift ?cards?|wire|send (?:me |him |her |them )?(?:some )?(?:money|cash)|transfer|social security|password|bail|verification code)\b/i.test(x) && /\b(?:ask(?:s|ed|ing)?|wants?|called|calling|told|says?|said|need(?:s|ed)?)\b.*\b(?:me|my|for)\b|\b(?:someone|somebody|caller|he|she|they|irs|police|bank)\b/i.test(x) && !/^(?:i |buy|add|remind|get )/i.test(x)) return scam();
  if ((m = x.match(/^(?:what(?:'s| is) )?(\d+(?:\.\d+)?) ?(?:%|percent) of \$?(\d+(?:\.\d+)?)$/i))) { var part = tidyNumber(m[1] * m[2] / 100); return reply(m[2] + ' 嘅 ' + m[1] + '% 係 ' + part + '。', m[1] + '% of ' + m[2] + ' = ' + part + '.'); }
  if (ctx.meds && /^(?:i )?(?:just |already |have )*(?:took|taken|had) (?:all )?(?:my |the )?(?:\w+ )?(?:pills?|meds?|medicines?|vitamins?)(?: already| today)?$/i.test(x)) return medicineTalk('I took my medicine', clean(fromEnglish('I took my medicine')), ctx) || null;
  if (/^will i need (?:a |an |my )?(?:jacket|coat|umbrella|sweater|boots)|^(?:do|should) i (?:need|wear|bring) (?:a |an |my )?(?:jacket|coat|sweater|boots)/i.test(x)) return weather(whenInEnglish(x).when + '天氣', ctx);
  if (/^(?:hello|hi|hey|good (?:morning|afternoon|evening)|hi there)$/i.test(x)) return hello();
  if (/^(?:thanks?(?: you)?(?: so much| very much| a lot)?|thx|ty)$/i.test(x)) return thanks();
  if (/^(?:what (?:can|do) you do|how does this work|how (?:do|can) i use (?:this|you)(?: app)?|what can i (?:say|ask)(?: you)?)$/i.test(x)) return help();
  if (/^(?:what(?:'s| is) )?(?:the )?(?:time|date)(?: is it| now| today)?$|^what (?:time|day|date) is (?:it|today)|^what(?:'s| is) today'?s (?:date|day)/i.test(x)) return decide('而家幾點', Object.assign({}, ctx, { pending: null }));
  if (/^(?:subways?|(?:the )?trains?)(?: (?:status|changes|delays))?$/i.test(x)) return subway('地鐵有冇事', '地鐵有冇事', ctx);
  if (/^(?:how (?:hot|cold|warm) (?:is it|will it be)|temperature|is it (?:hot|cold|warm|snowing|windy))/i.test(x)) return weather(whenInEnglish(x).when + '天氣', ctx);
  if (/^(?:what (?:alarms?|reminders) (?:do i have|are (?:set|there))|(?:show |see |list )?(?:me )?(?:my |the )?alarms)$/i.test(x)) return decide('我有咩鬧鐘', Object.assign({}, ctx, { pending: null }));
  if (/^(?:take|snap) (?:a |another )?(?:picture|photo)$|^(?:open )?(?:the )?camera$/i.test(x) && ctx.translate !== false) return reply('好,影張相俾我睇。', 'Opening the camera.', { action: { type: 'camera' } });
  if (/^(?:show |see |open |read )?(?:me )?(?:my |the )?(?:(?:shopping|grocery|to[ -]?do) )?list$|^what (?:do|did) i (?:need|have|want) to (?:do|buy|get)(?: today)?$|^what(?:'s| is) on (?:my|the) list$/i.test(x)) return listTasks(ctx);
  // near her
  var near = placeNearHer(x);
  if (near) return near;
  // done, or off the list
  if ((m = x.match(/^(?:i )?(?:already )?(?:bought|got|paid|finished|did|done(?: with)?|completed?|check(?:ed)? off) (?:the |my |some )?(.+)$/i))) { var did = taskInChinese(m[1]); return finishTask('做完' + (/[一-鿿]/.test(did) ? did : m[1]), ctx); }
  if ((m = x.match(/^(?:delete|remove|take(?= .* off )|take off|erase|cross off) (?:the |my )?(.+?)(?: (?:from|off) (?:my |the )?(?:\w+ )?list)?$/i)) && !/alarm|city|medicine|reminder/i.test(m[1])) { var off = taskInChinese(m[1]); return deleteTask('刪除清單' + (/[一-鿿]/.test(off) ? off : m[1]), ctx); }
  // look it up or watch it
  if ((m = x.match(/^(?:i (?:want to|wanna) )?(?:watch|play|listen to|put on|hear)(?: me)? (?:an? |some |the )?(.+)$/i))) return youTube(m[1].replace(/ videos?$/i, ''));
  if (/^(?:how (?:to|do i|do you|can i|should i)|show me how to|teach me (?:how )?to) /i.test(x)) return youTube(x.replace(/^how (?:do|can|should) (?:i|you) |^show me how to |^teach me (?:how )?to /i, 'how to '));
  // "I have a lip blister, what can I do" is something that's wrong, not a note to self ("I have to ..." still is)
  if (/^i (?:have|got|'?ve got) (?:an? |some |the )?(?!to\b)/i.test(x) && !/\b(?:to|appointment|meeting|dentist|doctor|class|lesson|flight|bus|train)\b/i.test(x) && !whenInEnglish(x).when) return webSearch('上網搵 ' + x);
  // write it down
  var w = whenInEnglish(x), y = w.rest, asked = /^(?:who|what|when|where|why|which|how|is|are|do|does|did|can|should|will|was|were|tell me)\b/i.test(x);
  m = y.match(/^(?:add|put|write(?: down)?|note(?: down)?|remind me(?: to| about| that)?|remember(?: to)?|don'?t (?:let me )?forget(?: to| about)?|(?:i|we) (?:need|have|gotta|got|must|should|want)(?: to)?(?= (?!help\b|an? (?:uber|taxi|cab|ride)\b))|need(?: to)?|buy|get|pick up|grab|pay|call|schedule)(?: |$)(.*)$/i);
  if (m && !asked && !/^(?:city|alarm|medicine|reminder)s?$/i.test(m[1]) && !/^(?:get|want) to /i.test(y)) {
    var verb = /^(?:buy|get|pick up|grab|pay|call|schedule)\b/i.test(y), body = (verb ? y : m[1]).replace(/ (?:to|on|in|onto) (?:my |the |her )?(?:(?:shopping|grocery|to[ -]?do) )?list$/i, '').replace(/^(?:buy|get|pick up|grab) (?=.*\b(?:from|the kids|grandson|son|daughter|cleaning)\b)/i, function (a) { return a; });
    if (!body.trim()) return addTask('記低', ctx);
    return writeDown(taskInChinese(body, /^(?:add|put|(?:i|we) (?:need|want)|need|buy|get|grab)\b/i.test(y)), w.when, ctx);
  }
  if (!asked && /^買/.test(taskInChinese(y, true)) && !/^(?:buy|get)\b/i.test(y)) return writeDown(taskInChinese(y, true), w.when, ctx);              // "eggs"
  if (ctx.guess) return null;                     // maybe Cantonese that only sounded like English: no loose guesses
  if (!asked && w.when && y.replace(/[^A-Za-z]/g, '').length > 2) return writeDown(taskInChinese(y), w.when, ctx);      // "dentist on Monday at 10"
  if (asked && x.split(' ').length > 2) return webSearch('上網搵 ' + x);
  return null;
}
// The title goes in untouched: its own words must not be read as a time or a command.
function writeDown(title, when, ctx) {
  var r = addTask('記低' + when + ' TITLE', ctx);
  if (r.action) r.action.foreign = !/[一-鿿]/.test(title);              // the iPhone may still put it in Chinese
  return JSON.parse(JSON.stringify(r).split('TITLE').join(JSON.stringify(title).slice(1, -1)));
}
// What she needs, not her exact words: "good eats" and 好食 both mean restaurants. [words, Chinese name, what to search on the map]
var NEEDS = [
  [/\bgas\b|gas station|油站/i, '油站', 'gas station'],
  [/bubble tea|boba|珍珠奶茶|奶茶/i, '奶茶店', 'bubble tea'], [/dim ?sum|飲茶|喝茶|點心|茶樓/i, '茶樓', 'dim sum restaurant'], [/hot ?pot|打邊爐|火鍋/i, '火鍋店', 'hot pot restaurant'], [/baker(?:y|ies)|麵包(?:店|舖|鋪)|蛋糕(?:店|舖)/i, '麵包舖', 'bakery'], [/coffee|\bcafes?\b|咖啡/i, '咖啡店', 'coffee shop'],
  [/chinese (?:food|restaurants?)|中餐|中菜|唐餐/i, '中餐廳', 'chinese restaurant'],
  [/^(?:some |any |the )*(?:(?:good|great|nice|best|yummy|tasty|cheap|delicious) )*(?:eats?|eating|food|foods|restaurants?|diners?|dinner|lunch|breakfast|brunch|meals?|bite(?: to eat)?|(?:place|places|spot|spots|somewhere|something|things?|stuff) (?:good |nice )?to eat|(?:dinner|lunch|eating|food) (?:places?|spots?))$|hungry|^(?:咩|啲|嘢|好|正|抵|平|幾)*(?:好食|好吃|美食|餐廳|餐館|飯店|食肆|嘢食|食嘢|食飯|吃飯|吃的|小食|早餐|午餐|晚餐|晏晝飯|晚飯)(?:嘢|嘅嘢|東西|地方|舖|店|推介|推薦)*$|肚餓|肚子餓/i, '餐廳', 'restaurants'],
  [/pharmac|drug ?store|^(?:some |any )?(?:medicines?|medications?)$|(?:buy|get) (?:medicine|medication)|藥房|藥店|買藥/i, '藥房', 'pharmacy'], [/supermarkets?|grocer(?:y|ies)|超市|超級市場|買餸|買菜/i, '超市', 'supermarket'], [/\batms?\b|(?:need|get|withdraw|take out) (?:some )?(?:cash|money)|提款|撳錢|㩒錢|取錢|攞錢/i, 'ATM', 'atm'], [/\bbanks?\b|銀行/i, '銀行', 'bank'],
  [/hospital|emergency room|醫院|急症/i, '醫院', 'hospital'], [/urgent care|clinic|doctors?\b|診所|睇醫生|看醫生|醫生/i, '診所', 'urgent care'], [/dentist|牙醫|睇牙/i, '牙醫', 'dentist'], [/post office|mail (?:a |my )?(?:letter|package)|郵局|寄信|寄包裹/i, '郵局', 'post office'],
  [/bathrooms?|toilets?|restrooms?|廁所|洗手間|衛生間/i, '廁所', 'public restroom'], [/\bparks?\b|公園/i, '公園', 'park'], [/library|圖書館/i, '圖書館', 'library'], [/hair ?(?:cut|salon|dresser)?s?$|salon|barber|剪頭髮|剪髮|飛髮|髮型屋|理髮/i, '髮型屋', 'hair salon'], [/laundr|wash (?:my |the )?clothes|洗衣|洗衫/i, '洗衣店', 'laundromat'], [/currency|exchange money|換錢|找換|兌換|兌錢/i, '找換店', 'currency exchange'], [/\bstamps?\b|郵票/i, '郵局', 'post office'], [/subway|train station|地鐵站?/i, '地鐵站', 'subway station'],
  [/parking|\bpark (?:the |my )?car|泊車|停車/i, '停車場', 'parking']
];
function needOf(words) {
  words = String(words).trim();
  if (/\bpark (?:the |my )?car/i.test(words)) return NEEDS[NEEDS.length - 1];
  return NEEDS.filter(function (n) { return n[0].test(words); })[0] || null;
}
function nearReply(name, query, en) {
  return reply('好,幫你搵附近嘅' + name + '。', 'Searching Google Maps for nearby: ' + (en || query) + '.', { action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query), recent: name === '油站' ? '附近的加油站' : '附近 ' + name } });
}
function nearInEnglish(what) {
  var plain = what.trim().replace(/^(?:(?:an?|the|any|some|good|great|nice|best|decent|cheap) )+(?=\S)/i, ''), need = needOf(what) || needOf(plain);
  return need ? nearReply(need[1], need[2] + ' near me', need[2]) : nearReply(plain, plain + ' near me', plain);
}
function placeNearHer(x) {
  x = String(x || '').trim().replace(/[’‘]/g, "'").replace(/[.?!]+$/, '');
  var one = x.match(/^(?:i (?:want|need) to go to|take me to) (.+?),? (?:and )?where(?:'s| is) the (?:nearest|closest) one$/i);
  if (one) return nearInEnglish(one[1]);
  if (/^(?:i'?m |i am |im |we'?re )?(?:so |very |getting )?hungry$|^(?:where|what) (?:should|can|do) (?:i|we) (?:go )?(?:to )?eat(?: today| tonight| now)?$|^(?:i |we )?(?:want|need|find me|looking for) (?:to eat|something to eat|some food|food)$|^where(?:'s| is)? (?:a )?good (?:place )?to eat$/i.test(x)) return nearInEnglish('food');
  if (/^(?:i |we )?(?:need|want)(?: to)? (?:(?:get|withdraw|take out) )?(?:some )?(?:cash|a haircut)$/i.test(x)) return nearInEnglish(/cash/i.test(x) ? 'get cash' : 'haircut');
  if (!/^[\x20-\x7e]+$/.test(x)) return null;
  var m = x.match(/^(?:where(?:'s| is| are| can i (?:find|get|buy|have|eat))?|what(?:'s| is| are)?|find(?: me)?|search(?: for)?|show me|is there|are there|i need|i want|take me to|go to)?\s*(?:(?:an?|the|any|some)\s+)?(?:nearest|closest) (.+)$/i) || x.match(/^(?:where(?:'s| is| are| can i (?:find|get|buy|have|eat))?|what(?:'s| is| are)?|find(?: me)?|search(?: for)?|show me|is there|are there|any|i need|i want)?\s*(?:(?:an?|the|any|some)\s+)?(.+?) (?:near(?:by| me| here)?|around here|close by)$/i);
  if (m && !/\b(?:bus|train|subway)\b/i.test(m[1])) return nearInEnglish(m[1]);
  return null;
}
function hello() { return reply('你好!想我幫你做咩呢?', 'Hello! What can he do for her?'); }
function thanks() { return reply('唔使客氣!', 'You are welcome!'); }
// Chinese that the rules above missed. Only tried when he would otherwise give up.
function lastChance(s, text, ctx) {
  var m, bare = s.replace(/\s/g, '');
  // "倒咗垃圾", "垃圾倒咗喇": anything on her list that she says she did
  if (/咗|完/.test(bare) && (ctx.tasks || []).length) {
    var left = bare.replace(/咗|完|喇|啦|了|我|已經|啱啱/g, '').split('').sort().join(''), did = ctx.tasks.filter(function (x) { return fold(x.title).replace(/\s/g, '').split('').sort().join('') === fold(left); });
    if (did.length === 1) return markDone(did[0]);
  }
  if (/^(?:我)?(?:好|有啲|個)?(?:肚餓|餓|肚子餓)(?:呀|喇|了|啊)*$|^(?:有咩|邊度|去邊度|邊度有|有冇咩?)(?:好|地方)?(?:食|吃)(?:嘢|飯|嘅|東西)?(?:好|呀)?$/.test(bare)) return nearby('附近餐廳');
  if (/^(?:我)?(?:想|要)(?:去)?(?:剪頭髮|剪髮|飛髮|撳錢|㩒錢|取錢|攞錢|提款|泊車|停車)(?:呀|啊)?$/.test(bare)) return nearby('附近' + bare.replace(/^我?(?:想|要)去?/, ''));
  if (/^(?:你好|哈囉|早晨|早安|早上好|午安|晚安|喂)(?:呀|啊|都都)*$/.test(bare)) return hello();
  if (/^(?:多謝|唔該|謝謝|感謝)(?:晒|你|都都|哂|了|呀|啊)*$/.test(bare)) return thanks();
  if (/^(?:拍照|影相|拍張照片|影張相|打開相機|開相機)$/.test(bare)) return reply('好,影張相俾我睇。', 'Opening the camera.', { action: { type: 'camera' } });
  if ((m = s.match(/^(?:如何|怎樣)(.+)/))) return youTube('點樣' + m[1]);
  if ((m = s.match(/(?:想|要)(?:看|睇)(?:一個|一啲|一些|個)?(.+?)(?:嘅)?(?:視頻|影片|節目)$/))) return youTube(m[1]);
  if ((m = s.match(/(.*?(?:點[^ ]*|\d[ap]m|:\d\d)) ?(?:wake|叫醒|call) ?我(.*)$/i))) return setAlarms(m[1] + '叫我起身', ctx);
  if ((m = s.match(/^(?:刪除?|取消|delete)咗? ?(.+?)(?: ?嗰樣| ?呢樣|喇)?$/i))) { var gone1 = deleteTask('刪除清單' + (inChineseThing(m[1]) || m[1]), ctx); if (gone1) return gone1; }
  if (ctx.meds && /^(?:睇|check|開|有)?(?:下|吓)?(?:我)?(?:啲|嘅)?藥$/i.test(bare)) return medicineTalk('我的藥', '我嘅藥', ctx);
  if ((m = s.match(/(\d+) ?(?:%|percent) ?(?:tips?|貼士).*?(\d+(?:\.\d+)?) ?(?:蚊|元|dollars?)?/i))) { var tip = Math.round(m[1] * m[2]) / 100; return reply(m[1] + '% 貼士係 ' + tip.toFixed(2) + ' 蚊,總共 ' + (tip + +m[2]).toFixed(2) + ' 蚊。', 'Tip ' + m[1] + '% of ' + m[2] + ' = ' + tip.toFixed(2) + '. Total ' + (tip + +m[2]).toFixed(2) + '.'); }
  if ((m = s.match(/(?:tax|稅) ?(\d+(?:\.\d+)?) ?% ?(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?) ?% ?(?:tax|稅) ?(\d+(?:\.\d+)?)/i))) { var rate = +(m[1] || m[3]), base = +(m[2] || m[4]), tax = Math.round(rate * base) / 100; return reply('稅係 ' + tax.toFixed(2) + ' 蚊,總共 ' + (base + tax).toFixed(2) + ' 蚊。', 'Tax ' + rate + '% of ' + base + ' = ' + tax.toFixed(2) + '. Total ' + (base + tax).toFixed(2) + '.'); }
  if (/^好?(?:多謝|唔該)/.test(bare) && bare.length < 8) return thanks();
  if (ctx.meds && /^(?:我)?(?:想|要)?跳過.{0,6}藥$/.test(bare)) return medicineTalk('我的藥', '我嘅藥', ctx);
  if (/^(?:幫我)?影(?:下|吓|張|個)?(?:相|成分|餐牌)/.test(bare)) return reply('好,影張相俾我睇。', 'Opening the camera.', { action: { type: 'camera' } });
  if (/要 ?(?:交|買|還|寄|做|去|攞|pay|buy|call|get|see|visit)/i.test(s) && taskWhen(s, ctx.now)) return addTask('記低' + s.replace(/(^|[^唔])要 ?(?=交|買|還|寄|做|去|攞|pay|buy|call|get|see|visit)/i, '$1'), ctx);
  if ((m = s.match(/唔好.{0,4}(?:唔記得|忘記)(.+)/))) return addTask('記低' + m[1], ctx);
  if (/凍唔凍|熱唔熱/.test(bare)) return weather(s.replace(/出面/g, '') + '天氣', ctx);
  if (/^(?:打|call)/.test(s) || /[?？]|邊|咩|點樣|點解|幾/.test(s.replace(/\d+點|[一二三四五六七八九十兩]+點/g, ''))) return null;
  m = s.match(/^(?:幫我|請|唔該)?(?:添加|增加|加入|加|購買|購|要買|我需要|需要|我得|記得)(?:多|返|個|啲|一下)?(?:買)?(?:在)?(.+)/);
  if (m && !/鬧鐘|城市|藥|提醒|天氣|熱|字|數|幫|^大|^細/.test(m[1])) return addTask('記低' + (/添加|增加|加|購|買/.test(m[0].slice(0, 6)) || /雞蛋|牛奶|麵包|米|菜|肉|紙/.test(m[1]) ? m[1].replace(/^/, '買') : m[1]), ctx);
  if (/要/.test(s) && taskWhen(s, ctx.now) && stripTime(s).length > 2) return addTask('記低' + s.replace(/(^|[^唔])要/, '$1'), ctx);              // "星期六要飲喜酒"
  var w = taskWhen(s, ctx.now), rest = stripTime(s).replace(/在|預約/g, '').trim();
  if (w && w.hasTime && rest.length > 1) return addTask('記低' + s, ctx);                     // "醫生預約明天下午三點"
  if (w && w.hasTime && !rest) return setAlarms(s, ctx);                          // "聽日九點" on its own
  return null;
}
