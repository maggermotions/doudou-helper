// Buses and the subway
// ---------- buses, with no place named ----------
var ROUTE = /(?:^|[^A-Za-z])((?:Q|B|M|S|BX|BM|QM|SIM|X)\d{1,3})(?![\dA-Za-z])/i;
var BUS = /巴士|公車|公交|(?:等|幾耐|幾時|幾點).{0,5}(?:先|至|才)?有車(?!位)|下一?班車|架車(?=幾時|幾點|仲|到)|\bbus(?:es)?\b/i;
function busOnly(s) {
  if (!BUS.test(s) && !(ROUTE.test(s) && /幾時|幾點|幾耐|到|嚟|來|when|next/i.test(s))) return false;
  var x = s.replace(/(?:幾時|幾點|幾耐|多久|咩時候|咩時間|就快|快要?|仲未|仲有幾耐|先)(?:會|先|再)?(?:到|嚟|來)|到(?:咗|未|站|了)|去(?=坐|搭)|(?:等|搭|坐).{0,2}去(?=$)/g, '');
  return !/(?:去|返|回|到|\bto\b)(?!\s*$)/i.test(x) || /(?:去|到)邊/.test(x);
}
// "之後嗰班呢?" and "另一個站呢?" right after he told her about a bus.
function busAgain(s, ctx) {
  var last = ctx.lastBus, t = s.replace(/\s/g, '').replace(/(?:呀|啊|呢|吖)+$/, '');
  if (!last) return null;
  if (/^(?:咁|同埋)?(?:再)?(?:之後|跟住|下|後面)(?:嗰|一|那|再)*(?:班|架|部)?(?:車|巴士)?(?:係|仲有|要等)?(?:幾時|幾點|幾耐|幾多分鐘)?(?:到|嚟|有)?$/.test(t) && t.length > 1) return reply('等等,我睇下之後嗰班。', 'Checking the one after.', { action: { type: 'bus', line: last.line || '', near: !!last.near, after: true } });
  if (/(?:另(?:外)?一?|第二|其他|其它|對面|隔籬|旁邊)(?:嗰|那)?個?站/.test(t)) return reply('等等,我睇下附近其他站。', 'Checking other stops nearby.', { action: { type: 'bus', line: last.line || '', near: true, other: true } });
  return null;
}
// The MTA's own Bus Time page for a line, opened inside the app: every stop, and where each bus is now.
function busTimeSite(line) { return { label: '🌐 MTA 看 ' + line, text: line + ' bus time 網站', en: 'All ' + line + ' stops on MTA Bus Time' }; }
function buses(s, ctx) {
  var route = s.match(ROUTE);
  if (route && /bus ?time|網站|網頁|website|mta/i.test(s)) return reply('好,幫你開 MTA 嘅 ' + route[1].toUpperCase() + '。揀你個站就見到幾時到。', 'Opening MTA Bus Time for ' + route[1].toUpperCase() + '. Pick the stop.', {
    action: { type: 'open', url: 'https://bustime.mta.info/m/?q=' + route[1].toUpperCase(), recent: 'Bus ' + route[1].toUpperCase() }
  });
  if (/(?:想|要|去)(?:去)?(?:搭|坐)(?:架|部)?(?:巴士|公車|公交車?)|i (?:want|need).*bus/i.test(s) && !route && !/附近|站|幾/.test(s)) return reply('你想搭 bus 去邊度呢?', 'Where do you want to go by bus?', {
    pending: { kind: 'dest', mode: 'transit' }, buttons: [{ label: '🚏 附近 bus 站', text: '附近巴士站' }]
  });
  var here = /附近|呢度|這裡|這裏|身邊|最近|邊個站|站(?:喺|在)|nearby|near me|closest/i.test(s);
  if (ctx && ctx.busServer && (here || !ctx.busStop)) return reply('等等,我睇下附近嘅 bus。', 'Checking buses near her.', { action: { type: 'bus', near: true, line: route ? route[1].toUpperCase() : '' } });
  if (ctx && ctx.busStop && !here) return reply('等等,我睇下架 bus。', 'Checking the bus.', { action: { type: 'bus', line: route ? route[1].toUpperCase() : '' } });
  if (route) return reply('好,幫你睇 ' + route[1].toUpperCase() + ' 幾時到。揀返你個站。', 'Opening MTA Bus Time for ' + route[1].toUpperCase() + '. Pick the stop.', {
    action: { type: 'open', url: 'https://bustime.mta.info/m/?q=' + route[1].toUpperCase(), recent: 'Bus ' + route[1].toUpperCase() }
  });
  return reply('好,幫你搵附近嘅 bus 站。撳個站就見到幾時到。', 'Opening Google Maps: bus stops nearby. Tap a stop to see arrival times.', {
    action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('bus stop'), recent: '附近 bus 站' }
  });
}

// The server sends the times; this turns them into his words. b: { name, line, buses: [{ line, to, min }] }
// "SELECT BUS FLUSHING MAIN ST STA via KISSENA" -> "Flushing Main St"
function busHeading(to) {
  var x = String(to || '').replace(/\b(?:select bus(?: service)?|\+?selectbus|sbs|ltd|limited|rush|local|express)\b/ig, ' ').replace(/\s(?:via|crosstown)\b.*$/i, '').replace(/\b(?:sta|station|term|terminal)\b\.?\s*$/i, '').replace(/\s+/g, ' ').trim();
  return (x || String(to || '')).toLowerCase().replace(/(^|[ \/-])([a-z])/g, function (a, b, c) { return b + c.toUpperCase(); });
}
function busJSON(json) {
  var b = JSON.parse(json), all = b.buses || [], list = b.line ? all.filter(function (x) { return x.line.toUpperCase().replace('-SBS', '') === b.line; }) : all, x = list[0], gone = x;
  if (b.after && x) { list = list.filter(function (y) { return y.line === gone.line && y.to === gone.to; }).slice(1); x = list[0]; if (!x) return JSON.stringify({ say: punctuate(b.mandarin ? '之後的 ' + gone.line + ' 還沒有消息。' : '之後嗰班 ' + gone.line + ' 仲未有消息。'), show: punctuate('之後的 ' + gone.line + ' 還沒有消息。'), en: 'No news yet of the ' + gone.line + ' after this one.', icon: 'bus.fill', buttons: [{ label: '📍 附近其他 bus', text: '附近巴士站', en: 'Other buses nearby' }], rows: [] }); }
  var near = [{ label: '📍 附近其他 bus', text: '附近巴士站', en: 'Other buses nearby' }];
  if (b.line) near.push(busTimeSite(b.line));
  if (x) near.unshift({ label: '🔄 另一個方向', text: '附近 ' + x.line.replace(/-SBS$/i, '') + ' 巴士', en: 'The other direction' });
  var way = x && x.to ? ' 去 ' + busHeading(x.to) + ',' : '', wayWritten = x && x.to ? ' 往 ' + busHeading(x.to) + ',' : '';
  if (!x) {
    var which = b.line || 'bus';
    return JSON.stringify({ say: punctuate(b.mandarin ? '暫時沒有 ' + which + ' 來。' : '暫時未有 ' + which + ' 嚟。'), show: punctuate('暫時沒有 ' + which + ' 來。'), en: 'No ' + which + ' on the way right now.', icon: 'bus.fill', buttons: near, rows: [] });
  }
  var next = list.slice(1).filter(function (y) { return y.line === x.line && y.to === x.to; })[0];
  var say = function (m) { return (b.after ? (m ? '之後的 ' : '之後嗰班 ') : '') + (m ? (x.min < 1 ? x.line + (way || ' ') + '快到了!' : x.line + (way || ' ') + '還有 ' + x.min + ' 分鐘到。') + (next ? '再下一班,' + next.min + ' 分鐘。' : '') : (x.min < 1 ? x.line + (way || ' ') + '就嚟到喇!' : x.line + (way || ' ') + '仲有 ' + x.min + ' 分鐘到。') + (next ? '再下一班,' + next.min + ' 分鐘。' : '')); };
  return JSON.stringify({
    say: punctuate(say(b.mandarin)), show: punctuate((b.after ? '之後的 ' : '') + (x.min < 1 ? x.line + (wayWritten || ' ') + '快到了!' : x.line + (wayWritten || ' ') + x.min + ' min 到。') + (next ? '下一班 ' + next.min + ' min。' : '')),
    en: x.line + ' to ' + busHeading(x.to) + (x.min < 1 ? ' is arriving.' : ' in ' + x.min + ' min.') + (next ? ' The one after: ' + next.min + ' min.' : ''), icon: 'bus.fill', buttons: near, rows: list.slice(0, 4)
  });
}

// Stops around her. n: { line, stops: [{ stop, name, meters, buses }] }, nearest first.
function nearBusJSON(json) {
  var n = JSON.parse(json), i = n.mandarin ? 1 : 0, rides = [], seen = {};
  (n.stops || []).forEach(function (s) { (s.buses || []).forEach(function (b) { var k = b.line + '|' + b.to; if (!seen[k]) { seen[k] = 1; rides.push({ line: b.line, to: b.to, min: b.min }); } }); });
  rides.sort(function (a, c) { return a.min - c.min; });
  var trip = [{ label: '🗺️ 打開地圖', text: '開地圖搵巴士站', en: 'Open the map' }];
  if (n.line) trip.unshift(busTimeSite(n.line));         // not near her: the whole line, on the MTA's page
  if (!rides.length) {
    var w = n.line || 'bus';
    return JSON.stringify({ say: punctuate(['附近暫時未有 ' + w + ' 嚟。', '附近暫時沒有 ' + w + ' 來。'][i]), show: punctuate('附近暫時沒有 ' + w + ' 來。'), en: 'No ' + w + ' coming nearby right now.', icon: 'bus.fill', buttons: trip });
  }
  var wait = function (m, j) { return m < 1 ? ['就嚟到', '快到了'][j] : ['仲有 ' + m + ' 分鐘', '還有 ' + m + ' 分鐘'][j]; }, nice = function (x) { return x.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); };
  var words = function (j, written) {
    if (n.line) return n.line + ':' + rides.slice(0, 2).map(function (r) { var t = wait(r.min, j); return '去 ' + nice(r.to) + ' ' + (written ? t.replace(/ 分鐘/, ' min') : t); }).join(',') + '。';
    var f = wait(rides[0].min, j), others = rides.slice(1).map(function (r) { return r.line; }).filter(function (l, k, a) { return l !== rides[0].line && a.indexOf(l) === k; }).slice(0, 3);
    return ['附近最快係 ', '附近最快的是 '][j] + rides[0].line + ',' + (written ? f.replace(/ 分鐘/, ' min') : f) + '。' + (others.length ? ['仲有 ', '還有 '][j] + others.join('、') + '。' : '');
  };
  return JSON.stringify({ say: punctuate(words(i)), show: punctuate(words(1, true)), icon: 'bus.fill', buttons: trip,
    en: n.line ? n.line + ': ' + rides.slice(0, 2).map(function (r) { return 'to ' + nice(r.to) + ' in ' + r.min + ' min'; }).join(', ') + '.' : 'Soonest nearby: ' + rides[0].line + ' in ' + rides[0].min + ' min.' });
}

// ---------- subway changes ----------
var LINE_ZH = { '一': '1', '二': '2', '三': '3', '四': '4', '五': '5', '六': '6', '七': '7' };
function subwayLine(text) {
  var m = String(text).match(/(?:^|[^0-9A-Za-z])([1-7]|[ABCDEFGJLMNQRWZ])(?=\s*(?:號線|號車|線|地鐵|train|號(?!\d)))/i) || String(text).match(/(?:地鐵|train)\s*([1-7]|[ABCDEFGJLMNQRWZ])(?![0-9A-Za-z])/i), z = String(text).match(/([一二三四五六七])號(?:線|車|地鐵)/);
  return m ? m[1].toUpperCase() : z ? LINE_ZH[z[1]] : '';
}
function subway(text, s, ctx) {
  var line = subwayLine(s) || subwayLine(text);
  if (!/地鐵|subway|train/i.test(s + text) && !line) return null;
  if (!/有冇(?:事|問題|改|延誤|停|開|行)|正唔正常|正常|延誤|改(?:動|道|咗)|停(?:駛|唔停|咗)|壞(?:咗|車)|行唔行|開唔開|出事|塞車|(?:點樣|怎麼樣)(?=[呀啊]?$)|\b(?:delays?|running|status|changes?|ok(?:ay)?|problems?)\b/i.test(s + ' ' + text)) return null;
  if (!line && !(ctx.subwayLines || []).length) return reply('你想睇邊條地鐵線?例如七號線。', 'Which subway line? For example, the 7.', { pending: { kind: 'subway' } });
  var when = /週末|周末|星期六|星期日|禮拜六|禮拜日|禮拜天|weekend|saturday|sunday/i.test(s + text) ? 'weekend' : /聽日|明天|明日|tomorrow/i.test(s + text) ? 'tomorrow' : /今晚|夜晚|tonight/i.test(s + text) ? 'tonight' : '';
  return reply('等等,我睇下地鐵。', 'Checking the subway' + (when ? ' (' + when + ')' : '') + '.', { action: { type: 'subway', lines: line ? [line] : ctx.subwayLines, when: when } });
}
var SUBWAY_KIND = [
  [/no (?:scheduled )?service|suspend/i, '停駛', '停駛', 'suspended'], [/skip/i, '有啲站唔停', '有些站不停', 'skipping stops'], [/rerout/i, '改咗路線', '改了路線', 'rerouted'], [/express to local/i, '快車改做慢車', '快車改成慢車', 'running local'],
  [/local to express/i, '慢車改做快車', '慢車改成快車', 'running express'], [/delay/i, '有延誤', '有延誤', 'delayed'], [/reduced|less frequent|slow/i, '班次少咗', '班次少了', 'running less often'], [/board/i, '上車位置改咗', '上車位置改了', 'boarding elsewhere'], [/shuttle|bus/i, '要轉接駁 bus', '要轉接駁 bus', 'replaced by shuttle buses']
];
// The MTA's own list of alerts. q: { lines, now, mandarin }. Only what is happening now or starts within the hour.
function subwayJSON(feed, json) {
  var q = JSON.parse(json), now = q.now / 1000, seen = {}, found = [];
  // The hours she asked about: now (and the next hour), tonight, tomorrow, or the coming weekend. New York time, as the phone is.
  var day = new Date(q.now), mid = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime() / 1000, from = now, to = now + 3600, when = q.when || '';
  if (when === 'tonight') { from = Math.max(now, mid + 18 * 3600); to = mid + 30 * 3600; }
  if (when === 'tomorrow') { from = mid + 86400; to = mid + 2 * 86400; }
  if (when === 'weekend') { var toSat = (6 - day.getDay() + 7) % 7; from = day.getDay() === 0 ? now : Math.max(now, mid + toSat * 86400); to = day.getDay() === 0 ? mid + 86400 : mid + (toSat + 2) * 86400; }
  (JSON.parse(feed).entity || []).forEach(function (e) {
    var a = e.alert; if (!a) return;
    var periods = a.active_period || [], on = !periods.length || periods.some(function (p) { return (+p.start || 0) <= to && (!+p.end || +p.end >= from); });
    if (!on) return;
    var extra = a['transit_realtime.mercury_alert'] || {}, type = String(extra.alert_type || ''), text = '';
    if (/information outage|extra service|station notice|elevator|no active/i.test(type)) return;
    ((a.header_text || {}).translation || []).forEach(function (t) { if (t.language === 'en') text = String(t.text || '').replace(/\[([^\]]{1,20})\]/g, '$1').replace(/\s+/g, ' ').trim(); });
    if (!text) return;
    var routes = (a.informed_entity || []).filter(function (i) { return !i.agency_id || i.agency_id === 'MTASBWY'; }).map(function (i) { return String(i.route_id || '').replace(/X$/, ''); });
    q.lines.forEach(function (l) {
      if (routes.indexOf(l) < 0 || seen[l + text]) return;
      seen[l + text] = 1;
      var k = SUBWAY_KIND.filter(function (x) { return x[0].test(type); })[0] || SUBWAY_KIND.filter(function (x) { return x[0].test(text); })[0] || [null, '有改動', '有改動', 'changed'];
      found.push({ line: l, text: text, zh: k[2], yue: k[1], en: k[3], live: /delay|suspend/i.test(type) && !/planned/i.test(type) ? 0 : 1 });
    });
  });
  found.sort(function (a, b) { return a.live - b.live; });
  found = found.slice(0, 4);
  var names = q.lines.map(function (l) { return l + ' 號線'; }).join('、'), say, show, en;
  var span = { tonight: ['今晚', '今晚', 'tonight'], tomorrow: ['聽日', '明天', 'tomorrow'], weekend: ['呢個週末', '這個週末', 'this weekend'] }[when] || ['而家', '現在', 'right now'];
  if (!found.length) { say = [names + span[0] + '冇改動通知。', names + span[1] + '沒有改動通知。']; en = 'No alerts ' + span[2] + ' for: ' + q.lines.join(', ') + '.'; } else {
    var each = function (key) { var done = {}, out = []; found.forEach(function (f) { var w = f.line + ' 號線' + f[key]; if (!done[w]) { done[w] = 1; out.push(w); } }); return out.slice(0, 3).join(','); };
    say = ['留意呀!' + (when ? span[0] + ',' : '') + each('yue') + '。', '注意!' + (when ? span[1] + ',' : '') + each('zh') + '。']; en = 'Heads up: ' + found.map(function (f) { return f.line + ' ' + f.en; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') + '.';
  }
  show = say[1];
  return JSON.stringify({ say: punctuate(say[q.mandarin ? 1 : 0]), show: punctuate(show), en: en, icon: 'tram.fill', buttons: [], serious: found.some(function (f) { return /suspended|shuttle/.test(f.en); }), alerts: found.map(function (f) { return { line: f.line, kind: f.zh, text: f.text }; }) });
}
