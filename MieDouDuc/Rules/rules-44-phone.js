// Plain phone things: flashlight, magnifier, QR codes, Wi-Fi, photos, and a text or her location to family.
// The iPhone does each one; these rules only say which, in her words.

var TORCH_ON = /(?:開|着|著|打開|點|turn on)\s*(?:個|部|下)?\s*(?:手?電筒|電燈筒|閃光燈|flashlight|torch)|^(?:手?電筒|flashlight|torch)$|好黑.{0,4}(?:睇唔到|睇唔見)|(?:要|想)(?:啲)?光/i;
var TORCH_OFF = /(?:熄|閂|關|收|turn off)\s*(?:咗|埋|返)?\s*(?:個|部)?\s*(?:手?電筒|電燈筒|閃光燈|燈|flashlight|torch)/i;
var MAGNIFY = /放大鏡|magnif|幫我放大(?:睇|看)?|放大(?:啲|個)?(?:嚟)?(?:睇|看)/i;      // "啲字太細" makes the app's own words bigger instead
var QR = /\bqr\b|二[維维][碼码]|[掃扫](?:描)?(?:個|个|下|一下)?[碼码]|scan (?:the |a |this )?(?:code|menu)|掃\s*code/i;
var WIFI = /wi-?fi|無線網|無線上網/i;
var PHOTOS = /^(?:俾我|畀我|我想|想|幫我)?(?:睇|看|開)(?:下|吓|返)?(?:我|我嘅|我的)?(?:.{0,6}(?:啲|嘅|的))?(?:相|相片|照片|photos?|pictures?)(?:呀|啦|吖)?$|(?:show|see) (?:me )?(?:my |the )?(?:photos|pictures)/i;
var SEND_WORDS = /^(?:幫我|唔該|請)?(?:同|話俾|話畀|講俾|講畀|話給|告訴|send (?:a )?(?:message|text) to|text|message|發(?:個)?(?:短訊|訊息|message)?(?:俾|畀|給)|傳(?:個)?(?:短訊|訊息|message)?(?:俾|畀|給))\s*/i;
var WHERE_AM_I = /(?:知|看|睇)?(?:我)?(?:而家|現在|依家)?(?:喺|在)(?:邊|邊度|哪裡|哪里|這裡|呢度)|我嘅?(?:位置|地址)|my location|where i am/i;

// "加新聯絡人", "新增电话簿", "add a new contact": the iPhone's own New Contact screen, filled in with any name or number she said. She presses Done.
var NEW_CONTACT = /(?:(?:加|新增|增加|添加|新建|建立|整|開|开|存|儲|储|記|记|add|create|save|make|start)(?:返|咗|多|個|个|一個|一个|一下|新|嘅|的|a|an|the|my|new|\s)*(?:聯絡人|联络人|聯繫人|联系人|電話簿|电话簿|通訊錄|通讯录|contacts?\b)|(?:新|new)(?:嘅|的|\s)*(?:聯絡人|联络人|聯繫人|联系人|contact)|(?:存|儲|储|記|记|save)(?:低|下|咗|返)?(?:個|个|一個|一个|this|a|the|\s)*(?:電話號碼|电话号码|號碼|号码|電話|电话|phone number|number))/i;
function contactName(x) {
  var m = x.match(/(?:叫|名叫|名係|名是|名字係|名字是|named|called|name is)\s*([A-Za-z][A-Za-z .'-]{0,24}|[^\d,，。\s]{1,12})/i);
  return m ? m[1].replace(/\s+(?:and|number|phone).*$/i, '').trim() : '';
}
function contactNumber(x) {
  var digits = x.replace(/[零〇一二三四五六七八九]/g, function (c) { return c === '〇' ? 0 : '零一二三四五六七八九'.indexOf(c); }), m = digits.match(/\+?\d[\d\s()-]{5,18}\d/);
  return m ? m[0].replace(/[^\d+]/g, '') : '';
}

function phoneTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+$/g, '');
  if (!x || x.length > 50 || /提我|提醒|記低|記住|寫低|remind|note/i.test(x)) return null;
  if (NEW_CONTACT.test(x) && !/(?:呢個|這個|这个|佢|他|她)(?:電話|电话|號碼|号码)(?:係|是)?$/.test(x)) {
    var who = contactName(x), num = contactNumber(x);
    return said(reply('好,開新聯絡人。填好名同電話號碼,撳右上角「完成」就儲起。', 'Opening a new contact' + (who ? ' for ' + who : '') + '. She fills it in and presses Done.', { action: { type: 'newContact', name: who, phone: num } }), '好,打開新聯絡人。填好名字和電話號碼,按右上角「完成」就存好了。');
  }
  if (TORCH_OFF.test(x)) return said(reply('熄咗喇。', 'Flashlight off.', { action: { type: 'torch', on: false } }), '關了。');
  if (TORCH_ON.test(x)) return said(reply('好,開咗電筒。用完撳「熄電筒」。', 'Flashlight on.', { action: { type: 'torch', on: true }, buttons: [{ label: '🔦 熄電筒', text: '熄電筒', en: 'Turn it off' }] }), '好,開了手電筒。用完按「關手電筒」。');
  if (MAGNIFY.test(x) && !/相|photo|地圖|map/i.test(x)) return said(reply('好,放大鏡。對住啲字,撳「大一點」就放大。', 'The magnifier: point the camera at the words.', { action: { type: 'magnifier' } }), '好,放大鏡。對著字,按「大一點」就放大。');
  if (QR.test(x)) return said(reply('好,對住個 QR code。', 'Point the camera at the QR code.', { action: { type: 'qr' } }), '好,對著 QR code。');
  if (/^(?:開|打開)\s*wi-?fi\s*設定$/i.test(x)) return said(reply('好,開設定。', 'Opening Settings.', { action: { type: 'wifi' } }), '好,打開設定。');
  // Joining a new Wi-Fi: Goo Goo's steps, one at a time, with Settings a press away.
  if (WIFI.test(x) && !/幾點|天氣|新聞|youtube|reset|重設|重啟|restart|router|路由|壞|唔work/i.test(x)) { var first = step(WIFI_STEPS, 0); first.asked = true; return first; }
  if (PHOTOS.test(x) && !/影相|拍照|翻譯|譯|食物|餐牌|menu/.test(x)) return said(reply('好,呢啲係你最近嘅相。用手指向左掃,就睇下一張。', 'Her latest photos, big. Swipe for the next.', { action: { type: 'photos' } }), '好,這些是你最近的照片。手指向左滑,就看下一張。');
  // From the list, or without a name: who to.
  var location = /^(?:發|傳|send)(?:我嘅?|我的)?(?:位置|地址|location)|^(?:話俾|話畀|告訴)(?:屋企人|家人|family)(?:知)?(?:我)?(?:而家)?(?:喺|在)(?:邊|邊度|哪裡)/i.test(x);
  if (location || /^(?:發|傳|send)(?:個)?(?:短訊|訊息|message|text)(?:俾屋企人|俾家人)?$/i.test(x)) {
    var book0 = (ctx.phones || []).map(function (c) { return { names: c.names, address: c.phone, phone: c.phone, note: c.note || '' }; });
    var family = book0.filter(function (c) { return c.names.some(function (n) { return cardGroup(n) >= 0; }); }).slice(0, 3);
    if (!book0.length) return null;
    return said(reply(location ? '發你喺邊度俾邊個呢?' : '發短訊俾邊個呢?', location ? 'Send her location to whom?' : 'A text to whom?', {
      pending: { kind: 'who', people: family, then: 'text', body: '', location: location, loose: true }, buttons: cards(family) }), location ? '把你在哪裡發給誰呢?' : '發短訊給誰呢?');
  }
  return sendTalk(x, ctx);
}
var WIFI_STEPS = { id: 'wifi', title: '連新 Wi-Fi', keywords: ['連wifi', '新wifi', 'wifi點連', '點樣上wifi'], steps: [
  '去主畫面,撳灰色齒輪「Settings」',
  '撳最上面嘅「Wi-Fi」',
  '喺「Networks」下面揀 Wi-Fi 個名。個名通常寫喺張卡、牆上或者部機底',
  '打密碼,大楷細楷要一樣。打完撳右上角「Join」',
  '睇完喇。撳下面「Open Settings」開始。連好之後,個名旁邊有個藍色剔,撳左上角「‹ 咩都得」返嚟呢度' ] };
function said(r, written) { r.written = punctuate(written); return r; }

// "同阿女講我到咗", "話俾阿女知我喺邊": a text to someone in Contacts. She still presses send herself.
function sendTalk(x, ctx) {
  var lead = x.match(SEND_WORDS);
  if (!lead || /英文|english|翻譯|譯|電話|視像|視頻|facetime|video|\bcall\b/i.test(x)) return null;      // "同阿媽傾電話" is a call
  var rest = x.slice(lead[0].length).trim();
  if (/^(?:佢|他|她|對方|人哋|個人|個司機|司機|waiter|姑娘)/.test(rest)) return null;     // talking to the person in front of her: that's translating
  var book = (ctx.phones || []).map(function (c) { return { names: c.names, address: c.phone, phone: c.phone, note: c.note || '' }; });
  if (!book.length) return null;
  // The longest start of what she said that is someone in Contacts.
  var who = null, body = '', split = rest.match(/^(.{1,12}?)\s*(?:知|講|話|說|聽)\s*[,，:：]?\s*(.*)$/);
  if (split && personOf(split[1], { people: book }).all.length) { who = personOf(split[1], { people: book }); body = split[2].trim(); }
  for (var i = Math.min(rest.length, 12); i >= 1 && !who; i--) {
    var name = rest.slice(0, i).replace(/(?:知|講|話|聽|說)$/, '').trim();
    if (!name) continue;
    var hit = personOf(name, { people: book });
    if (hit.all.length) { who = hit; body = rest.slice(i).replace(/^\s*(?:知|講|話|聽|說)?\s*[,，:：]?\s*/, '').trim(); }
  }
  if (!who) return null;
  var where = WHERE_AM_I.test(body) && body.length < 16;
  if (who.all.length > 1) return reply('有幾個' + who.name + '。發俾邊個呢?', 'More than one: ' + who.name + '. Which one?', {
    pending: { kind: 'who', people: who.all.slice(0, 3), then: 'text', body: where ? '' : body, location: where, loose: true }, buttons: cards(who.all.slice(0, 3)) });
  return textTo(who.all[0], where ? '' : body, where);
}
function textTo(c, body, location) {
  var n = String(c.phone || c.address).replace(/[^\d+]/g, ''), name = spokenName(c.names[0]);
  if (!location && !body) return said(reply('想同' + name + '講咩呢?講出嚟,我幫你寫。', 'What should the message to ' + c.names[0] + ' say?', { pending: { kind: 'fill', before: '同' + c.names[0] + '講', after: '' } }), '想跟' + name + '說什麼呢?說出來,我幫你寫。');
  if (location) return said(reply('好,我寫好你喺邊度,發俾' + name + '。睇清楚,撳「發送」就得。', 'A text to ' + c.names[0] + ' with where she is now. She presses send.', { action: { type: 'message', phone: n, name: c.names[0], body: '', location: true } }), '好,我寫好你在哪裡,發給' + name + '。看清楚,按「發送」就行。');
  return said(reply('好,寫好喇:「' + body + '」。睇清楚,撳「發送」就得。', 'A text to ' + c.names[0] + ': ' + body + '. She presses send.', { action: { type: 'message', phone: n, name: c.names[0], body: body, location: false } }), '好,寫好了:「' + body + '」。看清楚,按「發送」就行。');
}
