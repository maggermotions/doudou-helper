// People in Contacts, and phone calls
// ---------- people in her Contacts ----------
// ctx.people: [{ names: ['Amy Chan', 'Amy', '阿May'], address }], only those with an address. It never leaves the phone.
function bareName(x) { return fold(String(x || '')).toLowerCase().replace(/[^\p{L}\p{N}\s.'’&-]/gu, '').trim().replace(/[’']/g, '').replace(/^(?:my |the |我(?:個|個人|嘅|的)?|去|到)/, '').replace(/^(?:阿|老(?=.$)|小(?=.$))/, '').replace(/[\s.]+/g, ''); }
// "阿May屋企", "Amy's house", "陳醫生度" -> who, and whether she plainly means somebody's place
function personOf(dest, ctx) {
  var x = String(dest || '').trim(), home = /(?:.)(?:屋企|家裡|家里|家|間屋|住嘅地方)$|(?:'?s)? (?:house|home|place|apartment|apt)$/i.test(x);
  var name = x.replace(/(?:嘅|的)?(?:屋企|家裡|家里|家|間屋|住嘅地方|嗰度|個度|度|那裡|那里)$/, '').replace(/(?:['’]?s)? (?:house|home|place|apartment|apt|office)$/i, '').replace(/['’]s$/i, '').replace(/^(?:my |我(?:個|嘅|的)?)(?=.)/i, '').trim(), want = bareName(name);
  var all = want ? (ctx.people || []).filter(function (c) { return c.names.some(function (n) { return bareName(n) === want; }); }) : [];
  if (!all.length && familyGroup(name) >= 0) all = (ctx.people || []).filter(function (c) { return c.names.some(function (n) { return cardGroup(n) === familyGroup(name); }); });
  if (!all.length && want.length > 1) all = (ctx.people || []).filter(function (c) { return c.names.some(function (n) { var y = bareName(n); return y.length > 1 && (y.indexOf(want) === 0 || (/[一-鿿]/.test(want) && y.indexOf(want) >= 0)); }); });
  return { name: name, all: onePerAddress(all), home: home || familyGroup(name) >= 0 };
}
// "mom", 阿媽, 媽咪 and 媽媽 are one person, however the contact is written.
var FAMILY = ['mom|moms|mum|mums|mommy|mama|mamas|momma|mummy|mami|媽麻|mother|mothers|ma|媽|媽媽|媽咪|老媽|母親|媽子|妈|妈妈|妈咪|老妈|母亲|妈子', 'dad|dads|daddy|dada|papa|baba|爸比|father|fathers|爸|爸爸|爹哋|爹地|老豆|父親|父亲', 'daughter|daughters|女|個女|囡囡|女兒|女儿|大女|細女|细女', 'son|sons|仔|個仔|兒子|儿子|大仔|細仔|细仔', 'grandma|grandmas|grandmother|婆婆|嫲嫲|奶奶|外婆|阿婆', 'grandpa|grandpas|grandfather|公公|爺爺|爷爷|外公|阿公', 'oldersister|家姐|姐姐|大姐', 'youngersister|妹妹|細妹|细妹|阿妹', 'olderbrother|大佬|哥哥|阿哥', 'youngerbrother|細佬|细佬|弟弟', 'husband|husbands|老公|先生|丈夫', 'wife|wifes|老婆|太太'].map(function (x) { return new RegExp('^(?:' + x + ')$', 'i'); });
function familyGroup(x) { var y = bareName(x); for (var i = 0; i < FAMILY.length; i++) if (FAMILY[i].test(y) || FAMILY[i].test(x)) return i; return -1; }
// A card in Contacts is often called "Mama ❤️", "Mom cell" or 媽媽手機. "Amy's Mom" is somebody else.
function cardGroup(n) {
  var g = familyGroup(n), x = String(n).replace(/[^\p{L}\p{N}\s'’]/gu, ' ').replace(/\s+/g, ' ').trim();
  [/^(?:my )?([a-z]+?)(?:['’]s)?(?: (?:cell|cellphone|mobile|phone|iphone|home|house|new|old|work)\b.*)?$/i, /^(?:我)?(?:個|个|嘅|的)?(.{1,3}?)(?:的|嘅)?\s?(?:手機|手机|電話|电话|屋企|家|新|舊|旧|cell|phone|home).*$/i].forEach(function (re) { var m = g < 0 && x.match(re); if (m) g = familyGroup(m[1]); });
  return g;
}
function onePerAddress(list) { var seen = {}; return list.filter(function (c) { var k = bareName(c.address).replace(/[,-]/g, '').slice(0, 14); if (seen[k]) return false; seen[k] = 1; return true; }); }
// In Contacts, but nobody wrote an address there.
function nameOnly(name, ctx) {
  var want = bareName(name), g = familyGroup(name);
  return want ? (ctx.noAddress || []).filter(function (ns) { return ns.some(function (n) { return bareName(n) === want || (g >= 0 && cardGroup(n) === g); }); })[0] || null : null;
}
var PICK = { label: '👤 喺電話簿揀', text: '開電話簿' };
function pickCard(name, mode, call) { return reply('好,喺電話簿揀返個人。', 'Opening Contacts to choose a person.', { action: { type: 'pickContact', name: /朋友|親戚|同事|人$|friend|someone|relative/i.test(name || '') ? '' : name || '', mode: mode || null, call: !!call } }); }
// Heard almost right: "Emmy" for Amy, 陳美 for 陳美玲
function alike(a, b, loose) {
  a = bareName(a); b = bareName(b);
  if (a.length < 2 || b.length < 2) return false;
  if (/[一-鿿]/.test(a)) return loose && a.split('').filter(function (c) { return b.indexOf(c) >= 0; }).length >= 2;
  if (/[一-鿿]/.test(b) || (!loose && a.length < 4)) return false;
  var bones = function (x) { return x.replace(/[aeiou]/g, '').replace(/(.)\1+/g, '$1'); };
  if (loose && bones(a).length > 1 && bones(a) === bones(b)) return true;
  var row = [], i, j; for (j = 0; j <= b.length; j++) row[j] = j;
  for (i = 1; i <= a.length; i++) { var was = row[0]; row[0] = i; for (j = 1; j <= b.length; j++) { var keep = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, was + (a[i - 1] === b[j - 1] ? 0 : 1)); was = keep; } }
  return row[b.length] <= (loose && a.length > 5 ? 2 : 1);
}
function closePeople(name, ctx, loose) { return (ctx.people || []).filter(function (c) { return c.names.some(function (n) { return alike(name, n, loose) || alike(name, n.split(' ')[0], loose); }); }); }
function shortPlace(address) { return String(address).split(',')[0].trim(); }
// Cards she can press. They are told apart by number, because three stores can have one name.
function cards(list) { return list.map(function (c, i) { return { label: c.names[0], text: '第' + '一二三四'[i] + '個', id: c.place ? 'place' : 'person', note: c.note || shortPlace(c.address) }; }); }
var NOT_THESE = { label: '都唔係', text: '都唔係' };
function offer(say, en, list, next, query) {
  list = list.slice(0, 3);
  return reply(say, en, { pending: Object.assign({ kind: 'who', people: list, loose: true, query: query || null }, next), buttons: cards(list).concat([list.some(function (c) { return c.place; }) ? NOT_THESE : PICK]) });
}
// Places the iPhone found around her. ctx.found: { 'target': [{ names, address, note }] }; not there yet means: go and look.
var AREA = /^(?:flushing|manhattan|brooklyn|queens|(?:the )?bronx|chinatown|jamaica|elmhurst|bayside|corona|forest hills|jackson heights|times square|central park|new york|nyc|jfk|laguardia|newark|法拉盛|唐人街|華埠|緬街|八大道|布魯克林|布碌崙|曼哈頓|皇后區|艾姆赫斯特|時代廣場|中央公園)$/i;
function findable(dest, ctx) { return !!ctx.canFind && dest.length > 1 && dest.length < 50 && !AREA.test(dest.trim()) && !/\d.*(?:\bst\b|street|\bave?\b|avenue|road|\brd\b|blvd|街|道|路)/i.test(dest); }
function lookFor(dest, ctx) {
  var need = needOf(dest), q = need ? need[2] : dest.trim();
  // "Elmhurst Hospital", "Kissena Park": a name, not just any hospital. Search the whole name.
  if (need && dest.replace(need[0], ' ').replace(/附近|最近|就近|嘅|的|間|個|一間|呢度|nearest|closest|nearby|near me|a|an|the|any|some/gi, ' ').trim().length > 1) { need = null; q = dest.trim(); }
  var got = (ctx.found || {})[q];
  if (!got) return { ask: reply('等等,我搵下。', 'Looking for it nearby: ' + q + '.', { action: { type: 'places', words: q }, pending: ctx.pending || null }) };
  var words = fold(q).toLowerCase().replace(/[’']/g, '').split(/\s+/);
  var list = need || /[一-鿿]/.test(q) ? got : got.filter(function (c) { var n = fold(c.names[0]).toLowerCase().replace(/[’']/g, ''); return words.every(function (w) { return n.indexOf(w) >= 0; }); });
  return { list: list.map(function (c) { return { names: c.names, address: c.names[0] + ', ' + c.address, note: c.note, place: true }; }), need: need };
}
// "最近嘅油站": the closest ones as cards here, with a button for the map itself.
function nearHere(r, text, ctx) {
  var url = (r.action && r.action.type === 'open' && String(r.action.url)) || '', m = url.match(/google\.com\/maps\/search\/\?api=1&query=([^&#]+)/);
  if (!m || !ctx.canFind || /maps?\b|地圖|地图/i.test(text) || (ctx.pending && ctx.pending.kind === 'who')) return r;
  var q = decodeURIComponent(m[1]).replace(/ near me$| 附近$/, '').trim();
  if (!q || /bus stop|巴士站/i.test(q)) return r;
  var got = (ctx.found || {})[q];
  if (!got) return r.unsure && ctx.helper ? r : reply('等等,我搵下。', 'Looking for it nearby: ' + q + '.', { action: { type: 'places', words: q }, pending: ctx.pending || null });
  if (!got.length) return r;
  var list = got.slice(0, 3).map(function (c) { return { names: c.names, address: c.names[0] + ', ' + c.address, note: c.note, place: true }; });
  return reply('附近有呢' + (list.length > 1 ? '幾' : '一') + '間。想去邊間就撳邊間。', 'Nearby, closest first. Press one for directions.', {
    pending: { kind: 'who', people: list, then: 'go', mode: null, origin: null, maps: null, map: url },
    buttons: cards(list).concat([{ label: '🗺️ 喺地圖睇', text: '喺地圖睇' }])
  });
}

// ---------- phone calls ----------
// 打電話俾阿媽, 打俾阿媽, 同阿媽傾電話, 给妈妈打电话, "call mom". The iPhone shows the name and asks before it dials.
var GIVE = '(?:俾|畀|比|給|给|被|卑|彼)', POLITE = '^(?:幫我|幫手|唔該|麻煩你?|請|可唔可以|可以|同我|替我|而家|即刻|快啲|我想|我要|想|要|你|都都|[\\s,，])*';
var CALLS = [
  new RegExp(POLITE + '(?:打|撥|通|傾)(?:個|返|番|一個|一下)*(?:電話|电话|call)(?:去|返|番|過去)?(?:' + GIVE + '|去|到|同|搵)? ?(.*)$', 'i'),
  new RegExp(POLITE + '(?:打|call|致電|phone)(?:返|番|去|個)*' + GIVE + ' ?(.+)$', 'i'),
  new RegExp(POLITE + '(?:致電|call) ?(?:返|番)? ?([一-鿿].*)$', 'i'),
  new RegExp(POLITE + '(?:' + GIVE + '|同|和|跟|搵) ?(.+?) ?(?:打(?:個|返|番|一個)*(?:電話|电话|call)|傾(?:下|吓|個)*(?:電話|偈)|講(?:下|吓)?電話|聽電話|通電話)$', 'i'),
  /^(?:please |can you |could you |help me |i want to |i need to |i'?d like to |doudou[, ]*)*(?:make (?:a )?(?:phone )?call(?: to)?|phone call(?: to)?|call|phone|ring|dial)(?: up)?(?: (.+?))?(?: (?:for me|please|now|right now|on the phone))*$/i,
  /^(?:please |can you |could you )*(?:give|get) (.+?) (?:a (?:call|ring)|on the phone)(?: please)?$/i
];
var VIDEO = /視像|視頻|facetime|video ?call|video ?chat/i;
// The same few names, as the phone tends to mishear them.
function callName(x) {
  x = x.replace(/[。，,.!?！？]+$/g, '').replace(/(?:呀|啊|啦|喇|吖|得唔得|好唔好|可以嗎|好嗎|吧|先|please)+$/i, '').replace(/^(?:我(?:個|嘅|的)?|my )(?=.)/i, '').replace(/(?:嘅|的)?(?:電話|手機)$/, '').trim();
  if (/^[亞啊呀阿丫]?[媽嗎馬麻嘛罵碼瑪妈]$/.test(x)) return '阿媽';
  if (/^[媽馬麻嗎][媽馬麻嗎]$/.test(x)) return '媽媽';
  if (/^[媽馬麻][咪米味迷]$/.test(x)) return '媽咪';
  if (/^[爸巴吧]{2}$|^[亞啊呀阿][爸巴吧]$/.test(x)) return '爸爸';
  return x;
}
// ctx.recentCalls: newest first. Only people still in her phone book; none is fine.
function recentRow(recent, book) {
  var out = [];
  (recent || []).forEach(function (r) {
    var d = String(r.phone || '').replace(/\D/g, '');
    var hit = d && book.filter(function (c) { return String(c.phone).replace(/\D/g, '') === d; })[0];
    if (hit && out.length < 3 && !out.some(function (o) { return o === hit; })) out.push(hit);
  });
  return out;
}
function dial(c, video) {
  var n = String(c.phone || c.address).replace(/[^\d+]/g, '');
  return reply('好,打俾' + spokenName(c.names[0]) + '。撳一下確認就打。', (video ? 'FaceTime with ' : 'Calling ') + c.names[0] + '. iPhone asks to confirm.', { action: { type: 'open', url: (video ? 'facetime://' : 'tel://') + n } });
}
function callTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, ''), video = VIDEO.test(x), m = null;
  if (!ctx.phones || x.length > 40 || /提我|提醒|記低|記住|記得|寫低|唔好打|話我|叫我|有人|佢打|打咗|打嚟|清單|remind|remember|note|\blist\b|write|called|calls\b/i.test(x) || RIDE.test(x) || /架車|taxi|\bcab\b|ambulance|白車|救護|police|差人|報警/i.test(x)) return null;
  if (/聽日|聽朝|聽晚|後日|今晚|星期|禮拜|每|[\d一二三四五六七八九十]點|tomorrow|tonight|every|\b(?:mon|tues|wednes|thurs|fri|satur|sun)day\b| at \d/i.test(x)) return null;
  if (video) x = x.replace(/(?:打|開)?(?:個)?(?:視像|視頻)(?:電話|通話|call)?/g, '打電話').replace(/\b(?:facetime|video ?(?:call|chat))(?: with)?\b/i, 'call').replace(/^(.*(?:同|和|跟).+?)打電話$/, '$1打電話');
  for (var i = 0; i < CALLS.length && !m; i++) m = x.match(CALLS[i]);
  if (!m) return null;
  var name = callName(m[1] || ''), han = /[一-鿿]/.test(x), book = ctx.phones.map(function (c) { return { names: c.names, address: c.phone, phone: c.phone, note: c.note || '' }; });
  var digits = name.replace(/[零〇一二三四五六七八九]/g, function (c) { return c === '〇' ? 0 : '零一二三四五六七八九'.indexOf(c); }).replace(/[\s()-]/g, '');
  if (/^\+?\d{7,15}$/.test(digits)) return dial({ names: [digits], phone: digits }, video);
  if (/^\+?\d+$/.test(digits)) return null;                  // 911 and the like are handled elsewhere
  var next = { kind: 'who', then: 'call', video: video, loose: true };
  if (!name || /^(?:人|邊個|someone|somebody|個朋友|朋友)$/i.test(name)) {
    // The last 3 she called through DouDou (the iPhone does not let any app read the Phone app's history): side by side, names only.
    var known = recentRow(ctx.recentCalls, book);
    return reply('你想打俾邊個呢?', 'Who should he call?', { pending: Object.assign({ people: known }, next), buttons: cards(known).map(function (b) { b.row = true; b.note = ''; return b; }).concat([Object.assign({ soft: true }, PICK)]) });
  }
  var who = personOf(name, { people: book });
  if (who.all.length === 1) return dial(who.all[0], video);
  if (who.all.length) return reply('有幾個' + who.name + '。打俾邊個呢?', 'More than one: ' + who.name + '. Which one?', { pending: Object.assign({ people: who.all.slice(0, 3) }, next), buttons: cards(who.all.slice(0, 3)).concat([PICK]) });
  if (!han && familyGroup(name) < 0) return null;             // "call the landlord" is something to remember
  if (ctx.contacts === 'ask') return reply('等等,我睇下 Contacts。', 'Asking to see Contacts, for the number.', { action: { type: 'contacts' }, pending: ctx.pending || null });
  var near = closePeople(name, { people: book }, true).slice(0, 3);
  if (near.length) return reply('係咪呢個人呢?', 'Nobody called ' + name + '. Similar names:', { pending: Object.assign({ people: near }, next), buttons: cards(near).concat([PICK]) });
  return reply('我搵唔到' + name + '嘅電話號碼。喺電話簿揀返個人,我會記住。', 'No number for ' + name + '. Choose the person in Contacts and he remembers.', { pending: Object.assign({ people: [], alias: name }, next), buttons: [PICK] });
}
