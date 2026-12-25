// ---------- follow-ups: what she was just talking about ----------
// ctx.topic: the note the app keeps on the phone for ten minutes. { of: 'trip' | 'meal' | 'weather' | 'place' | 'money', at, ... }
// A reply's `topic`: a new note to keep, null to forget it, or nothing to leave it as it is.
// A follow-up is turned into a full request for the rules that already exist wherever it can be.
var TOPIC_LASTS = 10 * 60 * 1000;
var FORGET = /^(?:算|算喇|算啦|算數|唔使喇|唔使啦|唔要喇|冇嘢喇?|forget it|never ?mind)$/i;
var NEVER_NOTED = /藥|药|痛|病|癌|血|醫|医|懷孕|密碼|密码|password|medicine|pills?/i;
var LEADS_ON = /^(?:咁|那|噉|同埋|如果|改做|改成|唔係|不是|仲有|what about|how about|and )|(?:呢|呢呀|點呀|怎麼樣)$/i;

function freshTopic(ctx) { var t = ctx && ctx.topic; return t && t.of && ctx.now - t.at < TOPIC_LASTS ? t : null; }
function topicWords(text) { return String(text || '').replace(/[。，,.!?！？]+/g, ' ').replace(/\s+/g, ' ').trim(); }
function keepTopic(r, note, ctx) { if (note) { note.at = ctx.now; r.topic = note; } return r; }
function asked(say, en, written, labels, note, ctx) {
  var r = reply(say, en, { buttons: labels.map(function (l) { return { label: l[0], text: l[1] }; }) });
  r.written = written; r.sure = true;
  return keepTopic(r, note, ctx);
}
function topicCopy(t, more) { var out = {}, k; for (k in t) if (k !== 'ask' && k !== 'want') out[k] = t[k]; for (k in more || {}) out[k] = more[k]; return out; }

// ----- the trip -----
function mergeTrip(old, more) {
  var f = {}, k;
  for (k in old) f[k] = old[k];
  if (more.ym) { delete f.depart; delete f.back; }
  if (more.depart) delete f.ym;
  for (k in more) f[k] = more[k];
  delete f.anywhere;
  return f;
}
function hotelReply(t, ctx) {
  var f = t.f || {}, city = f.to;
  if (!city) return asked('邊度嘅酒店呀?', 'Hotels where?', '哪里的酒店？', [], { of: 'trip', f: f, want: 'hotel' }, ctx);
  if (!f.depart && !f.ym) return asked(city + '嘅酒店,幾月去呀?', 'Hotels in that city. Which month?', city + '的酒店，几月去？', [], { of: 'trip', f: f, want: 'hotel' }, ctx);
  var trip = flyTrip(f, ctx.now), known = flyCity(city), en = known ? known[2] : city;
  var query = 'hotels in ' + en + ' ' + trip.depart + (trip.back ? ' to ' + trip.back : '') + (f.people ? ' ' + f.people + ' adults' : '');
  var days = flyShowDay(trip.depart) + (trip.back ? '到' + flyShowDay(trip.back) : '');
  var say = city + '酒店,' + flyDayWords(trip.depart) + (trip.back ? '到' + flyDayWords(trip.back) : '') + ',啱唔啱?';
  var r = reply(say, 'Hotels in ' + en + ', ' + trip.depart + (trip.back ? ' to ' + trip.back : '') + '. Right?', {
    pending: { kind: 'confirm', action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(query), recent: '酒店 ' + city }, done: '好,開酒店。', doneEn: 'Opening hotels.' },
    buttons: YES_NO, pose: 'GoatTravel'
  });
  r.written = city + '酒店，' + days + '。啱唔啱？'; r.sure = true;
  return keepTopic(r, { of: 'trip', f: f, hotel: true }, ctx);
}
function tripFollow(x, t, ctx) {
  var f = t.f || {}, more = flightFacts(x, ctx.now), city = f.to;
  if (/酒店|住邊|住哪|住宿|住嘅地方|住的地方|\bhotels?\b/i.test(x) && !/附近|呢度|這裡/.test(x)) return hotelReply(topicCopy(t, { f: mergeTrip(f, more) }), ctx);
  if (t.want === 'hotel' && (more.to || more.ym || more.depart)) return hotelReply(topicCopy(t, { f: mergeTrip(f, more) }), ctx);
  if (city && /好玩|景點|景点|旅行團|旅行团|things to do|what.{0,8}fun|attractions?|\btours?\b/i.test(x) && !/附近|呢度|這裡|这里/.test(x)) {
    var month = f.ym ? +f.ym.split('-')[1] : f.depart ? +f.depart.split('-')[1] : 0, when = month ? zh(month) + '月' : '';
    var fun = 'https://www.google.com/search?q=' + encodeURIComponent([city, when, /旅行團|旅行团|\btours?\b/i.test(x) ? '旅行團' : '好玩'].filter(Boolean).join(' '));
    if (/嗰邊|那邊|那边|嗰度|那裡|那里|\bthere\b/i.test(x) || cityIn(x) === city) return keepTopic(reply('好,上 Google 搵' + city + when + '好玩嘅嘢。', 'Searching Google for things to do in ' + ((flyCity(city) || [])[2] || city) + '.', { action: { type: 'open', url: fun } }), topicCopy(t), ctx);
    var sure = asked(city + when + '嘅好玩嘢,啱唔啱?', 'Things to do in ' + ((flyCity(city) || [])[2] || city) + ', right?', city + when + '的好玩地方，对吧？', [['✓ ' + city, city], ['📍 附近', '附近']],
      topicCopy(t, { ask: [[city + '|啱|係|對|对|yes', fun], ['附近|呢度', '附近景點']] }), ctx);
    return sure;
  }
  if (city && /飲茶|食嘢|食飯|餐廳|好嘢食|好食|美食|點心|dim ?sum|\beat\b|\bfood\b|restaurants?/i.test(x) && !/附近|呢度/.test(x)) {
    var food = (x.match(/飲茶|點心|dim ?sum/i) || ['好嘢食'])[0];
    var there = 'https://www.google.com/search?q=' + encodeURIComponent(city + ' ' + (food === '好嘢食' ? '美食' : food));          // in the app, not Google Maps
    if (/嗰邊|那邊|嗰度|\bthere\b/i.test(x) || cityIn(x) === city) return keepTopic(reply('好,上 Google 搵' + city + food + '。', 'Searching Google for food in ' + ((flyCity(city) || [])[2] || city) + '.', { action: { type: 'open', url: there } }), topicCopy(t), ctx);
    return asked('想喺' + city + '定附近' + food + '呀?', 'In ' + ((flyCity(city) || [])[2] || city) + ', or nearby?', city + '的，还是附近的？', [['📍 ' + city, city], ['📍 附近', '附近']],
      topicCopy(t, { ask: [[city + '|嗰邊|那邊|啱|係|對|对|yes', there], ['附近|呢度', '附近' + (food === '好嘢食' ? '餐廳' : food)]] }), ctx);
  }
  if (ctx.pending && ctx.pending.kind === 'flight') return null;          // the card on screen takes the rest itself
  if (city && /(?:嗰邊|那邊|嗰度|那裡|那里|over there)/i.test(x) && /天氣|落雨|下雨|凍|熱|遮|weather/i.test(x))
    return keepTopic(decide(((x.match(/聽日|明天|後日/) || [''])[0]) + city + '天氣', Object.assign({}, ctx, { pending: null })), topicCopy(t), ctx);
  if (/機場|airport/i.test(x) && /點去|怎麼去|帶我去|how (?:do|to)/i.test(x)) return keepTopic(decide('帶我去 JFK 機場', Object.assign({}, ctx, { pending: null })), topicCopy(t), ctx);
  if (t.hotel && /^(?:咁|那)?(?:要)?(?:幾錢|幾多錢|多少錢)/.test(x))
    return asked('機票定係酒店呀?', 'Tickets or the hotel?', '机票，还是酒店？', [['✈️ 机票', '機票'], ['🏨 酒店', '酒店']], topicCopy(t, { ask: [['機票|飛機', '#tickets'], ['酒店', '#hotel']] }), ctx);
  if (!LEADS_ON.test(x) && !/個人(?:去)?$/.test(x)) return null;
  delete more.anywhere;
  if (!Object.keys(more).length || /天氣|鬧鐘|記低|提(?:醒)?我|打(?:電話)?俾/.test(x)) return null;
  return flightReply(mergeTrip(f, more), Object.assign({}, ctx, { pending: null }), false);
}

// Her city written anywhere in the sentence, from the flight list.
function cityIn(x) { var c = FLY_CITIES.filter(function (c) { return new RegExp(c[0], 'i').test(x); })[0]; return c ? c[1] : ''; }
var BEST_TIME = /(?:幾時|幾月|咩時候|什麼時候|甚麼時候|邊個月|哪個月|最好|最佳).{0,8}(?:最好|最佳|去|旅行|好)|best (?:time|month|season)|when (?:should|is (?:it )?best)/i;
function bestTime(city, ctx, t) {
  var r = reply('好,上 Google 查下' + city + '幾月去最好。', 'Searching Google for the best time to visit ' + ((flyCity(city) || [])[2] || city) + '.', { action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(city + ' 幾月去最好'), recent: 'Google: ' + city + ' 幾月去最好' } });
  r.written = '好，上 Google 查一下' + city + '几月去最好。'; r.sure = true;
  return keepTopic(r, t && t.of === 'trip' ? topicCopy(t) : { of: 'trip', f: { to: city } }, ctx);
}

// ----- cooking -----
function mealFollow(x, t, ctx) {
  var dish = t.dish, fresh = Object.assign({}, ctx, { pending: null });
  var other = null;
  DISHES.forEach(function (d) { d[0].split('|').forEach(function (n) { if (fold(x).indexOf(n) >= 0) other = n; }); });
  if (other && other !== dish && /^(?:咁|那|唔係|不是)/.test(x)) return keepTopic(shopping(other + '材料'), { of: 'meal', dish: other }, ctx);
  if (other) return null;                                 // she named a dish: the usual rules know what to do
  var instead = /^(?:唔係|不是)\s*係?(.{2,8})$/.exec(x);      // "唔係,係蒸魚": another dish
  if (instead && !/月|號|點/.test(instead[1])) return keepTopic(webSearch('上網搵 ' + instead[1] + ' 食譜'), { of: 'meal', dish: instead[1] }, ctx);
  if (/(?:要)?買(?:啲)?(?:咩|乜|什麼)|^(?:咁|那)?(?:要)?(?:咩|乜|什麼)?(?:材料|食材)/.test(x)) return keepTopic(shopping(dish + '材料') || webSearch('上網搵 ' + dish + ' 材料'), topicCopy(t), ctx);
  if (/(?:有冇|有沒有|睇|看)?.{0,3}(?:片|video|youtube)/i.test(x) && LEADS_ON.test(x)) return keepTopic(youTube('YouTube ' + dish + ' 做法'), topicCopy(t), ctx);
  if (/^(?:咁|那)?(?:點整|點煮|點做|怎麼做|做法|食譜)/.test(x)) return keepTopic(webSearch('上網搵 ' + dish + ' 食譜'), topicCopy(t), ctx);
  if (/邊(?:度|到)(?:可以)?買|喺邊買|哪(?:裡|里)(?:可以)?買|where.*buy/i.test(x)) return keepTopic(decide('附近超市', fresh), topicCopy(t), ctx);
  if (/提(?:醒)?我(?:去)?買(?:餸|嘢|啲嘢)?(?:呀|啊)?$/.test(x)) return keepTopic(decide(x.replace(/買.*$/, '買煮' + dish + '嘅餸'), fresh), topicCopy(t), ctx);
  return null;
}

// ----- weather -----
var SOME_DAY = /今日|聽日|明天|後日|后天|(?:禮拜|星期|週)[一二三四五六日天]/;
function weatherFollow(x, t, ctx) {
  var place = t.place || '', city = null;
  CITIES.forEach(function (c) { var m = x.match(new RegExp(c[0], 'i')); if (m) city = c[0].split('|')[0]; });
  var day = (x.match(SOME_DAY) || [''])[0], rain = /帶遮|帶傘|落雨|下雨|umbrella/i.test(x);
  if (!rain && !((day || city) && LEADS_ON.test(x))) return null;
  if (!rain && /鬧鐘|叫我|提(?:醒)?我|記低|酒店|機票|飛/.test(x)) return null;
  var when = day || (t.day === 1 ? '聽日' : t.day === 2 ? '後日' : '');
  return decide(when + (city || place) + (rain ? '落唔落雨' : '天氣'), Object.assign({}, ctx, { pending: null }));
}

// ----- a place she looked for -----
function placeFollow(x, t, ctx) {
  var name = t.name, fresh = Object.assign({}, ctx, { pending: null });
  var lead = '^(?:咁|那)?(?:佢|嗰度|那裡)?(?:今日|聽日|而家)?';
  if (new RegExp(lead + '(?:幾點(?:鐘)?(?:先)?(?:關門|開門|收工|閂門)|開到幾點|開唔開|營業時間)').test(x)) return keepTopic(webSearch('上網搵 ' + name + ' 營業時間'), topicCopy(t), ctx);
  if (new RegExp(lead + '(?:點(?:樣)?去|怎麼去|帶我去)(?:呀|啊|呢)?$').test(x)) return keepTopic(decide('帶我去' + name, fresh), topicCopy(t), ctx);
  if (new RegExp(lead + '(?:電話(?:幾號|號碼)?)(?:呀|啊|呢)?$').test(x)) return keepTopic(webSearch('上網搵 ' + name + ' 電話'), topicCopy(t), ctx);
  return null;
}

// ----- money -----
function moneyFollow(x, t, ctx) {
  if (!LEADS_ON.test(x)) return null;
  var n = dollarsSaid(x), to = null;
  MONEY.forEach(function (c) { if (new RegExp(c[0], 'i').test(x) && c[1] !== t.from) to = c[1]; });
  if (!n && !to) return null;
  var note = topicCopy(t, { amount: n || t.amount, to: to || t.to });
  return keepTopic(reply('等等,我睇下今日嘅匯率。', 'Checking today\'s rate.', { action: { type: 'money', amount: note.amount, from: note.from, to: note.to }, pose: 'GoatNotes' }), note, ctx);
}

var FOLLOWS = { trip: tripFollow, meal: mealFollow, weather: weatherFollow, place: placeFollow, money: moneyFollow };

// Nil when her words are not a follow-up: the usual rules take them.
function followUp(text, ctx) {
  var p = ctx.pending;
  if (p && !p.quiet && !/^(?:flight|shopping|recipe)$/.test(p.kind) && !(p.kind === 'confirm' && p.action && p.action.type === 'open')) return null;
  var x = topicWords(text), t = freshTopic(ctx);
  if (x && x.length <= 90 && BEST_TIME.test(x)) {
    var where = cityIn(x) || (t && t.of === 'trip' && (t.f || {}).to);
    if (where && !/機票|机票|flight|鬧鐘|记低|記低/i.test(x)) return bestTime(where, ctx, t);
  }
  if (!x || x.length > 40) return null;
  if (!t) {
    if (/^(?:咁|那)(?:啲|邊度嘅)?(?:酒店|住宿)(?:呢)?$|^(?:what|how) about (?:the )?hotels?$/i.test(x)) return hotelReply({ f: {} }, ctx);
    return null;
  }
  // One of his own questions about the topic: her answer picks which.
  if (t.ask) for (var i = 0; i < t.ask.length; i++) if (new RegExp('^(?:喺|去|係)?(?:' + t.ask[i][0] + ')(?:嗰個|嘅|的)?(?:呀|啊|啦)?$').test(x)) {
    var go = t.ask[i][1];
    if (go === '#hotel') return hotelReply(topicCopy(t), ctx);
    if (go === '#tickets') return flightReply(topicCopy(t.f), Object.assign({}, ctx, { pending: null }), false);
    if (/^https/.test(go)) return keepTopic(reply('好,上 Google 搵。', 'Searching Google.', { action: { type: 'open', url: go } }), topicCopy(t), ctx);
    return keepTopic(decide(go, Object.assign({}, ctx, { pending: null })), topicCopy(t), ctx);
  }
  return FOLLOWS[t.of] ? FOLLOWS[t.of](x, t, ctx) : null;
}

// What this answer was about, to keep for her next sentence. Nil: nothing to change.
function topicOf(r, text, ctx) {
  var a = r.action || {}, p = r.pending || {}, x = topicWords(text), old = freshTopic(ctx);
  if (NEVER_NOTED.test(x)) return null;
  if (a.type === 'flightPicker') {
    var f = {};
    ['to', 'depart', 'back', 'ym', 'oneWay', 'people', 'price', 'sort'].forEach(function (k) { if (a[k] !== undefined) f[k] = a[k]; });
    return { of: 'trip', f: old && old.of === 'trip' && a.more ? mergeTrip(old.f, f) : f };
  }
  if (a.type === 'shopping') return { of: 'meal', dish: a.dish };
  if (p.kind === 'recipe') return { of: 'meal', dish: String(p.dish).replace(/^(?:煮|整|做|炒(?=.{3,}))/, '') };
  if (a.type === 'weather') return { of: 'weather', place: a.place || '', day: a.day || 0 };
  if (a.type === 'money' && a.from) return { of: 'money', amount: a.amount, from: a.from, to: a.to };
  if (p.kind === 'mode' && !p.who && p.dest && !/屋企|家|\d{2,}/.test(p.dest)) return { of: 'place', name: p.dest };
  var map = a.type === 'open' && /google\.com\/maps\/search\/\?api=1&query=([^&]+)/.exec(a.url || '');
  if (map) {
    var name = decodeURIComponent(map[1]).replace(/ near me$| ?附近 ?/g, '').trim();
    if (name && !/\d{2,}/.test(name)) return { of: 'place', name: name };
  }
  return null;
}
