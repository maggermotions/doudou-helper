// The way somewhere new by bus and subway, one step at a time
// The server asks Transit for the routes (server/bus-times.js, /way); this picks the easiest one and puts it into his words.
// q: { ways, title, label, choice, rail, mandarin }   a way: { min, legs: [{ walk, meters } | { kind, line, name, color, to, from, at, stops, leave, lat, lon, alert }] }

var EXPRESS_7 = /main st|willets|junction|woodside|queensboro plaza|court sq|hunters point|vernon|grand central|5 av|times sq|bryant|hudson yards/i;
function rides(way) { return way.legs.filter(function (l) { return l.kind; }); }
// Fewer changes and less walking count for more than a few minutes saved. A train of the LIRR costs extra.
function tripCost(way, rail) {
  var r = rides(way), walk = way.legs.reduce(function (n, l) { return n + (l.kind ? 0 : l.walk); }, 0), on = function (k) { return r.some(function (l) { return l.kind === k; }); };
  return way.min + 12 * Math.max(0, r.length - 1) + 0.7 * walk + (on('train') ? 25 : 0) + (rail && !on('subway') ? 20 : 0);
}
// [Cantonese, written Chinese, English]
function lineWords(l) {
  var x = String(l.line || '').toUpperCase(), fast = l.kind === 'subway' && x.length > 1 && /X$/.test(x), n = fast ? x.slice(0, -1) : x;
  if (l.kind === 'subway') return [n + (/^\d/.test(n) ? ' 號' : ' ') + (fast ? '快車' : '車'), n + (/^\d/.test(n) ? ' 號線' : ' 線') + (fast ? '快車' : ''), 'the ' + n + (fast ? ' express' : '') + ' train'];
  if (l.kind === 'bus') return [l.line + ' 巴士', l.line + ' bus', 'the ' + l.line + ' bus'];
  if (l.kind === 'train') return ['火車,' + (l.name || l.line), '火車,' + (l.name || l.line), 'the train, ' + (l.name || l.line)];
  return [l.name || l.line, l.name || l.line, l.name || l.line];
}
function stopWords(name) { return String(name || '').replace(/(?!^)(?<!\bpenn)\s+(?:station|sta)\.?$/i, '').replace(/\s+/g, ' ').trim(); }
function tripClock(at) {
  var d = new Date(at), h = d.getHours(), m = d.getMinutes();
  return (h < 5 ? '凌晨' : h < 12 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上') + ' ' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m;
}
function tripSteps(way, place) {
  var out = [], legs = way.legs, left = 0;
  legs.forEach(function (l, i) {
    var next = legs[i + 1], ridden = legs.slice(0, i).some(function (x) { return x.kind; });
    if (!l.kind) {
      if (next && l.walk < 2 && legs.length > 2) return;             // the next platform, or a stop right here
      var n = Math.max(1, l.walk), spot = next ? stopWords(next.from) : '';
      var station = next && next.kind !== 'bus' ? [' 站', ' 站'] : [' 巴士站', ' bus 站'];
      out.push({ icon: 'figure.walk', lat: l.lat, lon: l.lon, time: n + ' min',
        say: next ? '行 ' + n + ' 分鐘,去 ' + spot + station[0] + (ridden ? '轉車' : '') : '行 ' + n + ' 分鐘,就到' + place[0],
        show: next ? '走 ' + n + ' 分鐘,到 ' + spot + station[1] + (ridden ? '轉車' : '') : '走 ' + n + ' 分鐘,就到' + place[1],
        en: 'Walk ' + n + ' min to ' + (next ? spot : 'the place') + '.' });
      return;
    }
    var w = lineWords(l), off = stopWords(l.at), to = stopWords(l.to), last = !next || (next && !next.kind && !legs[i + 2] && next.walk < 2);
    var slow = l.kind === 'subway' && l.line === '7' && !EXPRESS_7.test(off), same = ridden && legs[i - 1] && (legs[i - 1].kind || legs[i - 1].walk < 2);
    out.push({ icon: l.kind === 'bus' ? 'bus.fill' : 'tram.fill', line: l.kind === 'train' ? '' : String(l.line || '').toUpperCase().replace(/X$/, ''), color: l.color || '', time: l.leave ? tripClock(l.leave) : '',
      say: (same ? '轉' : '搭') + ' ' + w[0] + (to ? ',往 ' + to : '') + '。坐 ' + l.stops + ' 個站,喺 ' + off + ' 落車' + (slow ? '。唔好搭快車,快車唔停嗰度' : '') + (l.kind === 'train' ? '。火車要另外買飛' : ''),
      show: (same ? '換' : '坐') + ' ' + w[1] + (to ? ',往 ' + to : '') + '。坐 ' + l.stops + ' 站,在 ' + off + ' 下車' + (slow ? '。不要坐快車,快車不停那裡' : '') + (l.kind === 'train' ? '。火車要另外買票' : ''),
      en: (same ? 'Change to ' : 'Take ') + w[2] + (to ? ' toward ' + to : '') + ', ' + l.stops + ' stop' + (l.stops === 1 ? '' : 's') + ', get off at ' + off + '.' + (slow ? ' Not the express: it skips that stop.' : '') });
  });
  return out;
}
// ---------- on foot: Apple Maps gives the turns, he says them ----------
// q.walk: [{ text, m }], Apple's own words for each turn (English, or Chinese on a Chinese phone), and the meters until the next one.
function walkTurn(t) {
  var where = /\b(?:onto|on|toward|towards|to)\s+(?:the\s+)?(.+?)\.?$/i.exec(t) || /(?:进入|進入|沿|往|朝)\s*(.+?)。?$/.exec(t), street = where ? where[1].replace(/\s*(?:向|往|朝)?[东南西北東](?:方|边|邊)?\s*(?:走|行)?$|\s*(?:走|行)$/, '').trim() : '';
  if (/destination|arrive|目的地|到达|到達/i.test(t)) { var side = /right|右/i.test(t) ? 'r' : /left|左/i.test(t) ? 'l' : ''; return { end: true, side: side }; }
  if (/u-?turn|掉头|掉頭/i.test(t)) return { turn: ['掉頭', '掉头', 'Turn around'], icon: 'arrow.uturn.down', street: street };
  if (/(?:slight|bear|keep)\s+left|靠左|稍向左|向左前/i.test(t)) return { turn: ['靠左行', '靠左走', 'Keep left'], icon: 'arrow.up.left', street: street };
  if (/(?:slight|bear|keep)\s+right|靠右|稍向右|向右前/i.test(t)) return { turn: ['靠右行', '靠右走', 'Keep right'], icon: 'arrow.up.right', street: street };
  if (/left|左转|左轉/i.test(t)) return { turn: ['轉左', '左转', 'Turn left'], icon: 'arrow.turn.up.left', street: street };
  if (/right|右转|右轉/i.test(t)) return { turn: ['轉右', '右转', 'Turn right'], icon: 'arrow.turn.up.right', street: street };
  if (/cross|过马路|過馬路|穿过|穿過/i.test(t)) return { turn: ['過馬路', '过马路', 'Cross'], icon: 'figure.walk', street: street };
  return { turn: ['直行', '直走', 'Go straight'], icon: 'arrow.up', street: street };
}
function walkJSON(q) {
  var home = /^返屋企/.test(q.title || ''), name = home ? '屋企' : String(q.title || '').replace(/^去\s*/, '').replace(/\s*\([^)]*\)$/, '').trim();
  var gap = /^[A-Za-z0-9]/.test(name) ? ' ' : '', place = [home ? '屋企' : gap + name, home ? '家' : gap + toMandarin(name)];
  var turns = (q.walk || []).filter(function (w) { return String(w.text || '').trim(); }), steps = [];
  turns.forEach(function (w, i) {
    var t = walkTurn(String(w.text)), m = Math.max(0, Number(w.m) || 0), n = Math.ceil(m / 80), first = !steps.length;
    var walk = m < 40 ? ['行幾步', '走几步', 'a few steps'] : ['行 ' + n + ' 分鐘', '走 ' + n + ' 分钟', n + ' min'];
    if (t.end) {
      var side = t.side === 'r' ? [',喺你右手邊', ',在你右手边', ' on your right'] : t.side === 'l' ? [',喺你左手邊', ',在你左手边', ' on your left'] : ['', '', ''];
      steps.push({ icon: 'mappin.and.ellipse', time: '', say: '就到' + place[0] + side[0], show: '就到' + place[1] + side[1], en: side[2] ? 'It is' + side[2] + '.' : 'You are there.' });
      return;
    }
    if (m < 1 && i < turns.length - 1) return;
    var on = t.street ? [(first ? '沿住 ' : '入 ') + t.street + ',', (first ? '沿着 ' : '进入 ') + t.street + ',', (first ? ' along ' : ' onto ') + t.street] : ['', '', ''];
    var turn = first && t.turn[0] === '直行' ? ['', '', 'Walk'] : [t.turn[0] + ',', t.turn[1] + ',', t.turn[2]];
    steps.push({ icon: first ? 'figure.walk' : t.icon, time: n ? n + ' min' : '', say: turn[0] + on[0] + walk[0], show: turn[1] + on[1] + walk[1], en: turn[2] + on[2] + ', ' + walk[2] + '.' });
  });
  if (!steps.length || steps[steps.length - 1].icon !== 'mappin.and.ellipse') steps.push({ icon: 'mappin.and.ellipse', time: '', say: '就到' + place[0], show: '就到' + place[1], en: 'You are there.' });
  if (steps.length < 2) return JSON.stringify({});
  var min = Math.max(1, Math.round(q.min || 0)), far = min > 30;
  var say = '行路' + (home ? '返屋企' : '去' + place[0]) + ',大約 ' + min + ' 分鐘。' + (far ? '有啲遠,攰就搭車啦。' : '');
  var show = '走路' + (home ? '回家' : '去' + place[1]) + ',大约 ' + min + ' 分钟。' + (far ? '有点远,累了就坐车吧。' : '');
  var buttons = tripButtons(0, steps.length);
  if (far) buttons.push({ label: '🚌 搭車', text: '搭車' + (home ? '返屋企' : '去' + name), en: 'Go by bus or subway' });
  return JSON.stringify({ say: punctuate(q.mandarin ? show + '第一步:' + steps[0].show + '。' : say + '第一步:' + steps[0].say + '。'), show: punctuate(show), icon: 'figure.walk',
    en: 'About ' + min + ' min on foot. Tap the steps to hear them.', buttons: buttons,
    steps: steps.map(function (s) { return Object.assign({}, s, { say: punctuate(q.mandarin ? s.show : s.say), show: punctuate(s.show) }); }) });
}
function tripJSON(json) {
  if (JSON.parse(json).walk) return walkJSON(JSON.parse(json));
  var q = JSON.parse(json), ways = (q.ways || []).filter(function (w) { return w.legs && rides(w).length && rides(w).every(function (l) { return l.from && l.at && l.stops > 0; }); });
  if (!ways.length) return JSON.stringify({});
  ways.sort(function (a, b) { return tripCost(a, q.rail) - tripCost(b, q.rail); });
  var way = ways[(q.choice || 0) % ways.length], home = /^返屋企/.test(q.title || ''), name = home ? '屋企' : String(q.title || '').replace(/^去\s*/, '').replace(/\s*\([^)]*\)$/, '').trim();
  var gap = /^[A-Za-z0-9]/.test(name) ? ' ' : '', place = [home ? '屋企' : gap + name, home ? '家' : gap + toMandarin(name)];
  var steps = tripSteps(way, place), changes = rides(way).length - 1, odd = rides(way).filter(function (l) { return l.alert; })[0];
  var hour = Math.floor(way.min / 60), rest = way.min % 60, long = function (m) { return (hour ? hour + (m ? ' 小時' : ' 個鐘') : '') + (hour && rest ? ' ' : '') + (rest || !hour ? rest + ' 分鐘' : ''); };
  var say = (home ? '返屋企' : '去' + place[0]) + ',大約 ' + long(0) + ',' + (changes ? '要轉 ' + changes + ' 次車' : '唔使轉車') + '。' + (odd ? lineWords(odd)[0] + '今日有改動,留意站入面嘅廣播。' : '');
  var show = (home ? '回家' : '去' + place[1]) + ',大約 ' + long(1) + ',' + (changes ? '要換 ' + changes + ' 次車' : '不用換車') + '。' + (odd ? lineWords(odd)[1] + '今天有改動,留意站裡的廣播。' : '');
  var buttons = tripButtons(0, steps.length);
  if (ways.length > 1) buttons.push({ label: '🔄 另一條路', text: '#way', en: 'Another way' });
  return JSON.stringify({ say: punctuate(q.mandarin ? show + '第一步:' + steps[0].show + '。' : say + '第一步:' + steps[0].say + '。'), show: punctuate(show), icon: 'tram.fill',
    en: 'About ' + way.min + ' min, ' + (changes ? changes + ' change' + (changes > 1 ? 's' : '') : 'no changes') + '. Tap the steps to hear them.' + (odd ? ' Service change on ' + lineWords(odd)[2] + '.' : ''),
    buttons: buttons,
    steps: steps.map(function (s) { return Object.assign({}, s, { say: punctuate(q.mandarin ? s.show : s.say), show: punctuate(s.show) }); }) });
}
function tripButtons(i, count) {
  return [i === count - 1 ? { label: '✓ 到咗', text: '搞掂', en: 'I am there' } : { label: '下一步 ▶', text: '下一步', en: 'Next step' }, { label: '🔁 再講', text: '再講', en: 'Say it again' }, { label: '🗺️ 打開地圖', text: '#map', en: 'Open the map' }];
}
// ctx.trip: { steps, shows }, the trip she is on.
function tripStep(trip, i) {
  var n = '第' + zh(i + 1) + '步:', r = reply(n + trip.steps[i] + '。', 'Step ' + (i + 1) + ' of ' + trip.steps.length + '.', { pending: { kind: 'steps', id: 'trip', i: i }, buttons: tripButtons(i, trip.steps.length) });
  r.written = n + trip.shows[i] + '。';
  return r;
}
function arrived() { var r = tripDone(); r.written = '到了,真棒!'; return r; }
function tripDone() { var r = reply('到喇,叻呀!', 'She is there.', { done: true }); r.written = '到了,真棒!'; return r; }
function tripAnswer(p, s, bare, ctx) {
  var trip = ctx.trip, n = trip && trip.steps.length;
  if (!trip) return null;
  if (/(?:邊|哪)(?:個|一個)?(?:站|度|裏|裡).{0,3}(?:落|下|轉|換)車|(?:幾時|幾多個站|第幾個站).{0,3}(?:落|下)車|(?:去|往|搭|坐)邊(?:個方向|邊|架|部|班)/.test(s)) return tripStep(trip, p.i);
  if (/^(?:我)?(?:已經)?(?:上|落|下|到|轉)(?:咗|了)(?:車|站|喇|啦|了)*$/.test(bare)) return p.i + 1 < n ? tripStep(trip, p.i + 1) : arrived();
  if (bare.length > 9 || /^(?:weather|setAlarm|editAlarm|cancelAlarm|listAlarms|time|nearby|buses|go|addTask|listTasks|webSearch|openApp|watch|help)$/.test(intent(s) || '')) return null;
  if (/搞掂|完|得喇/.test(s)) return arrived();
  if (/再講|再嚟|聽唔到|重複|咩話|多次/.test(s)) return tripStep(trip, p.i);
  if (/上一步|之前/.test(s)) return tripStep(trip, Math.max(0, p.i - 1));
  if (/下一步|跟住|然後|繼續|好|得|之後/.test(s)) return p.i + 1 < n ? tripStep(trip, p.i + 1) : arrived();
  return null;
}
