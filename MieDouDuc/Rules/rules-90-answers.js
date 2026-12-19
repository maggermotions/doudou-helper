// Her answer to a question he asked
// ---------- answers to a question the app just asked ----------

var YES = /^(?:係啦|對呀|對啊|冇問題呀|係咁先|nice|great|perfect|soundsgood|yep|yeah|sure|correct|right|啱呀?|啱喇|啱啦|啱嘅|係呀?|係啊|係嘅|係喇|好呀?|好啊|好啦|好喇|好|得呀?|得喇|得啦|冇問題|無問題|就咁|冇錯|無錯|對|ok|okay|yes|正確|可以|嗯|啱 ?啱)+$/i;
var NO = /^(?:唔啱|唔係|唔好|唔使|唔要|錯|錯咗|錯喇|唔得|不對|不是|不|no|取消|算|算喇|算啦|冇嘢|冇事)(?:呀|啊|喇|啦)?/i;

function answer(s, ctx) {
  var p = ctx.pending, bare = s.replace(/\s/g, '');
  // "好,多謝" is yes; so is a bare thank-you to "is that right?".
  if (p.kind === 'confirm') { var kind0 = bare.replace(/多謝|唔該|謝謝|感謝|thankyou|thanks|please|晒|都都/gi, ''); if (kind0 !== bare) bare = kind0 || '啱'; if (/^(?:好叻|叻|真叻|拜拜|bye)$/i.test(bare)) return reply('仲未搞掂。' + p.again.say, 'Not done yet. ' + p.again.en, { pending: p, buttons: p.again.buttons }); }
  var quit = /^(?:算|算喇|算啦|算數|取消|唔使喇?|唔使啦|唔要喇?|冇嘢|冇事|停)$/.test(bare) || /^(?:我|佢|都)?(?:兩樣|兩個|兩種|全部|通通)?都?(?:唔要|唔使|唔想|唔睇|唔搵|唔好|唔啱|冇)(?:喇|啦|呀|啊|晒|嘅|囉)?$|^(?:兩樣|兩個|兩種)都?唔$/.test(bare);
  if (p.kind === 'confirm') {
    if (p.action.type === 'skipAlarms' && /以後|永遠|全部|晒|always|for good/i.test(bare)) return cancelAlarms('', ctx, (ctx.alarms || []).filter(function (a) { return p.action.ids.indexOf(a.id) >= 0; }));
    if (YES.test(bare)) return reply(p.done, p.doneEn, { action: p.action, buttons: p.action.type === 'setAlarms' ? ALARM_SET : [] });
    var fix = p.action.type === 'setAlarms' && findTimes(s).length && !intent(s);   // "係八點" on its own
    if (NO.test(bare) || fix) {
      var rest = s.replace(NO, '').trim();
      if (findTimes(rest).length > 1 && /係/.test(rest)) rest = rest.slice(rest.lastIndexOf('係') + 1);          // "唔係七點係八點": only the second
      rest = rest.replace(/^(?:呀|啊)?[ ,]*(?:係|要|我要|應該係)/, '').trim();
      // "唔啱,係八點" -> redo with the new time
      if (p.action.type === 'setAlarms' && findTimes(rest).length) {
        var old = p.action.alarms[0], extra = findDay(rest), prefix = '';
        if (old.weekdays && !Object.keys(extra).length) prefix = old.weekdays.length === 7 ? '每日' : '逢星期' + old.weekdays.map(function (i) { return WEEK[i]; }).join('、') + ' ';
        else if (old.at && !Object.keys(extra).length) { var dd = new Date(old.at); prefix = (dd.getMonth() + 1) + '月' + dd.getDate() + '號 '; }
        if (!findTimes(rest)[0].kind) prefix += clockOf(old)[0] >= 12 ? '下晝' : '朝早';
        var r = setAlarms(prefix + rest + '提我' + (old.label || ''), ctx);
        if (r.pending && r.pending.action && p.action.replace) r.pending.action.replace = p.action.replace;
        return r;
      }
      return reply('好,冇改到任何嘢。你可以撳個掣再講過。', 'OK, nothing was changed. Press the button to try again.');
    }
    return null;
  }
  if (p.kind === 'aiHelp') {
    if (/^(?:要|好|可以|得|係|ok|okay|yes|yeah|sure|啱|搵|幫)/i.test(bare) && !/^唔/.test(bare)) return reply('好!我叫救兵嚟幫手。你慢慢講,我哋一齊諗。', 'Okay! He calls for backup. The AI helps for her next few sentences. She can take her time.', { action: { type: 'assist' }, buttons: SAY_AGAIN });
    if (NO.test(bare) || /^(?:唔要|唔使|不要|no)/i.test(bare)) return reply('好,冇問題。你換個講法,再講一次。', 'OK, no AI. Ask her to say it another way.', { buttons: SAY_AGAIN });
    return null;
  }
  if (p.kind === 'guess') {
    var polite = bare.replace(/多謝|唔該|謝謝|thankyou|thanks|please|晒/gi, '') || '啱';
    if (YES.test(polite)) return decide(p.text, Object.assign({}, ctx, { pending: null }));
    return NO.test(bare) && bare.length < 5 ? reply('好。換個講法,再講一次。', 'OK. Ask her to say it another way.') : null;
  }
  if (p.kind === 'taskWhen' || p.kind === 'taskRepeat') return taskAnswer(s, p, ctx);
  if (quit) return reply('好,算喇。', 'OK, never mind.', { done: true });
  switch (p.kind) {
    case 'where':
      if (/片|youtube|video|watch|第一/i.test(s)) return reply('好,喺 YouTube 搵' + p.q + '。', 'Searching YouTube for: ' + p.q + '.', { action: { type: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(p.q), recent: 'YouTube: ' + p.q } });
      if (/google|網|文字|read|search|第二/i.test(s)) return webSearch('上網搵 ' + p.q);
      return null;
    case 'recipe':
      if (/買|材料|ingredient/i.test(s)) return shopping(p.dish + '材料') || webSearch('上網搵 ' + p.dish + ' 材料');
      if (/片|youtube|video|watch/i.test(s)) return youTube('YouTube ' + p.dish + (/[一-鿿]/.test(p.dish) ? ' 做法' : ' recipe'));
      if (/食譜|google|文字|讀|read|written|recipe|網/i.test(s)) return webSearch('上網搵 ' + p.dish + (/[一-鿿]/.test(p.dish) ? ' 食譜' : ' recipe'));
      return null;
    case 'alarmTime': return findTimes(s).length || findDelay(s) ? setAlarms(s + ' ' + p.text, ctx) : null;
    case 'editTime':
      var a = (ctx.alarms || []).filter(function (x) { return x.id === p.id; });
      return a.length && (findTimes(s).length || oftenOf(s)) ? editAlarm('改做' + s, ctx, a) : null;
    case 'ampm':
      var k = findPeriod(s);
      if (!k && /早|朝/.test(s)) k = 'am';
      if (!k && /夜|晚/.test(s)) k = 'eve';
      return k ? setAlarms(p.text, ctx, k === 'eve' ? 'pm' : k) : null;
    case 'pick':
      var hit = matchAlarms(s, ctx);
      if (/全部|所有/.test(s) && p.then === 'cancel') return cancelAlarms(s, ctx);
      if (!hit || !hit.length) return null;
      if (p.then === 'skip') return skipTalk(p.text, ctx, hit.slice(0, 1));
      return p.then === 'cancel' ? cancelAlarms(p.text, ctx, hit) : editAlarm(p.text, ctx, hit);
    case 'flightWhen': return intent(s) && !/機票|飛/.test(s) ? null : flightTalk(p.text + ' ' + s, Object.assign({}, ctx, { pending: null, askedWhen: true }));
    case 'flight': return intent(s) && !/去|飛/.test(s) ? null : flightTalk((/^(?:去|飛|返)/.test(bare) ? '' : '去') + s.replace(/^(?:去|飛|返)+/, '去') + ' ' + p.text, Object.assign({}, ctx, { pending: null }));
    case 'timer': var long = timeLength(s).sec || (/^(?:\d+|[一二兩三四五六七八九十]+)$/.test(bare) ? num(bare) * 60 : 0); return long ? startTimer(long, '', ctx) : null;
    case 'task': return addTask('記低' + s, ctx);
    case 'delete':
      var del = (ctx.tasks || []).filter(function (x) { return fold(x.title) === fold(s) || (bare && has(x.title, bare)); });
      return del.length === 1 ? deleteTask('刪除' + del[0].title, ctx) : null;
    case 'done':
      var t = (ctx.tasks || []).filter(function (x) { return fold(x.title) === fold(s) || (bare && has(x.title, bare)); });
      return t.length === 1 ? markDone(t[0]) : null;
    case 'mode':
      var m = findMode(s) || (/車/.test(s) ? 'transit' : null);
      return m ? go(p.dest, m, p.origin, Object.assign({}, ctx, { maps: p.maps }, p.who ? { people: [p.who] } : {})) : null;
    case 'who':
      var said = bareName(s), one = p.people.filter(function (c) { return c.names.some(function (n) { return bareName(n) === said; }); });
      if (one.length !== 1 && /第[一二三四]/.test(s)) one = [p.people['一二三四'.indexOf(s.match(/第([一二三四])/)[1])]].filter(Boolean);
      if (/電話簿|contacts?\b/i.test(s)) return pickCard(p.alias, p.mode, p.then === 'call');
      if (p.then === 'call' && one.length !== 1 && (NO.test(bare) || /都唔係|都不是|none|neither/i.test(s))) return reply('好。再講一次個名,或者喺電話簿揀。', 'OK. Say the name again, or choose in Contacts.', { pending: Object.assign({}, p, { people: [], again: null }), buttons: [PICK] });
      if (p.map && /地圖|map|唔係|不是/i.test(s)) return reply('好,開 Google Maps。', 'Opening Google Maps.', { action: { type: 'open', url: p.map } });
      if (one.length !== 1 && /最近|nearest|closest|第1/i.test(s)) one = [p.people[0]].filter(Boolean);
      if (one.length !== 1 && said.length > 2) one = p.people.filter(function (c) { return bareName((c.note || '') + c.address).indexOf(said.replace(/(?:嗰|那)(?:個|間|度)$/, '')) >= 0; });
      if (one.length !== 1 && (NO.test(bare) || /都唔係|都不是|none|neither/i.test(s))) return p.query ? placeSearch(p.query) : reply('好。你再講一次個名,或者講條街名。', 'OK. She can say the name again, or the street.', { pending: { kind: 'dest', mode: p.mode, maps: p.maps } });
      if (one.length !== 1 && p.loose && p.then === 'go' && !intent(s) && s.length < 25) return go(tidyPlace(s), p.mode, p.origin, Object.assign({}, ctx, { maps: p.maps }));
      if (one.length !== 1 && p.then === 'call' && !intent(s) && s.length < 20) return callTalk('打電話俾' + s.replace(/^(?:打|call)?(?:電話)?(?:俾|畀|給)?/, ''), ctx);
      if (one.length !== 1) return null;
      if (p.then === 'call') return dial(one[0], p.video);
      if (p.then === 'text') return textTo(one[0], p.body || '', p.location);
      if (p.then === 'address') return addressOf(one[0]);
      var off = go(one[0].names[0], p.mode, p.origin, Object.assign({}, ctx, { people: one, maps: p.maps }));
      if (p.alias && !off.action) off.action = { type: 'keepPlace', name: p.alias, address: one[0].address };
      return off;
    case 'dest':
      var nth = p.people && s.match(/第([一二三四])/), card = nth && p.people['一二三四'.indexOf(nth[1])];
      if (card) return go(card.names[0], p.mode, null, Object.assign({}, ctx, { people: [card] }));
      if (/附近/.test(s) && BUS.test(s)) return buses(s, ctx);
      if (/地鐵|subway/i.test(s)) { var sub = subway(s, s, ctx); if (sub) return sub; }
      return intent(s) && !/去|返/.test(s) ? null : (/去|返/.test(s) ? directions(s, ctx) : go(tidyPlace(s), findMode(s) || p.mode, null, ctx));
    case 'unwell': return NO.test(bare) && bare.length < 5 ? reply('好。有咩唔妥就話我知。', 'OK. She can tell him any time.') : intent(s) ? null : careFor();
    case 'near': return nearby(s);
    case 'subway': return subway((subwayLine(s) ? s : s.replace(/[一二三四五六七]/, function (x) { return LINE_ZH[x]; }).replace(/([1-7A-Z])/i, ' $1 號線')) + ' 有冇事', s, ctx);
    case 'city': return cityList((p.add ? '加 ' : '刪 ') + String(s) + ' 天氣', s, ctx);
    case 'shopping': return YES.test(bare) || /加|存|保存|全部/.test(bare) ? reply('好,加咗落清單。', 'Saved to the list.', { action: { type: 'saveShopping' } }) : null;
    case 'trip': return YES.test(bare) || /照開|開地圖|照去|去啦/.test(bare) ? reply('好,開地圖。', 'Opening the map.', { action: { type: 'goAhead' } }) : null;
    case 'web': return webSearch(s);
    case 'youtube': return youTube(s);
    case 'again':
      var plain = function (x) { return fold(clean(fromEnglish(fromMandarin(x)))).replace(/ /g, '').toLowerCase(); }, want = plain(s);
      var same = (ctx.recents || []).slice(0, 4).filter(function (r) {
        var title = plain(r.title);
        return title === want || (want.length > 1 && title.indexOf(want) >= 0);
      });
      return same.length === 1 ? openAgain(same[0]) : null;
    case 'steps':
      if (p.id === 'trip') return tripAnswer(p, s, bare, ctx);
      var h = (ctx.howtos || []).filter(function (x) { return x.id === p.id; })[0];
      if (!h) return null;
      if (h.id === 'wifi' && /wi-?fi設定|qr/i.test(s)) { var tool1 = phoneTalk(s, Object.assign({}, ctx, { pending: null })); if (tool1) { tool1.pending = p; tool1.buttons = step(h, p.i).buttons; return tool1; } }      // her place in the steps is kept for when she comes back
      if (bare.length > 9 || /^(?:weather|setAlarm|editAlarm|cancelAlarm|listAlarms|time|nearby|buses|go|addTask|listTasks|webSearch|openApp|watch|help)$/.test(intent(s) || '')) return null;                 // a new request in the middle of it
      if (/下一步|跟住|然後|繼續|好|得|做咗|之後/.test(s)) return p.i + 1 < h.steps.length ? step(h, p.i + 1) : reply('做完喇,叻呀!', 'All steps finished.', { done: true, pose: 'GooGooScrolls' });
      if (/再講|再嚟|聽唔到|重複|咩話|多次/.test(s)) return step(h, p.i);
      if (/上一步|之前/.test(s)) return step(h, Math.max(0, p.i - 1));
      if (/搞掂|完|得喇/.test(s)) return reply('叻呀!', 'Well done.', { done: true, pose: 'GooGooScrolls' });
      return null;
  }
  return null;
}
