// Directions, and finding places
// ---------- getting around (Google Maps) ----------

var RIDE = /uber|的士|叫車|叫架車|打車/i;
var URGENT = /^(?:我)?(?:好|覺得)?(?:暈|頭暈|好暈)(?:呀|啊|喇|啦|咗)?$|喘(?:唔|不)(?:到|過)|喘不上|跌倒|摔倒|摔了|跌(?:咗|了)?落(?:地|樓|床)|(?:叫|嗌)(?:唔|不)醒|(?:冇|沒有?|無)反應|昏迷|半邊身|嘴歪|口歪|(?:煤氣|瓦斯|gas).{0,2}(?:漏|味)|(?:食|吃)(?:多|錯)(?:咗|了).{0,4}藥|[鯁哽噎](?:親|住|到|咗)|救(?:救)?我|can ?not breath|can'?t get up|collapsed|not (?:waking|wake) up|out of breath|(?:我|佢|媽|爸|公|婆|人).{0,4}(?:跌倒|跌低|跌咗|跌傷|摔倒|摔了|滑倒|仆咗)|^(?:跌倒|跌低|摔倒|仆低)|跌咗?(?:一)?跤|撞親頭|頭(?:好|很|有啲)暈|好暈|(?:入|抖|唞|透)唔到氣|喘不過氣|不能呼吸|有賊|有小偷|爆竊|入屋(?:打劫|偷嘢)|搶劫|打劫|失火|起火|冒煙|噎(?:住|到)|鯁(?:住|親)喉|瓦斯味|\bburglar|break(?:ing)? in(?:to)? my|being robbed|[心胸]口.{0,4}(?:痛|翳|頂住)|胸.{0,2}痛|心臟病|(?:唞|透|抖|呼吸|吸).{0,2}(?:唔到|不到|困難)|唔夠氣|起唔到身|起不來|暈低|暈倒|中風|流好多血|流血不止|血流不止|食錯藥|食多咗藥|吃錯藥|火燭|着火|著火|跌親|仆親|頭暈|天旋地轉|漏煤氣|煤氣味|聞到煤氣|chest (?:pain|hurts?|is tight|feels? tight|pressure)|(?:can'?t|cannot|trouble|hard to|difficulty) breath|faint(?:ed|ing)|passed out|bleeding (?:a lot|badly)|(?:wrong|too many|too much) (?:pills?|medicines?|meds)|smell(?:s like)? gas|(?:not|stopped|isn'?t) breathing|unconscious|won'?t wake up|choking|(?:took|had|swallowed) (?:too many|the wrong|too much|extra)|(?:阿?媽|阿?爸|老公|老婆|個仔|個女|佢|我)(?:暈|昏)(?:咗|倒|低|了)|燒(?:着|著)咗|(?:有|好多)煙火|there(?:'s| is) (?:a )?(?:fire|smoke)|smoke (?:in|coming)|(?:call|need|get) (?:me )?(?:an? |the )?(?:ambulance|police|fire department)|白車|救護車|報警|救火|dizzy|i fell|stroke|heart attack|call 911|九一一|911/i;
var NOT_URGENT = /記低|寫低|記下|提我|提醒|預防|youtube|影片|買|紀念/i;
var SCAM = /(?:中咗|中了|贏咗|中).{0,3}(?:獎|彩票|大獎|lottery|prize).{0,14}(?:手續費|行政費|稅|俾錢|畀錢|交錢|過錢|匯款|gift ?card|禮物卡)|(?:銀行|bank|apple|amazon|微軟|microsoft).{0,10}(?:問|要|叫我講|叫我俾).{0,6}(?:密碼|password|pin|驗證碼|code)|(?:問|要|攞)我?(?:個|嘅)?驗證碼|(?:短訊|短信|訊息|text|message|whatsapp|微信|email|電郵).{0,24}(?:撳|㩒|click|按|點).{0,6}(?:link|連結|網址|條)|包裹.{0,12}(?:問題|撳|link|連結|俾錢|付錢|運費)|(?:問|要|叫)我?(?:攞|要|俾|畀|講).{0,4}(?:密碼|驗證碼|password)|(?:有人|佢|對方|打(?:電話|嚟|來)|話我|說我|叫我|要我).{0,12}(?:匯款|轉帳|轉賬|轉錢|信用卡號|銀行(?:戶口|帳號|卡號)|社保號|(?:apple|蘋果|steam|google ?play) ?card|蘋果卡|禮物卡|欠(?:咗|了)?稅|欠(?:咗|了)?錢)|(?:帳戶|戶口|賬戶|銀行卡)(?:被|俾人)?凍結|(?:公安|領事館|移民局|警察|稅局|irs).{0,8}(?:打(?:電話|來|嚟)|要錢|叫我|要我)|(?:孫|仔|女)(?:撞車|出事|被捉|坐監).{0,8}(?:錢)|(?:grandson|granddaughter|son|daughter|relative).{0,20}needs? (?:bail )?money|(?:叫|要|話|問|講).{0,8}(?:撳|㩒|點擊|click|入|輸入|俾|講|畀)(?:個)? ?(?:link|連結|password|密碼|驗證碼)|(?:罰款|fine|bail|保釋|tax|稅).{0,14}(?:gift ?cards?|禮品卡)|bail money|in jail.{0,12}money|(?:有人|對方|打(?:電話|嚟|來)(?:話|叫|要|說)|話我|叫我|要我|呃).*(?:過錢|過數|轉賬|轉錢|匯錢|gift ?card|禮品卡|密碼|驗證碼|社安號|social security|俾錢|保釋)/i;
var LOST = /[蕩盪]失(?:咗|左)?路|唔認得路|迷路|唔識路|唔知(?:道)?(?:自己|我)?喺邊|唔知(?:道)?(?:自己|我)?而家喺邊|^(?:i'?m |i am |im )?lost$/i;
var MODES = { transit: ['搭 bus 或者 subway ', 'by transit'], driving: ['揸車', 'by car'], walking: ['行路', 'on foot'], uber: ['Uber', 'by Uber'] };
// Directions only when she asks how to get somewhere, or to be taken there (Maggie, 2026-12-23). Saying she wants or has to go is not asking.
var HOW_WAY = new RegExp([
  '(?:^|[^幾兩一二三四五六七八九十0-9])點樣?去', '點行(?:呀|啊|呢)?$', '點走(?:呀|啊|呢)?$', '點(?:樣)?(?:行|走|搭車|坐車)(?:去|到)', '點(?:樣)?(?:搭車|坐車)(?:呀|啊|呢)?$',
  '(?:怎麼|怎么|怎樣|怎样|如何)(?:去|走|坐)', '(?:點樣?|怎麼|怎么|怎樣|怎样)(?:返|番|回)(?:屋企|家)', '(?:帶|带|送)我(?:返|番|回)(?:屋企|家)', '(?:可以|才能|如何)(?:返|番|回)(?:屋企|家)', '搵路(?:返|番|回)(?:屋企|家)',
  '(?:返|番|回)(?:屋企|家).{0,2}(?:(?:搭|坐)(?:咩|乜|什麼|什么|邊|哪|幾)|路線|點行|點走|怎麼走|怎么走)', '去.+(?:搭|坐)(?:什麼|什么|哪路|邊度路|幾路|几路)', '去.+有(?:咩|乜)車', '有(?:咩|乜)車(?:搭)?去', '點(?:樣)?(?:搭|坐).{0,6}去', '(?:搭|坐)(?:咩|乜|什麼|什么).{0,6}去',
  '(?:哪路|幾路|几路|邊架|邊路|邊度路|幾號)(?:車|车|巴士).{0,4}去', '去.+(?:點(?:樣)?(?:行|走|搭|坐)|搭咩|坐咩|搭乜|搭幾號|搭邊架|怎麼走|怎么走|怎麼坐|怎么坐)',
  '^(?!.*(?:沖涼|沖凉|瞓|旅行|煮|等)).*去.+(?:要|搭車要|坐車要)?幾耐(?:到)?(?:呀|啊|呢)?$', '去.+路線', '路線(?:點|去)', '^去.+(?:嘅|的)(?:巴士|公車|車)$',
  '(?:帶|带|送)我.{0,4}去(?!咗|過)', 'take ?我去', '導航', '导航'].join('|'), 'i');
// "搭 bus 去唐人街", "搭 7 train 去 Manhattan", "行路去圖書館": she is telling him the way to take her.
var BY_WAY = /^(?:幫我|唔該)*\s*(?:(?:搭|坐)\s*(?:車|[A-Za-z]{1,3}\d{1,3})|(?:(?:搭|坐)\s*)?(?:[0-9一二三四五六七八九A-Z]{1,2}\s*(?:號(?:線|車)?|train|地鐵)|(?:巴士|地鐵|火車|公車|公交車?|小巴|bus|subway|train)(?:\s*[0-9一二三四五六七八九A-Z]{1,2}\s*(?:號(?:線|車)?)?)?)|行路|走路|步行|揸車|開車|drive|walk)\s*去/i;
// Talk about a trip, not asking for one: how it was, how it is, or that it happened.
var SOMEONE_TAKES = /(?:佢|個女|個仔|老公|老婆|阿女|阿仔)(?:話)?(?:會|要|想)?(?:帶|送)我去/;      // news, not a request
var NOT_ASKING = /好唔好|好不好|好(?:攰|累|舒服|遠|远|貴|贵|迫|方便)|尋日|琴日|昨天|昨日|去咗|去過|去完/;
// Going home: only the sentence that asks for it. "個孫幾時返屋企" and "返屋企好攰" are not.
var GO_HOME = /^(?:(?:幫我|唔該|我哋|我|想|要|而家|依家|依加|咁|帶|带|送|唔識路|唔識|搵唔到路|唔記得路)\s*)*(?:返|番|回)(?:屋企|家)(?:幾耐)?(?:喇|啦|呀|啊|咯|嘞)*$/;
function asksWay(s) {
  if (/^(?:我)?(?:想|要)去$/.test(s)) return true;          // the directions row on the feature list: he asks where
  if (SOMEONE_TAKES.test(s)) return false;
  if (GO_HOME.test(s.replace(/[，,。！!？?\s]|唔該|麻煩你?|請|快啲|快點|可唔可以|可不可以/g, ''))) return true;
  if (BY_WAY.test(s)) return !NOT_ASKING.test(s);
  if (/(?:返|番|回)(?:屋企|家)/.test(s) && BY_WAY.test(s.replace(/(?:返|番|回)(?=屋企|家)/, '去'))) return true;      // "搭車返屋企"
  return (HOW_WAY.test(s) || HOW_WAY.test(s.replace(/(?:返|番|回)(?=屋企|家)/, '去'))) && !/去咗|去過|去完|(?:尋日|琴日|昨天|昨日)帶|好攰$/.test(s);
}
// The nearest one of something.
var NEAREST = /(?:邊(?:度|間)|哪(?:裡|家|間))(?:係|是)?最近|最近(?:嗰|那|的)?(?:間|家|個)?.{0,3}(?:喺邊|在哪)|(?:邊間|哪家).{1,20}最近|最近嗰(?:間|個)|最近的|\b(?:nearest|closest) one\b/i;
// "Jackson Heights 附近有冇餐廳", "Main Street 有冇廁所": an English place name, then what she wants there.
function nameNearby(s) {
  var m = s.match(/^\s*([A-Z][A-Za-z0-9'&. ]*?)\s*(?:嗰度|嗰邊|嘅)?(附近)?\s*(?:有冇|有無|有沒有|有咩|邊度有)\s*(.+?)(?:呀|啊|呢)?$/);
  if (!m || /youtube|google|\bbus\b|uber/i.test(m[1])) return null;
  var need = needOf(m[3]) || (/餐廳|餐館|嘢食/.test(m[3]) ? [null, '餐廳', 'restaurants'] : null);
  var food = CUISINES.filter(function (c) { return c[0].test(m[3]); })[0];
  if (food) need = [null, food[1], food[2]];
  return need && (m[2] || need[2] === 'public restroom') ? { at: m[1].trim(), need: need } : null;
}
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
  return p.replace(/\s*(?:要|大約|搭車要|坐車要)?幾耐.*$/, '').replace(/\s*(?:點樣?|怎麼|怎么|怎樣)(?:行|走|搭|坐)(?:車|车|巴士|地鐵)?(?:去)?(?:好)?(?:呀|啊|呢)?$/, '').replace(/\s*(?:搭|坐)(?:咩|乜|幾號|邊架)(?:車|巴士)?(?:好)?(?:呀|啊|呢)?$/, '').replace(/\s*(?:嗰邊|嗰度|喺邊)$/, '').replace(/\s*(?:(?:搭|坐)(?:什麼|什么|哪路|邊度路|幾路|几路)(?:車|车)?|有(?:咩|乜)車(?:搭)?)(?:呀|啊|呢)?$/, '').replace(/^(?:去|到|返)/, '').replace(/(?:呀|啊|啦|喇|吖|呢|嘅|唔該|點樣去|點去|點行|點搭車?|要點樣?|應該|搭咩車|要搭咩車|搭咩巴士|坐咩車|邊度)+$/g, '')
    .replace(/嘅?(?:巴士|公車|車)$/, '').replace(/(?:點樣|點|應該|要)$/, '').replace(/(?:搭|坐)(?:巴士|地鐵|火車|公車|車|小巴)(?:去)?$/, '').trim();
}
function go(dest, mode, origin, ctx) {
  var place = dest, words = dest, who = null;
  if (/^(?:屋企|我屋企|家|家裏|家裡|屋)$/.test(dest)) {
    if (!ctx.home) return reply('我未知道你屋企喺邊。講個地方名,再問我一次。', 'Home address is not set. Add it in Family settings.', { pose: 'GoatLost' });
    place = ctx.home; words = '屋企';
  }
  if (place === dest) {
    who = personOf(dest, ctx);
    var next = { then: 'go', mode: mode || null, origin: origin || null, maps: ctx.maps || null }, someone = who.home || familyGroup(who.name) >= 0 || /^阿.|醫生$|^dr\b/i.test(who.name);
    if (who.all.length > 1) return askWho(who, next);
    if (who.all.length) { place = who.all[0].address; dest = who.all[0].names[0]; words = spokenName(dest); }
    else if (someone && ctx.contacts === 'ask') return reply('等等,我睇下 Contacts。', 'Asking to see Contacts, for the address.', { action: { type: 'contacts' }, pending: ctx.pending || null });
    else if (who.home && nameOnly(who.name, ctx)) return reply(who.name + '喺電話簿冇地址。講或者打個地址俾我,我會記住。', 'Found ' + nameOnly(who.name, ctx)[0] + ' in Contacts, but the card has no address. Say or type it and he keeps it.', { pending: { kind: 'address', who: who.name, mode: mode || null }, buttons: [PICK] });
    else if (who.home && (ctx.people || []).length) {
      var near1 = closePeople(who.name, ctx, true);
      next.alias = near1.length || /朋友|親戚|同事|人$|friend|someone|relative/i.test(who.name) ? null : who.name;
      return near1.length ? offer('我搵唔到' + who.name + '。係咪呢個人呢?', 'Nobody called ' + who.name + ' in Contacts. Similar names:', near1, next) : offer('我搵唔到' + who.name + '嘅地址。你想去邊個屋企呢?', 'No address for ' + who.name + '. People with an address:', ctx.people, next);
    }
    else if (who.home && ctx.contacts) return reply('我搵唔到' + who.name + '嘅地址。講或者打個地址俾我,我會記住。', 'No address for ' + who.name + ' in Contacts. Say or type the street, or choose the person.', { pending: { kind: 'address', who: who.name, mode: mode || null }, buttons: [PICK] });
    else if (findable(dest, ctx)) {
      var spot = lookFor(dest, ctx);
      if (spot.ask) return spot.ask;
      var both = closePeople(who.name, ctx, false).concat(spot.list);
      if (both.length === 1 && both[0].place && !spot.need) { who.all = both; place = both[0].address; words = dest = both[0].names[0]; }
      else if (both.length) return offer('你想去邊一個呢?', 'Which one? ' + both.slice(0, 3).map(function (c) { return c.names[0]; }).join(', ') + '.', both, next, dest);
    }
    else if (closePeople(who.name, ctx, false).length) return offer('係咪呢個人呢?', 'Does she mean one of these people?', closePeople(who.name, ctx, false), next, dest);
  }
  if (!mode) return reply('去' + words + ',你想點去呢?', 'To ' + dest + ': transit, walking or driving?', {
    pending: { kind: 'mode', dest: dest, who: who && who.all.length === 1 ? who.all[0] : null, origin: origin || null, maps: ctx.maps || null },
    buttons: [{ label: '🚌 Bus / subway', text: '搭車' }, { label: '🚶 行路', text: '行路' }, { label: '🚗 揸車', text: '揸車' }, { label: '🚕 Uber', text: 'Uber' }]
  });
  if (mode === 'uber') return reply('好,開 Uber 去' + words + '。睇清楚地址同價錢先好撳。', 'Opening Uber to ' + dest + '. Check the address and price before you press.', {
    action: { type: 'open', url: uberURL(place, origin), recent: (words === '屋企' ? '返屋企' : '去 ' + words) + ' (Uber)' }
  });
  return reply('好,幫你搵點樣' + MODES[mode][0] + '去' + words + '。', 'Opening Google Maps to ' + dest + ' ' + MODES[mode][1] + '.', {
    action: { type: 'open', url: mapsURL(place, mode, origin) + (typeof ctx.maps === 'string' ? '#' + ctx.maps : ''), recent: (words === '屋企' ? '返屋企' : '去 ' + words) + ' (' + { transit: 'bus / subway', driving: '揸車', walking: '行路' }[mode] + ')' }
  });
}

// ---------- asking for the map by name, and where something is ----------
function placeSearch(q) {
  return reply('好,開 Google Maps 搵 ' + q + '。', 'Finding on Google Maps: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), recent: '地圖 ' + q } });
}
function mapsTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[.!?。！？]+$/, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' '), m, NAMED = /(?:google|谷歌|apple|蘋果) ?(?:maps?|地圖|地图)|\bgmaps?\b/i, apple = /(?:apple|蘋果) ?(?:maps?|地圖)/i.test(x), more = Object.assign({}, ctx, { maps: apple ? 'apple' : NAMED.test(x) ? 'google' : true, mapped: true });
  if (/\bcontacts?\b|電話簿|通訊錄|聯絡人|聯繫人/i.test(x) && !/lens/i.test(x)) {
    var mate = x.replace(/\b(?:please|can you|could you|help me|open|search(?: for)?|find|look ?up|look for|show(?: me)?|get|check|use|go to|from|in|on|the|app|for|contacts?|cards?|list|address|book|info|number)\b/ig, ' ').replace(/幫我|唔該|打開|開|喺|在|搵下|搵|找|查下|查|睇下|睇|電話簿|通訊錄|聯絡人|聯繫人|入面|裡面|度|嘅|的|地址|卡/g, ' ').replace(/\s+/g, ' ').trim();
    if (!mate) return pickCard('', null);
    var her = personOf(mate, ctx);
    if (her.all.length > 1) return askWho(her, { then: 'address' });
    return her.all.length ? addressOf(her.all[0]) : nameOnly(her.name, ctx) || ctx.contacts === 'ask' ? go(mate + ' house', null, null, ctx) : pickCard(her.name, null);
  }
  if (/^開地圖搵巴士站$/.test(x)) return null;                 // the button under the nearby buses
  var named = NAMED.test(x);
  if (named || /\b(?:on|in) (?:the |my )?maps?\b|(?:喺|在|用|開|打開)(?:個)?地圖/i.test(x)) {
    var rest = x.replace(NAMED, ' ').replace(/\b(?:on|in|using|use|with|open|via) (?:the |my )?maps?\b/ig, ' ').replace(/(?:喺|在|用|開|打開)(?:個)?地圖(?:上面?|度)?/g, ' ').replace(/\b(?:please|can you|could you|help me|use|using|open|with|on|the app|app|show me|launch)\b/ig, ' ').replace(/幫我|唔該|打開|開|用|喺|在|上面|入面/g, ' ').replace(/\s+/g, ' ').replace(/^(?:and|同) /, '').trim();
    if (!rest) return apple ? reply('好,開 Apple Maps。', 'Opening Apple Maps.', { action: { type: 'open', url: 'https://maps.apple.com/' } }) : reply('好,開 Google Maps。', 'Opening Google Maps.', { action: { type: 'open', url: 'https://www.google.com/maps' } });
    if (/^to /i.test(rest)) rest = 'directions ' + rest;
    if (/去|返|點行/.test(rest) || /\b(?:to|home|directions|drive|walk|bus|train)\b/i.test(rest)) { var way = decide(rest.replace(/^\s*去/, '帶我去'), more); if (!way.lost) return way; }
    return placeSearch(rest.replace(/^(?:find|search(?: for)?|look ?up|look for|where(?:'s| is)|where|搵|揾|搜尋?|查|睇)(?:下|吓)? ?/i, '').replace(/^(?:the|a|an) /i, '').replace(/ ?(?:喺邊度?|在哪裡?)$/, '').trim() || rest);
  }
  if (/^navigate (?:me )?home$/i.test(x)) return decide('返屋企', more);
  if ((m = x.match(/^(?:show me (?:the |a )?)?map (?:to|of) (.+)$/i))) return decide('directions to ' + m[1], more);
  m = x.match(/^(?:where(?:'s| is| are| does)|(?:what(?:'s| is) )?(?:the )?address (?:of|for)|find (?:the )?address (?:of|for)|what(?:'s| is)) (?:the )?(.+?)(?:'s address| address| live)?$/i);
  if (m && !/address|where/i.test(x)) m = null;
  if (!m && /[一-鿿]/.test(x)) m = x.match(/^(.+?)(?:嘅|的)?(?:地址|喺邊度?|在哪裡?|在哪兒|住(?:喺)?邊度?|住(?:在)?哪裡?)(?:係咩|係乜|係邊|是什麼|呀|啊)?$/);
  if (!m) return null;
  var who = personOf(m[1], ctx);
  if (who.all.length > 1) return askWho(who, { then: 'address' });
  if (who.all.length) return addressOf(who.all[0]);
  if (familyGroup(who.name) >= 0 || nameOnly(who.name, ctx)) return go(who.name + ' house', null, null, ctx);       // never look a person up on Google
  if (/最近|附近|自己|唔知|不知|我哋|我們|嗰個|\b(?:nearest|closest|near(?:by)?|around)\b/i.test(m[1])) return null;
  // "Chase Bank 喺邊度": a bank or pharmacy with its own name. Search for that one, not any of them.
  if (/^(?!(?:the|a|an|any|some|good|nice|great|cheap) )[A-Z][A-Za-z0-9'&.]*(?: [A-Z][A-Za-z0-9'&.]*)* (?:[Bb]ank|[Pp]harmacy)$/.test(m[1].trim())) return nearReply(m[1].trim(), m[1].trim() + ' near me', m[1].trim());
  if (needOf(m[1]) || needOf(m[1].replace(/^(?:(?:an?|the|some|any|good|nice|great|cheap) )+/i, ''))) return /[一-鿿]/.test(m[1]) ? null : nearInEnglish(m[1]);      // "where is the bathroom": the nearest one
  if (/^(?:my|me|i|he|she|it|they|you|we|this|that|everyone|he's|bus|the bus)\b|^(?:我|你|佢|他|她|呢|這|那|嗰|架|巴士|bus)/i.test(m[1])) return null;
  return placeSearch(m[1].replace(/^(?:the|a|an) /i, '').trim());
}
function spokenName(n) { return String(n).replace(/[^\p{L}\p{N}\p{P}\s]/gu, '').replace(/\s+/g, ' ').trim() || n; }
function addressOf(c) {
  return reply(spokenName(c.names[0]) + '嘅地址係 ' + c.address.replace(/, */g, ' ') + '。', c.names[0] + ': ' + c.address + '.', { buttons: [{ label: '🗺️ 點去', text: '帶我去' + c.names[0] }] });
}
function directions(s, ctx) {
  var mode = findMode(s), origin = null, m = s.match(/(?:由|從)(.+?)(?:去|到)(.+)$/);
  if (m) { origin = m[1].replace(/(?:搭|坐)(?:巴士|地鐵|火車|車)$|揸車$|行路$/, '').trim(); return go(tidyPlace(m[2]), mode, /^(?:呢度|而家)/.test(origin) ? null : origin, ctx); }
  if (/(?:返|番|回)(?:屋企|家)/.test(s)) return go('屋企', mode, null, ctx);
  // The name first: "Chinatown 點去". The words around it are not part of the name.
  m = s.match(/^(.+?)\s*(?:要)?(?:點樣?(?:搭車|坐車)?去|點行|點走|點(?:樣)?搭車(?:去)?|(?:搭|坐)咩車去|怎麼坐車去|怎麼去|怎么去|怎麼走|怎么走)(?:呀|啊|呢)?$/);
  if (m && !/去/.test(m[1])) {
    var around = '(?:請問|唔該|麻煩|我想知|我想問|想知|想問|應該|而家|依家|嗰邊|嗰度|喺邊|咁|我哋|我|要|\\s)+';
    var name = tidyPlace(m[1].replace(new RegExp('^' + around), '').replace(new RegExp(around + '$'), ''));
    if (name) return go(name, mode, null, ctx);
  }
  m = s.match(/(?:點樣|點|怎麼|怎么)去(.+)$/) || s.match(/(?:帶我去|我想去|我要去|想去|要去|車去|士去|鐵去|路去|行去|坐去|去到|導航去|導航到|去)(.+)$/);
  if (!m) m = s.match(/^(?:返|番|回)(.+(?:屋企|家))$/);
  var dest = m ? tidyPlace(m[1]) : '';
  if (!dest || /^(?:邊|邊度|咩)$/.test(dest)) {
    // Only the question is spoken. The suggestion is on the screen for her to read, and two small buttons: home and the subway.
    var ask = reply('你想去邊度呢?', 'Where would you like to go? Say a place, a person or an address.', { pending: { kind: 'dest', mode: mode, people: (ctx.people || []).slice(0, 4) }, buttons: [{ label: '🏠 回家', text: '返屋企' }, { label: '🚇 Subway 情況', text: '地鐵有冇事' }] });
    ask.written = '你想去哪里？\n可以说一个地方、一个人，或者一个地址。';
    return ask;
  }
  return go(dest, mode, null, ctx);
}
// "I need gas", "the car is out of gas": she wants a gas station, whatever words she uses.
var GAS = /入油|(?:入|加|冇|冇晒|要)油站|加油|冇油|冇晒油|汽油|油站/;
function nearby(s) {
  var at = nameNearby(s);
  if (at) return nearReply(at.need[1], at.need[2] + ' near ' + at.at, at.need[2] + ' near ' + at.at);
  var shop = s.match(/^(?:幫我|唔該)*搵(?:下|吓)?間\s*([A-Za-z].+)$/);
  if (shop) return placeSearch(shop[1]);
  // "我想去 Costco，最近嗰間喺邊": the name, without the words around it.
  if (NEAREST.test(s) || /最近嘅.+(?:喺邊|在哪)/.test(s)) s = s.replace(/[，,。？?]/g, ' ').replace(/離我|(?:呀|啊)(?=\s|$)/g, ' ').replace(/(?:我)?(?:想|要)去|where(?:'s| is)? the (?:nearest|closest) one|最近(?:嗰|那)?(?:間|家|個)?|(?:邊度|邊間|哪裡|哪家)(?:係|是)?(?=\s|$|最近)|(?:喺|在)(?:邊度?|哪裡?|哪)/gi, ' ').replace(/ +/g, ' ').trim();
  // Asked in her words, shown in her words; only the map search itself is in English.
  if (GAS.test(s)) return reply('好,幫你搵附近嘅油站。', 'Searching Google Maps for nearby: gas station.', { action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=gas%20station%20near%20me', recent: '附近的加油站' } });
  var food = eatTalk(s);
  if (food) return food;
  var q = bareThing(s.replace(/附近|呢度|喺|(?:離我)?最近嘅?|周圍|邊度有|邊度|有冇|有無|有咩|幫我|幫手|搵下|搵|間|我想|我要|嘅|呀|呢|啊|有/g, ' ').replace(/([一-鿿]) +(?=[一-鿿])/g, '$1').replace(/ +/g, ' ').trim());
  if (!q) return reply('你想搵啲咩呢?', 'What are you looking for?', { pending: { kind: 'near' } });
  var need = needOf(q);
  if (/^[A-Z][A-Za-z0-9'&.]*(?: [A-Za-z0-9'&.]+)+$/.test(q) && need) return nearReply(q, q + ' near me', q);      // "Chase bank": that one, not any bank
  // "Chase銀行", "chase 銀行": an English name with a Chinese kind of place after it. Keep the name, or it finds any bank.
  var brand = need && q.match(/^([A-Za-z][A-Za-z0-9'&.]*(?: [A-Za-z0-9'&.]+)*) ?[一-鿿]{2,4}$/);
  if (brand && !/^(?:the|a|an|my)$/i.test(brand[1])) return nearReply(q, brand[1] + ' ' + need[2] + ' near me', q);
  if (need) return nearReply(need[1], need[2] + ' near me', need[2]);
  var r = reply('好,幫你搵附近嘅' + q + '。', 'Searching Google Maps for nearby: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + ' 附近'), recent: '附近 ' + q } });
  r.unsure = !/[A-Za-z]/.test(q) ? q.length > 5 : q.split(' ').length > 3;          // still a sentence, not a place: worth asking the online helper
  return r;
}
// The thing itself: "可唔可以帶我去買鞋" is 買鞋.
function bareThing(q) {
  var before;
  do { before = q; q = q.replace(/^(?:請問|唔該|麻煩你?|可唔可以|可不可以|可以|你|我哋|我們|我|知道|知|想|要|帶|去|睇下|睇|話俾我聽|話我知|今日|今晚|聽日|而家|一?[個啲間]|咩|乜嘢|什麼|邊[個啲間]?|地方|鋪頭|舖頭|店舖|賣|同|係)+(?=.)/, '').replace(/(?:可以|去|買到|買|食|有得|係|喺|幾點.*|推薦|介紹|先|嗎|呀|呢|啦|好|下)$/, '').trim(); } while (q !== before && q);
  return q || before;
}
// Somewhere to eat, however long the sentence: what matters is the kind of food. [words, spoken name, what to search on the map]
var CUISINES = [
  [/粵菜|廣東菜|廣東餐廳|cantonese/i, '粵菜餐廳', 'cantonese restaurant'], [/川菜|四川菜|麻辣|sichuan|szechuan/i, '川菜館', 'sichuan restaurant'], [/上海菜|小籠包|shanghai/i, '上海菜館', 'shanghainese restaurant'], [/東北菜/, '東北菜館', 'dongbei restaurant'],
  [/台灣菜|台灣餐|taiwanese/i, '台灣餐廳', 'taiwanese restaurant'], [/壽司|sushi/i, '壽司店', 'sushi'], [/拉麵|ramen/i, '拉麵店', 'ramen'], [/日本(?:菜|餐|嘢食|料理)|日式|日餐|japanese/i, '日本餐廳', 'japanese restaurant'], [/韓國(?:菜|餐|嘢食|燒烤|料理)|韓式|korean/i, '韓國餐廳', 'korean restaurant'],
  [/泰國(?:菜|餐|嘢食)|泰式|泰餐|\bthai\b/i, '泰國餐廳', 'thai restaurant'], [/越南(?:菜|餐|粉|河|嘢食)|vietnamese|\bpho\b/i, '越南餐廳', 'vietnamese restaurant'], [/印度(?:菜|餐)|\bindian\b/i, '印度餐廳', 'indian restaurant'], [/意大利(?:菜|餐|粉)|意粉|italian/i, '意大利餐廳', 'italian restaurant'],
  [/墨西哥(?:菜|餐)|mexican|tacos?\b/i, '墨西哥餐廳', 'mexican restaurant'], [/西餐|扒房|牛扒|steak ?house/i, '西餐廳', 'steakhouse'], [/素食|齋菜|食齋|吃素|vegetarian|vegan/i, '素食餐廳', 'vegetarian restaurant'], [/海鮮|seafood/i, '海鮮餐廳', 'seafood restaurant'], [/茶餐廳/, '茶餐廳', 'hong kong style cafe'], [/自助餐|buffet/i, '自助餐', 'buffet'],
  [/飲茶|飲早茶|點心|茶樓|酒樓|dim ?sum/i, '茶樓', 'dim sum restaurant'], [/火鍋|打邊爐|hot ?pot/i, '火鍋店', 'hot pot restaurant'], [/薄餅|pizza/i, 'pizza 店', 'pizza'], [/粥(?:店|舖|麵)|食粥/, '粥店', 'congee'], [/中餐|中菜|唐餐|中國菜|chinese/i, '中餐廳', 'chinese restaurant']
];
var EATING = /餐廳|餐館|飯店|食肆|菜館|食店|食飯|吃飯|吃的|好食|好吃|美食|嘢食|食嘢|食咩|食乜|吃什麼|吃東西|早餐|午餐|晚餐|晏晝飯|晚飯|宵夜|肚餓|肚子餓|\b(?:restaurants?|diners?|eats?|eating|food|dinner|lunch|breakfast|brunch)\b/i;
var ORDINARY = /附近|呢度|呢頭|呢區|這裡|這附近|周圍|(?:離我|離呢度)?最近[嘅的]?|請問|唔該|麻煩你?|可唔可以|可不可以|可以|幫我|幫手|幫|話俾我聽|話我知|告訴我|知唔知道?|知道|推薦|推介|介紹|評價|評分|出名|有名|有冇|有無|有沒有|有邊[啲間個]?|有哪些|有咩|有啲|有|冇|邊度|邊[個啲間]|哪些|哪裡|哪家|什麼|甚麼|咩|乜嘢|乜|搵下|搵|找|睇下|睇|查|去|帶|今日|今晚|今朝|聽晚|而家|現在|等陣|一陣|朋友|家人|屋企人|老公|老婆|個仔|個女|孫|我哋|我們|我|你|佢|大家|想|要|同|和|跟|喺|在|係|是|開緊|開門|開|仲|夜|近|平|抵|便宜|幾好|好食|好吃|正|好|啲|些|間|家|個|地方|嘢|東西|嘅|的|呀|啊|呢|嗎|啦|喇|吖|未|晒|俾|畀|給|出|一|兩|下|又|都|先|得|到|唔|不|食|吃|菜|\b(?:can|could|would|will|you|please|help|find|search|for|show|tell|me|my|i|i'?m|we|us|want|need|like|to|go|what|whats|what's|which|where|wheres|where's|are|is|do|does|there|any|some|a|an|the|good|great|nice|best|better|cheap|decent|popular|around|here|near|nearby|by|close|closest|nearest|recommend|suggest|looking|look|at|in|with|and|of|open|now|tonight|today|right|know|place|places|spot|spots|somewhere|something|eat|this|area|have|get|got|that|it|so|hungry|kind|type|options?)\b/gi;
function eatTalk(text) {
  var at = nameNearby(String(text || ''));
  if (at) return nearReply(at.need[1], at.need[2] + ' near ' + at.at, at.need[2] + ' near ' + at.at);
  var s = String(text || '').replace(/[’‘]/g, "'"), kind = CUISINES.filter(function (c) { return c[0].test(s); })[0];
  if (!EATING.test(s) && !(kind && /附近|最近|near|around here|close/i.test(s)) || /藥|超市|街市|supermarket|grocer|cat food|dog food|貓糧|狗糧/i.test(s)) return null;
  // What is left once the ordinary words are gone. A name right in front of 餐廳 is the place she wants.
  var left = s.replace(/[，。？！,.?!]/g, ' ').replace(kind ? kind[0] : /^$/, ' ').replace(new RegExp(EATING.source, 'gi'), ' ').replace(ORDINARY, ' ').replace(/\s+/g, ' ').trim();
  if (kind) return nearReply(kind[1], kind[2] + ' near me', kind[2]);
  var named = left && /[A-Za-z]{3}/.test(left) ? left.replace(/[^A-Za-z0-9'& ]/g, ' ').replace(/ +/g, ' ').trim() : left && left.length >= 2 && left.length <= 5 && left.indexOf(' ') < 0 && new RegExp(left + '(?:嘅|的)?(?:餐廳|餐館|飯店|菜館|食店)').test(s) ? left : '';
  var r = named && named.split(' ').length <= 3 ? nearReply(named, named + ' restaurant near me', named) : nearReply('餐廳', 'restaurants near me', 'restaurants');
  r.unsure = !named && left.replace(/ /g, '').length > 3;
  return r;
}
// The same at the very start, before another rule takes the sentence for a film, a web search or a trip.
function wantsToEat(text) {
  var s = String(text || '').trim();
  if (s.length > 60 || !EATING.test(s) && !CUISINES.some(function (c) { return c[0].test(s); })) return null;
  if (/提(?:醒)?我|記低|記住|清單|叫我|鬧鐘|電話|打俾|打畀|\bcall\b|remind|list|天氣|weather|youtube|google|地圖|\bmaps?\b|上網|影片|視頻|睇片|食譜|點煮|點整|點樣|怎麼|怎樣|how to|recipe|\bcook|材料|英文|english|翻譯|translate|藥|medicine|買咗|食咗|食完|吃了|唔食|唔想|bus|巴士|\btrain\b|地鐵|uber/i.test(s)) return null;
  if (/附近|(?:離我|離呢度)最近|最近[嘅的]|呢頭|呢區|周圍|near ?by|near me|near here|around here|close by|closest|nearest/i.test(s)) return eatTalk(s);
  if (/^(?:請問|唔該|幫我|幫手|我|想|要|你|可唔可以|可以|搵|找|推薦|推介|介紹|有咩|有什麼|有冇|邊[間度]有?|哪裡有?|去|出去|食|吃|個|間|家|啲|好|嘅|的|下|俾我|給我|呀|啊|呢|嗎|今晚|今日|而家|餐廳|餐館|飯店|食飯|吃飯|嘢食|美食|好食|好吃| )+$/.test(s) && /餐廳|餐館|飯店|食肆|出去食飯|出去吃飯|美食|去邊.*(?:食飯|吃飯)/.test(s) && !/做|煮/.test(s)) return eatTalk(s);
  if (/^(?:(?:can|could) you |please )*(?:(?:find|recommend|suggest|show|get)(?: me| us)? |i (?:want|need) (?:to find |to go to )?|looking for |any |where(?:'s| is| are) )?(?:(?:an?|the|some|any|good|great|nice|best|cheap|\w+ese|korean|thai|indian|italian|mexican) )*(?:restaurants?|places? to eat|diners?)(?: please)?[.?!]*$/i.test(s)) return eatTalk(s);
  return null;
}

// Opening an app by its name. Names stay in English, the way she says them.
var APPS = [
  [/\btransit\b/i, 'Transit', 'transit://'], [/youtube/i, 'YouTube', 'https://www.youtube.com'], [/we ?chat|微信/i, 'WeChat', 'weixin://'],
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

// "search the internet for ...", "上網搜 ...", "搜一下 ...": everything after the keyword is the Google query.
var NET_SEARCH = /^(?:(?:please|can you|could you|hey|都都|幫我|唔該|請|请)\s*)*(?:(?:search|look ?up|find|google)(?: up)?(?: the)?\s+(?:internet|web|online|google)(?: for| about)?\s+|(?:google|谷歌)\s+(?!maps?\b|地圖|下)|(?:search(?: for)?|look ?up)\s+(?=.*\b(?:directions?|how to (?:get|go)|way to|bus|train|subway|transit)\b)|(?:上[網网]|[網网]上)(?:搜尋|搜索|搜|搵|查|找)(?:一下|下)?\s*|搜(?:尋|索)?(?:一下|下)\s*)(.+)$/i;
// "可唔可以上網幫我搵下…", "can you go online and search for …": only the thing she wants goes to Google.
var ASK_POLITE = '(?:都都|你哋|你|妳|可唔可以|可不可以|能唔能夠|能不能|可以|唔該|麻煩你?|請|请|幫我|帮我|幫手|同我|我想|想|要|please|can you|could you|would you|help me|and|hey)';
var ASK_WHERE = '(?:(?:去|上|喺|在)?(?:網上|网上|網|网)(?:度|上面)?|(?:上|用|喺|在)? ?(?:google|谷歌)(?:度|上面)|(?:上|用|喺|在) ?(?:google|谷歌)|go (?:on(?:to)? (?:the )?(?:internet|web)|online)|on (?:the )?(?:internet|web|google)|online)';
var ASK_VERB = '(?:(?:搜尋|搜寻|搜索|搜|搵|查|找|睇)(?:一下|下)?|(?:search(?: for)?|look ?up|google(?!度|上面)|find|check)(?: ?(?:一下|下))?)';
var ASK_SEARCH = new RegExp('^(?:(?:' + ASK_POLITE + '|' + ASK_WHERE + ')[ ,，]*)*(?:' + ASK_VERB + '[ ,，]*)?(?:(?:啲|些|一啲|一些|關於|关于|有關|有关|for|about)[ ,，]*)*', 'i');
function askedSearch(s) {
  var said = String(s || '').trim(), lead = said.match(ASK_SEARCH)[0];
  // English sentences are NET_SEARCH's job, except "go on the internet and …".
  if (!/[一-鿿]|go (?:on|online)/i.test(lead)) return '';
  // Only a clear ask for the internet: she names it, or uses a word that means searching.
  if (!new RegExp(ASK_WHERE + '|搜|search|google|谷歌', 'i').test(lead)) return '';
  var q = said.slice(lead.length).replace(/(?:嘅|的)(?:嘢|資料|资料|東西|东西)$/, '').replace(/(?: ?(?:唔該|please|呀|啊|嗎|吗|呢|啦|喇))+$/i, '').trim();
  // Things he has his own way of answering (tickets, weather, the way there, exchange rates) are left to those.
  return /youtube|地圖|地图|\bmaps?\b|機票|机票|airfare|flights?|天氣|天气|weather|點去|怎麼去|怎么去|路線|路线|匯率|汇率/i.test(q) ? '' : q;
}
function netQuery(s) { var q = askedSearch(s), m = q ? null : String(s || '').trim().match(NET_SEARCH); return q ? searchQuery(q) : m ? searchQuery(m[1]) : ''; }
function webSearch(s) {
  if (/^(?:都都|你|幫我|唔該|請|请|上網|上网|\s)*(?:找|搵|叫)?\s*(?:個|个|啲|些)?救兵(?:嚟|來|来|啦|喇|呀|啊|吧)*$/.test(s)) return reply('好!我叫救兵嚟幫手。你慢慢講,我哋一齊諗。', 'Okay! He calls for backup. The AI helps for her next few sentences. She can take her time.', { action: { type: 'assist' }, buttons: [{ label: '🎤 再講一次', text: '#listen' }, { label: '❓ 你識做咩', text: '你識做咩' }] });
  var net = netQuery(s);
  if (net) return reply('好,幫你上 Google 搵' + net + '。', 'Searching Google for: ' + net + '.', { action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(net), recent: 'Google: ' + net } });
  var q = s.replace(/^(?:幫我|唔該|你|我想|上網| )*(?:搜尋|搜索|搜|查)(?:一下|下)?/, '').replace(/搵一下|查一下|幫我|唔該|我想|上網|[上喺]?\s*(?:google|谷歌)\s*(?:上面|度|下(?![晝午]))?|搵下|搵|查下|查|睇下|呀$|呢$/gi, '').replace(/(?:需)?要咩材料|用咩材料|有咩材料|咩材料|嘅材料/, ' 材料').replace(/\s+/g, ' ').trim();
  q = searchQuery(q);
  if (!q) return reply('你想搵啲咩呢?', 'What are you looking for?', { pending: { kind: 'web' } });
  return reply('好,幫你上 Google 搵' + q + '。', 'Searching Google for: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(q), recent: 'Google: ' + q } });
}
