// Weather, and the time in other cities
// ---------- weather ----------
// Places she is likely to ask about: [names she uses, English, latitude, longitude]. Anywhere else, the iPhone looks it up.
var CITIES = [
  ['廣州|guangzhou|canton', 'Guangzhou, China', 23.13, 113.26], ['香港|hong ?kong', 'Hong Kong', 22.32, 114.17], ['深圳|shenzhen', 'Shenzhen, China', 22.54, 114.06],
  ['澳門|macau', 'Macau', 22.2, 113.55], ['珠海|zhuhai', 'Zhuhai, China', 22.27, 113.58], ['中山|zhongshan', 'Zhongshan, China', 22.52, 113.39], ['佛山|foshan', 'Foshan, China', 23.02, 113.12],
  ['東莞|dongguan', 'Dongguan, China', 23.02, 113.75], ['江門|jiangmen', 'Jiangmen, China', 22.58, 113.08], ['台山|臺山|taishan|toisan', 'Taishan, China', 22.25, 112.79], ['開平|kaiping', 'Kaiping, China', 22.38, 112.7],
  ['恩平|enping', 'Enping, China', 22.18, 112.31], ['新會|xinhui', 'Xinhui, China', 22.46, 113.03], ['順德|shunde', 'Shunde, China', 22.81, 113.29], ['福州|fuzhou', 'Fuzhou, China', 26.07, 119.3],
  ['北京|beijing', 'Beijing, China', 39.9, 116.41], ['上海|shanghai', 'Shanghai, China', 31.23, 121.47], ['台北|臺北|taipei', 'Taipei, Taiwan', 25.03, 121.57],
  ['法拉盛|flushing', 'Flushing, NY', 40.77, -73.82], ['布魯克林|布碌崙|brooklyn', 'Brooklyn, NY', 40.65, -73.95], ['紐約|new york', 'New York, NY', 40.71, -74.01],
  ['三藩市|舊金山|san fran(?:cisco)?', 'San Francisco, CA', 37.77, -122.42], ['洛杉磯|羅省|los angeles', 'Los Angeles, CA', 34.05, -118.24], ['波士頓|boston', 'Boston, MA', 42.36, -71.06],
  ['費城|philadelphia', 'Philadelphia, PA', 39.95, -75.17], ['華盛頓|washington', 'Washington, DC', 38.91, -77.04], ['芝加哥|chicago', 'Chicago, IL', 41.88, -87.63], ['西雅圖|seattle', 'Seattle, WA', 47.61, -122.33],
  ['拉斯維加斯|las vegas|vegas', 'Las Vegas, NV', 36.17, -115.14], ['邁阿密|miami', 'Miami, FL', 25.76, -80.19], ['夏威夷|檀香山|hawaii|honolulu', 'Honolulu, HI', 21.31, -157.86],
  ['多倫多|toronto', 'Toronto, Canada', 43.65, -79.38], ['溫哥華|vancouver', 'Vancouver, Canada', 49.28, -123.12], ['倫敦|london', 'London, UK', 51.51, -0.13],
  ['新加坡|singapore', 'Singapore', 1.35, 103.82], ['東京|tokyo', 'Tokyo, Japan', 35.68, 139.69]
];
var WEATHER = /天氣|氣溫|落[唔緊]?(?:落)?雨|下雨|下不下雨|有冇雨|落雪|下雪|幾多度|多少度|幾度(?!假)|凍唔凍|冷不冷|(?:著|着|穿)(?:外套|褸|大褸|厚|多件|多啲|幾多)|熱唔熱|熱不熱|(?:帶|擔)(?:遮|把遮|雨傘|傘)|\b(?:weather|temperature|forecast|raining|rain|snow|umbrella)\b/i;

// Her steps, from the Health app (the iPhone reads them; nothing is sent anywhere).
var STEPS = /步數|步数|幾多步|多少步|行咗.{0,6}步|走咗.{0,6}步|走了.{0,6}步|\bsteps?\b.{0,20}(?:today|yesterday|week|walk|how many)|how many steps|my steps/i;
function steps(s) {
  var day = /尋日|琴日|昨天|昨日|yesterday/i.test(s) ? 1 : /星期|禮拜|週|周|week/i.test(s) ? -1 : 0;
  return reply('等等,我睇下你嘅步數。', 'Checking her steps.', { action: { type: 'steps', day: day } });
}

function weather(s, ctx) {
  var city = null, i, m;
  for (i = 0; i < CITIES.length && !city; i++) if ((m = s.match(new RegExp(CITIES[i][0], 'i')))) city = { zh: CITIES[i][0].split('|')[0], en: CITIES[i][1], lat: CITIES[i][2], lon: CITIES[i][3] };
  var day = /\btomorrow\b/i.test(s) ? { offset: 1 } : findDay(s), d = day.weekdays ? null : resolveDay(day, ctx.now), n = 0;
  if (d) { var t0 = new Date(ctx.now); t0.setHours(0, 0, 0, 0); n = Math.round((d - t0) / 864e5); }
  if (n < 0 || n > 7) return reply('我淨係睇到未來七日嘅天氣。', 'Only the next 7 days are available.');
  var other = '';
  if (!city) {
    other = s.replace(WEATHER, ' ').replace(new RegExp(WEATHER.source, 'gi'), ' ')
      .replace(/\b(?:what'?s|what|how'?s|how|is|it|the|will|going|to|in|at|for|like|of|today|tomorrow|now|please|check|look|up|tell|me|do|i|need|an?|there|be)\b/gi, ' ')
      .replace(/下?個?(?:星期|禮拜)[一二三四五六日天]|大後日|後日|聽日|今日|聽朝|今朝|今晚|聽晚|朝早|下晝|夜晚|晚上|中午|而家|依家|未來|呢幾日|這幾天/g, ' ')
      .replace(/可唔可以|可不可以|能唔能夠|能不能|可以|得唔得|幫我|幫手|唔該|麻煩|請問|我想知道?|我想|想知道?|話我知|話俾我聽|告訴我|知唔知道?|上網|(?:查|搵|搜尋|搜索|搜|睇|看)(?:一下|下|睇|看)?|預報|情況|會唔會|會不會|使唔使|要唔要|要不要|用不用|需唔需要|好唔好|好不好|出街|出門|好好|幾好|很好|真好|不錯|唔錯|唔好|點樣|點呀|如何|係咩|有冇|嗰邊|嗰度|那邊|那裡|呢度|這裡|外面|出面/g, ' ')
      .replace(/^[\s點嘅喺在會係我你]+|[\s點嘅呀啊呢嗎啦喇會係咩]+$/g, '').replace(/\s+/g, ' ').trim();
    if (/^[一-鿿]$/.test(other)) other = '';
  }
  return reply('等等,我睇下天氣。', 'Checking the weather' + (city ? ' in ' + city.en : other ? ' in ' + other : '') + '.', {
    action: { type: 'weather', place: city ? city.zh : other, placeEn: city ? city.en : '', lat: city ? city.lat : null, lon: city ? city.lon : null, day: n, asked: /遮|傘|umbrella/i.test(s) }
  });
}

// The iPhone fetches the numbers; this turns them into his words. w: { place, day, temp, hi, lo, code, rain, unit }
function sky(c) {
  if (c <= 1) return ['好天', '晴天', 'Sunny', 'sun.max.fill'];
  if (c === 2) return ['多雲', '多雲', 'Partly cloudy', 'cloud.sun.fill'];
  if (c === 3) return ['陰天', '陰天', 'Cloudy', 'cloud.fill'];
  if (c === 45 || c === 48) return ['有霧', '有霧', 'Fog', 'cloud.fog.fill'];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['落雪', '下雪', 'Snow', 'cloud.snow.fill'];
  if (c >= 95) return ['行雷落雨', '打雷下雨', 'Thunderstorms', 'cloud.bolt.rain.fill'];
  if (c >= 51 && c <= 57) return ['落毛毛雨', '毛毛雨', 'Drizzle', 'cloud.drizzle.fill'];
  return ['落雨', '下雨', 'Rain', 'cloud.rain.fill'];
}
// "下晝三點" out loud, "下午 3点" in a row of the list.
function hourName(h) { return sayTime(h, 0).replace(/正$/, ''); }
function hourLabel(h) { return (h < 5 ? '凌晨' : h < 12 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上') + ' ' + (h % 12 || 12) + '點'; }
function isWet(c, rain) { var s = sky(c)[2]; return s === 'Rain' || s === 'Thunderstorms' || (rain >= 50 && s !== 'Snow' && s !== 'Drizzle'); }
function weatherJSON(json) {
  var w = JSON.parse(json), k = sky(w.code), f = w.unit !== 'C', hi = Math.round(w.hi), lo = Math.round(w.lo), now = Math.round(w.temp);
  var wet = isWet(w.code, w.rain) || k[2] === 'Rain' || k[2] === 'Thunderstorms', cold = hi < (f ? 45 : 7), hot = hi > (f ? 90 : 32), snow = k[2] === 'Snow';
  // With the hours at hand, say when the rain starts instead of just "some time today".
  var hours = w.hours || [], later = null;
  if (hours.length) {
    var first = hours.filter(function (x) { return isWet(x.code, x.rain); })[0];
    wet = !!first || (w.day === 0 && isWet(w.code, 0));
    if (first && first !== hours[0] && !(w.day === 0 && isWet(w.code, 0))) later = first.h;
  }
  var day = w.day === 0 ? ['而家', '現在', 'now'] : w.day === 1 ? ['聽日', '明天', 'tomorrow'] : [w.day === 2 ? '後日' : zh(w.day) + '日之後', w.day === 2 ? '後天' : zh(w.day) + '天後', 'in ' + w.day + ' days'];
  // Only what she should bring. No umbrella for drizzle, and not a word about it on a dry day, unless the umbrella is what she asked about.
  var light = k[2] === 'Drizzle' || hours.some(function (x) { return sky(x.code)[2] === 'Drizzle'; });
  var umbrella = wet && later != null ? [hourName(later) + '左右會落雨,記得帶遮。', toMandarin(hourName(later)) + '左右會下雨,記得帶傘。', 'Rain around ' + enTime(later, 0).replace(':00', '') + '. Bring an umbrella.'] : wet ? ['記得帶遮。', '記得帶傘。', 'Bring an umbrella.'] : !w.asked ? ['', '', ''] : light ? ['毛毛雨啫,帶把細遮就夠。', '只是毛毛雨,帶把小傘就夠。', 'Only drizzle, a small umbrella is enough.'] : ['唔使帶遮。', '不用帶傘。', 'No umbrella needed.'];
  var feel = cold ? ['好凍,著多件衫。', '很冷,多穿件衣服。', 'Cold, dress warmly. '] : hot ? ['好熱,飲多啲水。', '很熱,多喝水。', 'Hot, drink water. '] : ['', '', ''];
  var tip = snow ? ['路滑,小心行。', '路滑,走路小心。', 'Slippery, walk carefully.'] : umbrella.map(function (u, i) { return feel[i] + u; });
  var make = function (i, deg) {
    return punctuate(w.place + day[i] + (w.day === 0 ? ' ' + now + deg : '') + ',' + k[i] + '。最高 ' + hi + deg + ',最低 ' + lo + deg + '。' + tip[i]).replace(/^ /, '');
  };
  // His picture, and what falls from the sky behind him.
  var night = w.day === 0 && hours.length && (hours[0].h >= 18 || hours[0].h < 6);          // now, after dark: the moon, not the sun
  var bright = k[2] === 'Sunny' && !night;
  // The sweater and the fan go by the temperature on the card: freezing (32 °F) or below, and above 88 °F. Rain wins over both.
  var shown = w.day === 0 ? now : hi, freezing = shown <= (f ? 32 : 0), sweltering = shown > (f ? 88 : 31);
  var pose = wet && !snow ? 'GoatRain' : freezing ? 'GoatCold' : sweltering ? 'GoatHot' : snow ? 'GoatSnow' : bright ? 'GoatSunny' : '';
  var falling = snow ? 'snow' : k[2] === 'Rain' || k[2] === 'Drizzle' || k[2] === 'Thunderstorms' ? 'rain' : '';
  var unit = f ? '°F' : '°C', other = w.place ? w.place : '';
  return JSON.stringify({
    // Spoken: the whole weather. On screen: only what to do about it, since the card right under shows the numbers.
    say: make(w.mandarin ? 1 : 0, ' 度'), show: punctuate(tip[1] || (w.place + day[1] + k[1] + '。')), icon: night && k[3] === 'sun.max.fill' ? 'moon.stars.fill' : night && k[3] === 'cloud.sun.fill' ? 'cloud.moon.fill' : k[3], pose: pose, falling: falling,
    hours: hours.map(function (x, i) {
      var now0 = w.day === 0 && i === 0, s = sky(now0 ? w.code : x.code), damp = isWet(now0 ? w.code : x.code, x.rain);
      if (damp && s[2] !== 'Rain' && s[2] !== 'Thunderstorms') s = ['', '可能下雨', 'Maybe rain', 'cloud.rain.fill'];
      return { time: now0 ? '現在' : hourLabel(x.h), timeEn: now0 ? 'Now' : enTime(x.h, 0).replace(':00', ''), word: s[1], wordEn: s[2], temp: Math.round(now0 ? w.temp : x.temp) + unit, icon: (x.h >= 19 || x.h < 6) && s[3] === 'sun.max.fill' ? 'moon.stars.fill' : s[3], wet: damp };
    }),
    en: tip[2] ? tip[2].trim() : day[2].replace(/^./, function (c) { return c.toUpperCase(); }) + ': ' + k[2].toLowerCase() + '.',
    buttons: []          // today / tomorrow is a small link above the hours, not a big button
  });
}

// ---------- what time is it somewhere else? ----------
var ZONES = [
  ['三藩市|舊金山|san fran(?:cisco)?', 'San Francisco', 'America/Los_Angeles'], ['洛杉磯|羅省|los angeles', 'Los Angeles', 'America/Los_Angeles'], ['西雅圖|seattle', 'Seattle', 'America/Los_Angeles'], ['拉斯維加斯|las vegas|vegas', 'Las Vegas', 'America/Los_Angeles'],
  ['加州|加利福尼亞|california|西岸|west coast', 'California', 'America/Los_Angeles'], ['芝加哥|chicago', 'Chicago', 'America/Chicago'], ['德州|得州|texas|休斯頓|houston|達拉斯|dallas', 'Texas', 'America/Chicago'], ['丹佛|denver|colorado', 'Denver', 'America/Denver'],
  ['夏威夷|檀香山|hawaii|honolulu', 'Hawaii', 'Pacific/Honolulu'], ['紐約|new york|法拉盛|flushing|布魯克林|brooklyn|東岸|east coast', 'New York', 'America/New_York'], ['波士頓|boston', 'Boston', 'America/New_York'], ['費城|philadelphia', 'Philadelphia', 'America/New_York'], ['華盛頓|washington', 'Washington', 'America/New_York'], ['邁阿密|佛羅里達|miami|florida', 'Florida', 'America/New_York'],
  ['多倫多|toronto', 'Toronto', 'America/Toronto'], ['溫哥華|vancouver', 'Vancouver', 'America/Vancouver'],
  ['廣州|guangzhou|canton', 'Guangzhou', 'Asia/Shanghai'], ['深圳|shenzhen', 'Shenzhen', 'Asia/Shanghai'], ['台山|臺山|taishan|toisan', 'Taishan', 'Asia/Shanghai'], ['福州|fuzhou', 'Fuzhou', 'Asia/Shanghai'], ['北京|beijing', 'Beijing', 'Asia/Shanghai'], ['上海|shanghai', 'Shanghai', 'Asia/Shanghai'],
  ['珠海|中山|佛山|東莞|江門|開平|恩平|新會|順德', '', 'Asia/Shanghai'], ['中國|大陸|china', 'China', 'Asia/Shanghai'], ['香港|hong ?kong', 'Hong Kong', 'Asia/Hong_Kong'], ['澳門|macau', 'Macau', 'Asia/Macau'], ['台北|臺北|台灣|臺灣|taipei|taiwan', 'Taiwan', 'Asia/Taipei'],
  ['新加坡|singapore', 'Singapore', 'Asia/Singapore'], ['馬來西亞|吉隆坡|malaysia', 'Malaysia', 'Asia/Kuala_Lumpur'], ['泰國|曼谷|thailand|bangkok', 'Thailand', 'Asia/Bangkok'], ['越南|vietnam', 'Vietnam', 'Asia/Ho_Chi_Minh'], ['菲律賓|philippines|manila', 'Philippines', 'Asia/Manila'],
  ['日本|東京|大阪|japan|tokyo|osaka', 'Japan', 'Asia/Tokyo'], ['韓國|首爾|korea|seoul', 'Korea', 'Asia/Seoul'], ['英國|倫敦|london|england', 'London', 'Europe/London'], ['法國|巴黎|france|paris', 'Paris', 'Europe/Paris'], ['德國|germany|berlin', 'Germany', 'Europe/Berlin'], ['意大利|義大利|羅馬|italy|rome', 'Italy', 'Europe/Rome'],
  ['悉尼|雪梨|sydney', 'Sydney', 'Australia/Sydney'], ['墨爾本|melbourne', 'Melbourne', 'Australia/Melbourne']
];
function otherTime(text, ctx) {
  var raw = String(text || '').replace(/[，。？！,.?!]/g, ' ').replace(/\s+/g, ' ').trim();
  var strict = /時間$|(?:係咪|是不是|係唔係).{0,4}(?:夜|日頭|白天|朝早|早上|瞓)|幾點|咩時間|什麼時間|幾多點|what(?:'?s| is)? (?:the )?time|time (?:is it|in|now)|時差/i.test(raw);
  if (!strict && !/\btime\b|(?:夜晚|夜|天光|天黑|日頭)(?:咗)?(?:未|了沒|了嗎)|瞓(?:咗|了)?(?:未|沒)/i.test(raw)) return null;      // "香港 time 而家", "Vancouver 夜晚未": only for a place in the table
  if (/提我|提醒|叫我|鬧鐘|開門|閂門|關門|開檔|收工|食藥|吃藥|巴士|\bbus\b|\btrain\b|地鐵|飛機|航班|天氣|落雨|日出|日落|幾點(?:鐘)?(?:到|開|嚟|來|走|去|飛)|\b(?:open|close|arrive|leave|start|remind|alarm)/i.test(raw)) return null;
  var i, m;
  for (i = 0; i < ZONES.length; i++) if ((m = raw.match(new RegExp(ZONES[i][0], 'i')))) {
    // say it the way she did; an English name stays English
    return zoneReply(/[A-Za-z]/.test(m[0]) ? ZONES[i][1] : m[0], ZONES[i][1] || m[0], ZONES[i][2], ctx);
  }
  // A place that isn't in the table: only when it's plainly about the time there now.
  if (!strict) return null;
  if (!/time (?:is it )?(?:right now |now )?in /i.test(raw) && !/(?:而家|依家|現在|當地|嗰邊|嗰度|那邊|那裡).*(?:幾點|時間)/.test(raw)) return null;
  if (/藥|[食吃]|車|班|開到|門/.test(raw)) return null;
  var place = raw.replace(/what(?:'?s| is)? (?:the )?time(?: is it)?|time (?:is it|in|now)|\b(?:right now|now|currently|in|at|the|is|it|local|please|there|here|today)\b/ig, ' ')
    .replace(/而家|依家|現在|目前|今日|今天|當地|嗰邊|嗰度|那邊|那裡|呢度|這裡|時間|時差|幾點鐘?|幾多點|咩時間|什麼時間|請問|唔該|話我知|告訴我|想知道?|我|你|知唔知道?|係|是|喺|在|嘅|的|呀|啊|呢|了|有|同|幾多|多少|咩|鐘/g, ' ').replace(/\s+/g, ' ').trim();
  if (place.length < 2) return null;                         // just "what time is it": here
  return reply('等等,我睇下嗰度幾點。', 'Looking up the time in ' + place + '.', { action: { type: 'time', place: place } });
}
function zoneReply(place, en, zone, ctx) {
  var there = new Date(new Date(ctx.now).toLocaleString('en-US', { timeZone: zone })), here = new Date(ctx.now);
  if (isNaN(there)) return null;
  var h = there.getHours(), m = there.getMinutes(), diff = Math.round((there - here) / 9e5) / 4, days = Math.round((new Date(there.getFullYear(), there.getMonth(), there.getDate()) - new Date(here.getFullYear(), here.getMonth(), here.getDate())) / 864e5);
  var n = Math.abs(diff), whole = Math.floor(n), amount = function (half, one) { return (whole ? (whole === 2 ? '兩' : zh(whole)) : '') + (n % 1 === 0.5 ? (whole ? '個半' : '半個') : n % 1 ? '個幾' : '個') + one; };
  var day = [['尋日', '昨天'], ['今日', '今天'], ['聽日', '明天']][days + 1] || ['', ''], gap = !diff ? ['同呢度一樣。', '和這裡一樣。'] : [(diff > 0 ? '快過呢度' : '慢過呢度') + amount(0, '鐘') + '。', '比這裡' + (diff > 0 ? '快' : '慢') + amount(0, '小時') + '。'];
  var late = h >= 22 || h < 7, part = h < 5 ? '凌晨' : h < 12 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上';
  var r = reply(place + '而家係' + (days ? day[0] : '') + sayTime(h, m) + '。' + gap[0] + (late && diff ? '嗰邊而家好夜,可能瞓咗。' : ''),
    'It is ' + enTime(h, m) + (days ? (days > 0 ? ' tomorrow' : ' yesterday') : '') + ' in ' + en + '. ' + (diff ? tidyNumber(n) + ' hour' + (n === 1 ? '' : 's') + (diff > 0 ? ' ahead of' : ' behind') + ' here.' : 'Same as here.') + (late && diff ? ' They may be asleep.' : ''));
  r.written = punctuate(place + '現在是' + (days ? day[1] : '') + part + ' TIME。' + gap[1] + (late && diff ? '那裡很晚了,可能睡了。' : '')).replace('TIME', (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m);
  return r;
}
// The iPhone looked up a place that isn't in the table. q: { place, placeEn, zone, now, mandarin }
function timeJSON(json) {
  var q = JSON.parse(json), r = zoneReply(q.place, q.placeEn || q.place, q.zone, q);
  return JSON.stringify({ say: q.mandarin ? r.written : r.say, show: r.written, en: r.en, icon: 'clock', buttons: [] });
}

// ---------- cities she keeps an eye on ----------
function cityList(text, s, ctx) {
  var raw = String(text || '').replace(/[，。？！,.?!]/g, ' '), add = /(?:加|新增|放|\badd\b)/i.test(raw), drop = /刪|移除|唔要|取消|\b(?:remove|delete)\b/i.test(raw);
  if (!(add || drop) || !/天氣|weather/i.test(raw) || /清單|提我|提醒/.test(raw)) return null;
  var place = raw.replace(/\b(?:please|can you|add|remove|delete|from|into|to|my|the|in|weather|app|list|city)\b/ig, ' ').replace(/幫我|唔該|請|我想|我要|城市|新增|移除|刪(?:除|咗|掉)?|唔要|取消|天氣|加(?:多|埋|入|返|咗|到|進)?|放(?:入|喺|落|到|進)?|(?:去|落|入|到|進)(?=\s|$)|把|將|個|嗰度|度|裡面|入面|嘅|的|呀|啦|喇/g, ' ').replace(/\s+/g, ' ').trim();
  if (!place) return reply('你想' + (add && !drop ? '加' : '刪') + '邊個城市?', 'Which city?', { pending: { kind: 'city', add: !drop } });
  var c = CITIES.filter(function (x) { return new RegExp(x[0], 'i').test(place); })[0];
  return reply(drop ? '好,刪咗' + place + '。' : '等等,我加' + place + '。', (drop ? 'Removed ' : 'Adding ') + (c ? c[1] : place) + '.', { action: { type: 'city', add: !drop, place: c ? c[0].split('|')[0] : place, placeEn: c ? c[1] : '', lat: c ? c[2] : null, lon: c ? c[3] : null } });
}
