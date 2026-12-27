// YouTube, Google, recipes and how-tos
// ---------- recipes: watch one, read one, keep one ----------
var RECIPE = /食譜|菜譜|做法|煮法|\brecipes?\b/i, KEEP = /儲(?:存|低|起)?|存(?:低|起)|保存|收藏|收低|記(?:低|住)|\b(?:save|keep|bookmark|remember)\b/i;
function dishOf(x) {
  return x.replace(/\b(?:please|can you|could you|help me|i want to|i wanna|save|keep|bookmark|remember|find|get|give|show|me|search|look up|a|an|the|this|that|my|for|of|how to|make|cook|recipes?|on|list)\b/ig, ' ')
    .replace(/幫我|唔該|我想|我要|儲存|儲低|儲起|儲|存低|存起|保存|收藏|收低|記低|記住|食譜|菜譜|做法|煮法|呢個|呢條|嗰個|這個|那個|落嚟|下來|起來|搵下|搵|一個|我嘅|我的|嘅|的/g, ' ').replace(/[,.!?，。！？]/g, ' ').replace(/\s+/g, ' ').trim();
}
function recipes(text, ctx) {
  var x = String(text || '').trim();
  if (/提我|提醒|remind|材料|ingredient|要買|shopping|清單/i.test(x)) return null;
  // her saved ones
  if (/^(?:幫我|唔該|我想|please |can you )*(?:打開|開|睇返|睇下|睇|搵返|翻睇|open|show(?: me)?|see|view|where(?:'s| are| is)?)? ?(?:我(?:啲|嘅|的)?|my )? ?(?:已經)?(?:儲存|儲低|儲|保存|收藏|saved)?(?:咗|過|了)?(?:嘅|的|啲)? ?(?:食譜|菜譜|recipes?)$/i.test(x) && /我|my|saved|返|收藏|儲|保存|^(?:食譜|菜譜|recipes)$/i.test(x) && !/^(?:幫我|唔該)*(?:儲|保存|收藏)/.test(x)) return reply('等等,我睇下。', 'Opening her saved recipes.', { action: { type: 'recipes' }, pose: 'GoatChef' });
  if (/^(?:幫我|唔該|我想|please |can you )*(?:(?:打開|開|睇返|睇下|睇|搵返|翻睇|看看|看|open|show(?: me)?|see|go to)? ?(?:我(?:啲|嘅|的)?|my) ?(?:收藏(?:嘅嘢|夾|咗嘅嘢)?|書籤|bookmarks?|saved(?: (?:pages?|videos?|things|items|stuff))?|favou?rites?)|(?:打開|開|睇返|睇下|睇|看|open|show(?: me)?) ?(?:the )?(?:收藏(?:夾)?|書籤|bookmarks?|favou?rites?)|bookmarks|收藏夾)$/i.test(x)) return reply('等等,我睇下。', 'Opening her saved pages.', { action: { type: 'recipes' } });
  // keep one
  if (KEEP.test(x) && (RECIPE.test(x) || /^(?:幫我|唔該|please )*(?:儲存|儲低|儲起|保存|收藏|save|keep|bookmark)(?: ?(?:呢|這|this|the|it)(?: ?(?:個|條|page|video|one))?(?:片|網頁|影片)?)?$/i.test(x))) {
    var dish = dishOf(x);
    return reply('好,收藏咗。', 'Saving the recipe' + (dish ? ': ' + dish : ' she looked at last') + '.', { action: { type: 'saveRecipe', dish: dish }, pose: 'GoatChef' });
  }
  // only "a recipe for ...": watch or read? When she says Google, YouTube or search, that's what she gets.
  if (/youtube|google|搜|search|上網|谷歌|點樣|點整|點煮|how to/i.test(x)) return null;
  var m = x.match(/^(?:我想學|我想|想學|我要|i want to(?: learn(?: how)? to)? |i wanna )(?:整|煮|炒|蒸|焗|煲|燉|炆|cook |make |bake |fry |steam )(.+)$/i), name = RECIPE.test(x) && /食譜|菜譜|recipe/i.test(x) ? dishOf(x) : m && !/早|晚|飯|dinner|lunch|call|appointment|sure|bed|money/i.test(m[1]) ? x.replace(/^(?:我想學|我想|想學|我要|i want to(?: learn(?: how)? to)? |i wanna )/i, '') : '';
  if (!name || name.length > 40) return null;
  var known = shopping(name + '材料');
  return reply('你想睇片,定係睇食譜呢?', 'Video or written recipe? ' + name, {
    pending: { kind: 'recipe', dish: name }, pose: 'GoatChef',
    buttons: [{ label: '▶ 睇片', text: '睇片' }, { label: '🔍 上 Google 睇', text: '睇食譜' }].concat(known ? [{ label: '📋 要買咩', text: '要買咩' }] : [])
  });
}
// Only a name and nothing else, such as "Shake Shack" or "Amy": she may want to go there.
function justName(text, ctx) {
  var x = String(text || '').trim().replace(/[.!?。！？]+$/, ''), han = /[一-鿿]/.test(x);
  if (!x || (han ? x.length > 8 : x.split(/\s+/).length > 4) || x.length < 2) return null;
  var who = personOf(x, ctx), exact = who.all.filter(function (c) { return c.names.some(function (n) { return bareName(n) === bareName(who.name); }); });
  if (exact.length) return go(x, null, null, ctx);
  if (x.length < (han ? 3 : 4) || !findable(x, ctx) || /^(?:what|why|how|when|who|can|do|does|is|are|i|you|he|she|it|my|the|yes|no|ok|show|read|play|open|tell|give|turn|make|buy|get|take|call|find|help|search|look|translate|list|save|recipe|shopping|watch)\b|譜|儲|存|買|打|電話|傾|我|你|佢|點|乜|咩|嗎|呀|喇/i.test(x)) return null;
  var spot = lookFor(x, ctx);
  if (spot.ask) return spot.ask;
  var sure = spot.list.filter(function (c) { return bareName(c.names[0]).indexOf(bareName(x)) >= 0; });
  return sure.length ? offer('你係咪想去呢度呢?', 'Does she want to go here? ' + sure[0].names[0] + '.', sure, { then: 'go', mode: null, origin: null, maps: null }, x) : null;
}
function askWho(who, next) {
  return reply('有' + countWord(who.all.length) + '個' + who.name + '。係邊一個呢?', who.all.length + ' people match. Which one?', {
    pending: Object.assign({ kind: 'who', people: who.all.slice(0, 4) }, next), buttons: cards(who.all.slice(0, 4))
  });
}

// ---------- "again": recent places and searches ----------

function again(ctx) {
  var list = (ctx.recents || []).slice(0, 4);
  if (!list.length) return reply('暫時未有嘢可以再嚟。', 'Nothing recent to repeat yet.');
  return reply('你想再嚟邊一個呢?', 'Which one again?', {
    pending: { kind: 'again' }, buttons: list.map(function (r) { return { label: r.title, text: r.title, id: r.id }; })
  });
}
function openAgain(r) { return reply('好,再開多次。', 'Opening again: ' + r.title + '.', { action: { type: 'open', url: r.url, recent: r.title } }); }

// ---------- how-tos ----------

function plainName(x) { return String(x).toLowerCase().replace(/^how (?:to|do i) /, '').replace(/\b(?:my|the|a|an|your|her)\b/g, ' ').replace(/\s+/g, ' ').trim(); }
function sameThing(s, k) { var name = plainName(k); return name.length > 0 && (has(s, k) || has(plainName(s), name)); }
function listHowTos(ctx) {
  var list = (ctx.howtos || []).filter(function (h) { return h.id !== 'wifi'; }).slice(0, 5);      // the family's own; Wi-Fi is built in
  if (!list.length) return reply('呢樣我仲未識。你可以問我第二樣嘢。', 'No how-tos saved yet. Add some in Family settings.', { pose: 'GoatLost' });
  var names = list.map(function (h) { return h.title; }).join('、');            // in 咕咕's bubble she speaks for herself
  return Object.assign(reply('咕咕識教你呢啲:' + names + '。你想學邊樣呢?', 'I can teach you these. Which one?', {
    pose: 'GooGooScrolls',
    buttons: list.map(function (h) { return { label: h.title, text: '點樣' + h.title, id: h.id }; })
  }), { written: punctuate('我會教你這些:' + toMandarin(names) + '。你想學哪一樣?') });
}
function howTo(s, ctx) {
  var list = ctx.howtos || [];
  var hit = list.filter(function (h) { return [h.title].concat(h.keywords || []).some(function (k) { return k && sameThing(s, k); }); })[0];
  if (hit && /唔郁|唔行|唔着|唔著|唔得|唔識行|壞|不動|不行|冇反應|沒反應|broken|stuck|won'?t/i.test(s)) return reply('呢樣我仲未識。換個講法,再問我一次。', 'No instructions for that yet. Asks her to try again in other words.', { pose: 'GoatLost' });
  if (hit && hit.guide) return openGuide(hit);
  if (hit && hit.steps.length) { var one = step(hit, 0); one.asked = true; return one; }
  var q0 = s.replace(/^(?:可唔可以|可以|唔該|你|幫我|我想知|我想學)*/, '').replace(/(?:呀|呢|啊|吖)+$/, '').replace(/[上喺]?\s*youtube\s*(?:上面|度)?/gi, '').replace(/^\s*(?:搵片|睇片|搵下|搵|睇下|睇)(?:教我)?/, '').trim();
  var q = searchQuery(q0) || q0;
  return reply('好,我喺 YouTube 搵片教你。', 'No family instructions for that, so searching YouTube for: ' + q + '.', { action: { type: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), recent: 'YouTube: ' + q } });
}
// A photo guide made in 做法 (Guides.swift): its own screen shows the photos, so he only opens it.
function openGuide(h) {
  return Object.assign(reply('好,打開「' + h.title + '」。', 'Opening the photo guide: ' + h.title + '.', { pose: 'GooGooScrolls', action: { type: 'guide', id: h.id } }),
    { written: punctuate('好，打開「' + h.title + '」。') });
}
// "做法", "打開做法": Goo Goo's list of photo guides, where they are read, added, changed and deleted.
function openGuides() {
  return Object.assign(reply('好,打開咕咕教你。', 'Opening Goo Goo\'s How To list.', { pose: 'GooGooScrolls', action: { type: 'guides' } }),
    { written: punctuate('好，打開咕咕教你。') });
}
function step(h, i) {
  var last = i === h.steps.length - 1;
  return reply('第' + zh(i + 1) + '步:' + h.steps[i] + (last ? '。做完就得喇。' : ''), 'Step ' + (i + 1) + ' of ' + h.steps.length + ': ' + h.steps[i], {
    pose: 'GooGooScrolls',
    pending: { kind: 'steps', id: h.id, i: i },
    // One small button. The Wi-Fi steps end with the one that opens Settings, once she has read them all.
    buttons: h.id === 'wifi' ? (last ? [{ label: '⚙️ Open Settings', text: '開wifi設定', en: 'Open Settings' }] : [{ label: '下一步 ▶', text: '下一步' }])
      : (last ? [{ label: '✓ 搞掂', text: '搞掂' }] : [{ label: '下一步 ▶', text: '下一步' }])
  });
}

// ---------- just the words to look up ----------
// "幫我喺 YouTube 搵下番茄炒蛋嘅食譜" and "search for tomato egg recipe on YouTube" -> only the dish.
function searchWords(text) {
  var q = String(text || '').replace(/[，。？！,?!]/g, ' ')
    .replace(/(?:打開|喺|在|上|去|到|用|開)?\s*(?:\b(?:on|in|at|from|using|open)\s+)?(?:you ?tube|油管|google|谷歌)\s*(?:上面|裡面|裏面|入面|網站|上|度|裡|裏)?/gi, ' ').trim(), before;
  do {
    before = q;
    q = q.replace(/^(?:都都|幫我|幫手|幫忙|唔該|麻煩你?|請你?|你|可唔可以|可不可以|可以|能不能|我想要|我想|我要|想|要|上網|去|同我|and|then|然後|再|呀|啊)\s*/i, '')
      .replace(/^(?:please|can you|could you|help me|i want to|i want|i'?d like to|hey)\s+/i, '')
      .replace(/^(?:搜尋|搜索|搜查|搜|尋找|搵|找|查|睇|看)(?:一下|下|吓|睇|看|返)?\s*/, '')
      .replace(/^(?:search(?:ing)?(?: up)?(?: for)?|look(?:ing)?(?: up| for)?|find(?: me)?|show me|watch|play)(?:\s+|$)/i, '')
      .replace(/^(?:for|(?:a |some )?(?:videos?|clips?) (?:of|about|for|on)|有冇|有沒有|關於|一個|一啲|一些|啲|教我)\s*/i, '');
  } while (q !== before);
  return q.replace(/(?:嘅|的)?(?:影片|視頻|短片|片|videos?)?(?:俾我|給我)?(?:睇下|睇|看看|看)?(?:呀|啊|啦|喇|呢|吧|嗎|吖)*\s*$/i, '').replace(/(?:嘅|的)(?=食譜|做法|煮法|材料)/g, ' ').replace(/\s+/g, ' ').trim();
}
// What goes into Google or YouTube: without "嗯", "呀", "唔該" and the like.
var FILLERS = /(?:^|\s)(?:嗯+|呃+|唔+|啊+|吓|咦|哦|um+|uh+|er+|hmm+|like)(?=\s|$)|^(?:嗯|呃|哦|咦)+|(?:唔該|麻煩你?|請問|我想問(?:下)?|你知唔知|你知不知道|可唔可以|可不可以|幫我|同我)|(?:呀|啊|啦|喇|囉|吖|呢|嘛|咩呀|吧|嗎)+(?=\s|$)/gi;
function searchQuery(q) {
  var out = String(q || '').replace(FILLERS, ' ').replace(/\s+/g, ' ').trim();
  out = out.replace(/[。，！？,.!?]+$/, '').trim();
  return out.length < 2 && !/[A-Za-z0-9]/.test(out) ? '' : out;
}
function youTube(text) {
  var q = searchQuery(searchWords(text));
  if (!q) return reply('你想喺 YouTube 睇咩呢?', 'What do you want to watch on YouTube?', { pending: { kind: 'youtube' } });
  return reply('好,喺 YouTube 搵' + q + '。', 'Searching YouTube for: ' + q + '.', { action: { type: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), recent: 'YouTube: ' + q } });
}

// "weekdays", "weekends", "monday to friday", "on monday and wednesday" -> 逢星期一、三
function daysInEnglish(x) {
  var DAY = '(?:mon|tue|tues|wed|wednes|thu|thur|thurs|fri|sat|satur|sun)(?:days?)?', key = function (w) { return 'sunmontuewedthufrisat'.indexOf(w.toLowerCase().slice(0, 3)) / 3; }, m;
  if ((m = x.match(/\b(?:every |on )?weekdays?\b/i))) return { say: '平日', re: /\b(?:every |on )?weekdays?\b/i };
  if ((m = x.match(/\b(?:every |on )?weekends?\b/i))) return { say: '逢星期六、日', re: /\b(?:every |on )?weekends?\b/i };
  var range = new RegExp('\\b(?:every |on |from )?(' + DAY + ') ?(?:to|through|thru|-) ?(' + DAY + ')\\b', 'i'), list = new RegExp('\\b(?:every |on )?' + DAY + '(?:(?: ?, ?| and |, and | & | )' + DAY + ')+\\b', 'i');
  if ((m = x.match(range))) return { say: '逢星期' + WEEK[key(m[1])] + '至' + WEEK[key(m[2])], re: range };
  if ((m = x.match(list))) return { say: '逢星期' + m[0].match(new RegExp('\\b' + DAY + '\\b', 'ig')).map(function (w) { return WEEK[key(w)]; }).join('、'), re: list };
  return null;
}
// "wake me up at 7 tomorrow" -> "聽日朝早7點叫我起身"
function englishOrder(text) {
  var x = String(text || '').trim().replace(/[.?!,]+/g, ' ').replace(/\s+/g, ' ').trim(), m;
  if (/[一-鿿]/.test(x)) return null;
  if (/\b(?:cancel|delete|remove|turn off|stop)\b.*\balarms?\b/i.test(x)) return '取消' + ((m = x.match(/\b(\d{1,2})(?::(\d{2}))? ?([ap]m)?\b/i)) ? m[1] + ':' + (m[2] || '00') + (m[3] || '') + '嘅' : '') + '鬧鐘';
  x = x.replace(/^(?:hey |hi |ok |okay )?(?:doudou )?(?:please |can you |could you |i want to |i need to )*/i, '');
  if ((m = x.match(/^(?:add|put) (.+?) (?:to|on|in) (?:my |the )?(?:shopping |grocery |to[ -]?do )?list$/i)) || (m = x.match(/^(?:write down|note(?: down)?|remember to|don'?t forget to) (.+)$/i))) return '記低' + taskInChinese(m[1]);
  if (/^(?:what(?:'s| is|s)? (?:is )?on|show(?: me)?|read(?: me)?|open|see) (?:my |the )?(?:shopping |grocery |to[ -]?do )?list$|^(?:my )?(?:to[ -]?do|shopping) list$|^what do i (?:have|need) to do(?: today)?$/i.test(x)) return '睇清單';
  var wake = /\bwake me\b/i.test(x), alarm = /\b(?:set|make|add|create)\b.*\balarm\b|^alarm (?:for|at)\b/i.test(x), timer = /\btimer\b/i.test(x), remind = /\bremind me\b/i.test(x);
  if (!(wake || alarm || timer || remind)) return null;
  if ((m = x.match(/\b(?:in |for )?(an?|one|\d+) hours? and (a half|\d+ ?min(?:ute)?s?)\b/i) || x.match(/\b(?:in |for )?(\d+) hours? (\d+ ?min(?:ute)?s?)\b/i)) && (timer || /\bin\b/i.test(x))) {
    var all = (/^(?:an?|one)$/i.test(m[1]) ? 1 : +m[1]) * 60 + (/half/i.test(m[2]) ? 30 : parseInt(m[2], 10)), why1 = x.replace(m[0], ' ').replace(/\b(?:remind me(?: to)?|wake me(?: up)?|set|a|timer|for|in|to)\b/ig, ' ').replace(/\s+/g, ' ').trim();
    return all + '分鐘後' + (wake ? '叫我起身' : '提我' + why1);
  }
  if ((m = x.match(/\b(?:in |for )?(an?|\d+|half an?) (hours?|minutes?|mins?)\b/i)) && (timer || /\bin\b/i.test(x))) {
    var half = /half/i.test(m[1]), n = /^an?$/i.test(m[1]) ? 1 : +m[1], why = x.replace(m[0], ' ').replace(/\b(?:remind me(?: to)?|wake me(?: up)?|set|a|timer|for|in)\b/ig, ' ').replace(/\s+/g, ' ').trim();
    return (half ? '半個鐘' : /hour/i.test(m[2]) ? n + '個鐘' : n + '分鐘') + '後' + (wake ? '叫我起身' : '提我' + why);
  }
  var day = /\btomorrow\b/i.test(x) ? '聽日' : /\b(?:today|tonight)\b/i.test(x) ? '今日' : /\b(?:every ?day|daily)\b/i.test(x) ? '每日' : '', d = x.match(/\b(every |next |on )?(mon|tues|wednes|thurs|fri|satur|sun)days?\b/i);
  if (d) day = (/every/i.test(d[1] || '') ? '逢' : /next/i.test(d[1] || '') ? '下個' : '') + '星期' + { mon: '一', tues: '二', wednes: '三', thurs: '四', fri: '五', satur: '六', sun: '日' }[d[2].toLowerCase()];
  var many = daysInEnglish(x);
  if (many) { day = many.say; d = null; x = x.replace(many.re, ' '); }
  var t = x.match(/\b(\d{1,2})(?:[: ](\d{2}))? ?([ap])\.? ?m\b\.?/i) || x.match(/\b(?:at|for) (\d{1,2})(?:[: ](\d{2}))?\b/i) || (/\bnoon\b/i.test(x) && [0, 12, '00', 'p']);
  if (!t) return null;
  var ap = t[3] ? t[3].toLowerCase() + 'm' : /\b(?:tonight|night|evening|afternoon)\b/i.test(x) ? 'pm' : wake || /\bmorning\b/i.test(x) ? 'am' : '';
  var rest = x.replace(t[0] || 'noon', ' ').replace(d ? d[0] : '\u0000', ' ').replace(/\b(?:remind me(?: to)?|wake me(?: up)?|(?:set|make|add|create)(?: me)? (?:an?|the|my)? ?alarm|alarm|tomorrow|today|tonight|every ?day|daily|in the (?:morning|evening|afternoon)|at night|morning|noon)\b/ig, ' ').replace(/\b(?:at|for|on|to)\b(?=\s*$)/i, ' ').replace(/^\s*(?:at|for|on|to)\b/i, ' ').replace(/\s+/g, ' ').trim();
  return day + ' ' + t[1] + ':' + (t[2] || '00') + (ap || '') + (wake ? '叫我起身' : remind ? '提我' + (/[一-鿿]/.test(taskInChinese(rest)) ? taskInChinese(rest) : rest) : '較鬧鐘');
}

// Whole sentences in English. The word-by-word swap below is only for English words inside Chinese.
function inEnglish(text, ctx) {
  var x = String(text || '').trim().replace(/[.?!]+$/, ''), m;
  if (/[一-鿿]/.test(x) || /remind|alarm|wake|note|list|write/i.test(x)) return null;
  if (netQuery(x) && !/you ?tube/i.test(x)) return webSearch(x);
  if (/you ?tube/i.test(x) && searchWords(x)) return youTube(x);
  if (/^how (?:to|do i|do you|can i) (?:make|cook|bake|use|fix|clean|wash|turn|set up|open)\b/i.test(x)) return youTube(x.replace(/^how do (?:i|you) |^how can i /i, 'how to '));
  if (WEATHER.test(x)) return weather(x, ctx);
  if ((m = x.match(/^(?!.*\bhow\b.*\b(?:use|make|cook)\b).*?\b(?:bus|train|subway|transit|take me|go|going|get|directions?|drive|walk|uber|taxi|cab)\b.*?\bto (?!go|get|take)(?:the )?(.+)$/i)) && !(/^i\b/i.test(x) && !/\b(?:how|take me|directions?|uber|taxi|cab|bus|train|subway|drive|walk|ride|home)\b/i.test(x))) {
    var mode = /uber|taxi|cab/i.test(x) ? 'uber' : /drive|driving/i.test(x) ? 'driving' : /walk/i.test(x) ? 'walking' : /bus|train|subway|transit/i.test(x) ? 'transit' : null;
    return go(/^(?:my )?(?:home|house)$/i.test(m[1]) ? '屋企' : m[1].replace(/ by (?:bus|train|subway|car|uber|taxi)$/i, ''), mode, null, ctx);
  }
  if (busOnly(x) && x.length > 3) return buses(x, ctx);
  if (/recipe|^(?:please |can you )?(?:search|look up|find|google)\b/i.test(x) && searchWords(x)) return webSearch('上網搵 ' + searchWords(x));
  return null;
}

// ---------- what to buy for a dish ----------
// Home dishes she knows. First the names, then what goes in, for about four people. Anything else is looked up online.
var DISHES = [
  ['番茄炒蛋|西红柿炒蛋|番茄炒鸡蛋|番茄煮蛋', '番茄 3 个,鸡蛋 4 只,葱 2 条,糖,盐'], ['蒸水蛋|蒸蛋', '鸡蛋 3 只,葱 1 条,酱油'], ['豉汁蒸排骨|豉汁排骨|蒸排骨', '排骨 1 磅,豆豉,蒜头,姜,玉米淀粉,酱油'],
  ['蒸鱼|清蒸鱼', '鱼 1 条,姜,葱 3 条,蒸鱼豉油'], ['梅菜扣肉', '五花肉 1.5 磅,梅菜,姜,蒜头,老抽,冰糖'], ['红烧肉', '五花肉 1.5 磅,姜,葱 2 条,老抽,生抽,冰糖,料酒'],
  ['咖喱鸡|咖哩鸡', '鸡腿 2 磅,土豆 3 个,洋葱 1 个,咖喱酱,椰奶 1 罐'], ['可乐鸡翼|可乐鸡翅', '鸡翅 2 磅,可乐 1 罐,姜,生抽,老抽'], ['豉油鸡|酱油鸡', '鸡 1 只,姜,葱 3 条,老抽,生抽,冰糖'], ['白切鸡', '鸡 1 只,姜 1 大块,葱 4 条,盐'], ['宫保鸡丁', '鸡胸肉 1 磅,花生,干辣椒,葱 2 条,蒜头,醋,生抽'],
  ['麻婆豆腐', '豆腐 1 盒,猪肉碎 半磅,豆瓣酱,蒜头,葱 2 条,花椒'], ['煎酿豆腐|酿豆腐', '豆腐 2 盒,猪肉碎 半磅,虾米,葱 2 条,蚝油'], ['西兰花炒牛肉|牛肉炒西兰花', '牛肉 1 磅,西兰花 1 个,蒜头,蚝油,玉米淀粉'], ['凉瓜炒牛肉|苦瓜炒牛肉|凉瓜牛肉', '牛肉 1 磅,凉瓜 2 条,豆豉,蒜头,糖'],
  ['青椒肉丝|青椒炒肉', '青椒 3 个,瘦肉 1 磅,蒜头,生抽,玉米淀粉'], ['咕噜肉|咕咾肉|甜酸排骨|糖醋排骨', '猪肉 1 磅,青椒 1 个,菠萝 1 罐,洋葱 1 个,番茄酱,白醋,糖,玉米淀粉'], ['蒸肉饼|咸蛋蒸肉饼', '猪肉碎 1 磅,咸蛋 2 只,马蹄,玉米淀粉,生抽'],
  ['虾仁炒蛋|滑蛋虾仁', '虾仁 1 磅,鸡蛋 5 只,葱 2 条,盐'], ['椒盐虾', '虾 1 磅,蒜头,辣椒,玉米淀粉,椒盐'], ['蒜蓉炒菜|炒青菜|炒菜心|炒白菜', '青菜 1.5 磅,蒜头,盐'], ['蚝油生菜', '生菜 2 棵,蒜头,蚝油'], ['干煸四季豆|炒四季豆', '四季豆 1 磅,猪肉碎 半磅,蒜头,干辣椒,生抽'], ['鱼香茄子', '茄子 3 条,猪肉碎 半磅,豆瓣酱,蒜头,姜,醋,糖'],
  ['炒饭|蛋炒饭|扬州炒饭', '米饭 4 碗,鸡蛋 3 只,叉烧,虾仁,葱 3 条,青豆'], ['炒面|豉油王炒面', '炒面 1 包,豆芽,葱 3 条,韭黄,老抽,生抽'], ['干炒牛河|炒河粉', '河粉 2 磅,牛肉 1 磅,豆芽,葱 3 条,韭黄,老抽'], ['炒米粉|星洲炒米', '米粉 1 包,叉烧,虾仁,鸡蛋 2 只,豆芽,葱 2 条,咖喱粉'],
  ['饺子|包饺子', '饺子皮 2 包,猪肉碎 1.5 磅,白菜 1 棵,韭菜,姜,麻油,生抽'], ['云吞|馄饨|包云吞', '云吞皮 1 包,虾仁 半磅,猪肉碎 1 磅,葱 2 条,麻油,鸡汤'], ['煲仔饭|腊味饭', '米,腊肠 4 条,腊肉,青菜,葱 2 条,老抽'], ['皮蛋瘦肉粥', '米,皮蛋 2 只,瘦肉 半磅,姜,葱 2 条'], ['鱼片粥', '米,鱼片 1 磅,姜,葱 2 条'],
  ['罗宋汤', '牛肉 1 磅,番茄 4 个,土豆 2 个,胡萝卜 2 条,洋葱 1 个,卷心菜 半个,番茄酱'], ['玉米排骨汤|粟米排骨汤|排骨汤', '排骨 1.5 磅,玉米 2 条,胡萝卜 2 条,姜'], ['冬瓜汤|冬瓜排骨汤', '冬瓜 2 磅,排骨 1 磅,姜,虾米'], ['莲藕汤|莲藕排骨汤', '莲藕 2 节,排骨 1 磅,红枣,花生'], ['西洋菜汤', '西洋菜 2 把,排骨 1 磅,蜜枣,陈皮'], ['番茄蛋花汤|番茄蛋汤', '番茄 2 个,鸡蛋 2 只,葱 1 条,麻油'], ['紫菜蛋花汤|紫菜汤', '紫菜,鸡蛋 2 只,葱 1 条,麻油'], ['酸辣汤', '豆腐 1 盒,木耳,竹笋,鸡蛋 2 只,白胡椒粉,醋'], ['鸡汤', '鸡 1 只,姜,红枣,枸杞'],
  ['红豆沙|红豆汤', '红豆 1 包,陈皮,冰糖'], ['绿豆沙|绿豆汤', '绿豆 1 包,冰糖'], ['芝麻糊', '黑芝麻 1 包,糯米粉,冰糖'], ['萝卜糕', '白萝卜 1 条,粘米粉 1 包,腊肠 2 条,虾米,冬菇'], ['汤圆', '糯米粉 1 包,黑芝麻馅,姜,红糖'], ['火锅|打边炉', '牛肉片 1 磅,羊肉片 1 磅,鱼丸,豆腐 1 盒,白菜 1 棵,金针菇,粉丝,火锅汤底']
];
function shopping(text) {
  if (!/材料|食材|配料|要買(?:啲)?(?:咩|乜|什麼)|買(?:啲)?(?:咩|乜)餸|ingredients?\b/i.test(text)) return null;
  var t = fold(text), best = null, name = '';
  DISHES.forEach(function (d) { d[0].split('|').forEach(function (n) { if (t.indexOf(n) >= 0 && n.length > name.length) { best = d; name = n; } }); });
  if (!best) {
    var other = String(text).replace(/(?:要|需要)?(?:買|用)?(?:啲)?(?:咩|乜|什麼)?(?:材料|食材|配料)|要買(?:啲)?(?:咩|乜|什麼)/g, ' ').trim();
    return /要買(?:啲)?(?:咩|乜|什麼)/.test(text) && other.length > 1 && other.length < 10 && !/我|今日|聽日|清單/.test(other) ? webSearch('上網搵 ' + other + ' 材料') : null;
  }
  return reply(name + '要用呢啲。屋企有嘅,撳一下就去掉。', 'For ' + name + '. Tap what is already at home, then save the rest to the list.', {
    pending: { kind: 'shopping' }, action: { type: 'shopping', dish: name, items: best[1].split(',') }
  });
}
// ---------- plane tickets ----------
// "可唔可以幫我搵三月由紐約去廣州嘅機票": the card asks what is missing, then Google Flights opens with everything filled in.
var FLIGHT = /機票|机票|飛機票|飞机票|航班|班機|(?:有冇|有無|有沒有|搵|幾點(?:有)?)(?:直航)?飛?機(?:去|飛|返|到)|\b(?:air ?fares?|flights?|(?:plane|air(?:line)?) tickets?|fly(?:ing)? (?:to|from))\b/i;
var MONTHS_EN = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
var FLY_FROM = ['JFK', 'LGA'];                 // New York: these two only, not EWR
// Where she can fly: [words for it, name, English, country, airports, Google's city id if the airport code alone fails]
var FLY_CITIES = [
  ['廣州|guangzhou|canton', '廣州', 'Guangzhou', '中國', ['CAN'], '/m/0393g'],
  // Home towns with no airport: Google finds nothing for them, so search Guangzhou's.
  ['台山|taishan|toisan', '台山', 'Taishan', '中國', ['CAN'], '/m/0393g'],
  ['開平|开平|kaiping', '開平', 'Kaiping', '中國', ['CAN'], '/m/0393g'],
  ['恩平|enping', '恩平', 'Enping', '中國', ['CAN'], '/m/0393g'],
  ['新會|新会|xinhui', '新會', 'Xinhui', '中國', ['CAN'], '/m/0393g'],
  ['江門|江门|jiangmen', '江門', 'Jiangmen', '中國', ['CAN'], '/m/0393g'], ['香港|hong ?kong', '香港', 'Hong Kong', '中國', ['HKG']],
  ['深圳|shenzhen', '深圳', 'Shenzhen', '中國', ['SZX']], ['上海|shanghai', '上海', 'Shanghai', '中國', ['PVG', 'SHA']],
  ['北京|beijing', '北京', 'Beijing', '中國', ['PEK', 'PKX']], ['澳門|macau', '澳門', 'Macau', '中國', ['MFM']], ['珠海|zhuhai', '珠海', 'Zhuhai', '中國', ['ZUH']],
  ['福州|fuzhou', '福州', 'Fuzhou', '中國', ['FOC']], ['廈門|厦门|xiamen', '廈門', 'Xiamen', '中國', ['XMN']], ['成都|chengdu', '成都', 'Chengdu', '中國', ['TFU', 'CTU']],
  ['杭州|hangzhou', '杭州', 'Hangzhou', '中國', ['HGH']], ['桂林|guilin', '桂林', 'Guilin', '中國', ['KWL']], ['南寧|南宁|nanning', '南寧', 'Nanning', '中國', ['NNG']],
  ['台北|臺北|taipei', '台北', 'Taipei', '台灣', ['TPE']], ['東京|东京|tokyo', '東京', 'Tokyo', '日本', ['HND', 'NRT']], ['大阪|osaka', '大阪', 'Osaka', '日本', ['KIX']],
  ['首爾|首尔|seoul', '首爾', 'Seoul', '韓國', ['ICN']], ['曼谷|bangkok', '曼谷', 'Bangkok', '泰國', ['BKK', 'DMK']], ['新加坡|singapore', '新加坡', 'Singapore', '新加坡', ['SIN']],
  ['吉隆坡|kuala lumpur', '吉隆坡', 'Kuala Lumpur', '馬來西亞', ['KUL']], ['馬尼拉|马尼拉|manila', '馬尼拉', 'Manila', '菲律賓', ['MNL']], ['河內|河内|hanoi', '河內', 'Hanoi', '越南', ['HAN']],
  ['胡志明|西貢|ho chi minh|saigon', '胡志明市', 'Ho Chi Minh City', '越南', ['SGN']], ['悉尼|雪梨|sydney', '悉尼', 'Sydney', '澳洲', ['SYD']],
  ['倫敦|伦敦|london', '倫敦', 'London', '英國', ['LHR', 'LGW']], ['曼徹斯特|曼彻斯特|manchester', '曼徹斯特', 'Manchester', '英國', ['MAN']], ['巴黎|paris', '巴黎', 'Paris', '法國', ['CDG']],
  ['羅馬|罗马|\\brome\\b', '羅馬', 'Rome', '意大利', ['FCO']], ['多倫多|多伦多|toronto', '多倫多', 'Toronto', '加拿大', ['YYZ']], ['溫哥華|温哥华|vancouver', '溫哥華', 'Vancouver', '加拿大', ['YVR']],
  ['三藩市|舊金山|旧金山|san francisco|san fran', '三藩市', 'San Francisco', '美國', ['SFO']], ['洛杉磯|洛杉矶|羅省|los angeles', '洛杉磯', 'Los Angeles', '美國', ['LAX']],
  ['波士頓|波士顿|boston', '波士頓', 'Boston', '美國', ['BOS']], ['芝加哥|chicago', '芝加哥', 'Chicago', '美國', ['ORD']], ['西雅圖|西雅图|seattle', '西雅圖', 'Seattle', '美國', ['SEA']],
  ['拉斯維加斯|拉斯维加斯|vegas', '拉斯維加斯', 'Las Vegas', '美國', ['LAS']], ['邁阿密|迈阿密|miami', '邁阿密', 'Miami', '美國', ['MIA']], ['奧蘭多|奥兰多|orlando', '奧蘭多', 'Orlando', '美國', ['MCO']],
  ['夏威夷|檀香山|hawaii|honolulu', '夏威夷', 'Honolulu', '美國', ['HNL']], ['華盛頓|华盛顿|washington', '華盛頓', 'Washington', '美國', ['IAD', 'DCA']]
];
function flyCity(name) { return FLY_CITIES.filter(function (c) { return c[1] === name; })[0]; }
// What she types in the card: every city that has those letters.
function flightFind(q) {
  var x = String(q || '').trim().toLowerCase();
  if (!x) return [];
  return FLY_CITIES.filter(function (c) { return c[0].toLowerCase().split('|').concat([c[1], c[3], c[4].join(' ').toLowerCase()]).some(function (w) { return w.toLowerCase().indexOf(x) >= 0; }); })
    .slice(0, 5).map(function (c) { return { name: c[1], en: c[2], country: c[3], codes: c[4].join(' / ') }; });
}
function flightFindJSON(q) { return JSON.stringify(flightFind(q)); }

// ----- dates -----
function flyIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function flyMonthDay(month, date, now) {        // the next such day, today included
  var today = new Date(now); today.setHours(0, 0, 0, 0);
  var d = new Date(today.getFullYear(), month - 1, date);
  if (d < today) d.setFullYear(d.getFullYear() + 1);
  return d;
}
// Every day she named, in the order she said them.
function flyDates(x, now) {
  var out = [], month = 0, m, re = new RegExp('(?:(' + N + ')月(?:份)?)?(' + N + ')[號日]', 'g');
  while ((m = re.exec(x))) {
    if (m[1]) month = num(m[1]);
    var day = month ? flyMonthDay(month, num(m[2]), now) : resolveDay({ date: num(m[2]) }, now);
    out.push({ at: m.index, end: m.index + m[0].length, day: day });
  }
  var en = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?\b/gi;
  while ((m = en.exec(x))) out.push({ at: m.index, end: m.index + m[0].length, day: flyMonthDay(MONTHS_EN[m[1].toLowerCase()], +m[2], now) });
  if (!out.length) {
    var found = findDay(clean(fromEnglish(fromMandarin(x)))), d = found.weekdays ? null : resolveDay(found, now);
    if (d) out.push({ at: 0, end: x.length, day: d });
  }
  return out.sort(function (a, b) { return a.at - b.at; });
}
// A month with no day: the calendar opens there.
function flyMonth(x, now) {
  var today = new Date(now), m, month = 0, year = today.getFullYear();
  if (/下個?月|next month/i.test(x)) month = today.getMonth() + 2;
  else if ((m = x.match(/(十[一二]|[一二三四五六七八九十]|1[0-2]|[1-9])月/))) month = num(m[1]);
  else if ((m = x.match(/\b(?:in|next|for) (jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec)[a-z]*/i))) month = MONTHS_EN[m[1].slice(0, 3).toLowerCase()];
  else if ((m = x.match(/過完年|過年|新年|春節|聖誕|暑假|寒假|中秋|清明/))) month = { 過完年: 3, 過年: 2, 新年: 2, 春節: 2, 聖誕: 12, 暑假: 7, 寒假: 1, 中秋: 9, 清明: 4 }[m[0]];
  if (!month) return '';
  if (month > 12) { month -= 12; year++; } else if (month < today.getMonth() + 1) year++;
  return year + '-' + ('0' + month).slice(-2);
}
function flyMoney(x) {
  var m;
  if (/唔限|冇限|不限|幾錢都得|no limit|any price/i.test(x)) return 0;
  if ((m = x.match(/\$ ?(\d[\d,]*)|(\d[\d,]*) ?(?:蚊|美金|美元|蚊美金|塊|元|dollars?)|(\d[\d,]{2,}) ?(?:以內|以下)|(?:預算|budget|under) ?(\d[\d,]*)/i))) return +(m[1] || m[2] || m[3] || m[4]).replace(/,/g, '');
  if ((m = x.match(/([一二兩三四五六七八九])千(?:([一二三四五六七八九])百?)?|([一二兩三四五六七八九])百(?=蚊|美|塊|元|以)/))) return m[1] ? DIGITS[m[1]] * 1000 + (m[2] ? DIGITS[m[2]] * 100 : 0) : DIGITS[m[3]] * 100;
  return null;
}
// The part of the world she named, for the price map. None: the whole world.
var FLY_REGIONS = [
  ['seasia', /東南亞|东南亚|south ?east asia/i, '东南亚', '東南亞', [29, 141, -11, 92]],
  ['asia', /亞洲|亚洲|\basia\b/i, '亚洲', '亞洲', [55, 150, -10, 60]],
  ['europe', /歐洲|欧洲|\beurope\b/i, '欧洲', '歐洲', [62, 45, 34, -25]],
  ['japan', /日本|\bjapan\b/i, '日本', '日本', [46, 146, 30, 129]],
  ['korea', /韓國|韩国|\bkorea\b/i, '韩国', '韓國', [39, 130, 33, 125]],
  ['taiwan', /台灣|臺灣|台湾|\btaiwan\b/i, '台湾', '台灣', [26, 123, 21, 119]],
  ['thailand', /泰國|泰国|\bthailand\b/i, '泰国', '泰國', [21, 106, 5, 97]],
  ['vietnam', /越南|\bvietnam\b/i, '越南', '越南', [24, 110, 8, 102]],
  ['china', /中國(?!城|餐|超|銀行)|中国(?!城|餐|超|银行)|大陸|内地|內地|\bchina\b(?! ?town)/i, '中国', '中國', [54, 135, 18, 73]],
  ['uk', /英國|英国|\bengland\b|\bbritain\b|\bUK\b/i, '英国', '英國', [59, 2, 50, -8]],
  ['france', /法國|法国|\bfrance\b/i, '法国', '法國', [51, 8, 42, -5]],
  ['italy', /意大利|義大利|\bitaly\b/i, '意大利', '意大利', [47, 19, 36, 6]],
  ['spain', /西班牙|\bspain\b/i, '西班牙', '西班牙', [44, 4, 36, -10]],
  ['canada', /加拿大|\bcanada\b/i, '加拿大', '加拿大', [70, -52, 42, -141]],
  ['australia', /澳洲|澳大利亞|澳大利亚|\baustralia\b/i, '澳洲', '澳洲', [-10, 154, -44, 113]],
  ['mexico', /墨西哥|\bmexico\b/i, '墨西哥', '墨西哥', [33, -86, 14, -118]],
  ['caribbean', /加勒比|\bcaribbean\b/i, '加勒比海', '加勒比海', [27, -59, 10, -87]]
];
// Far from home, the map's starting budget is higher: nothing in Asia or Europe is under $500.
function flyBudget(f) { return f.price > 0 ? f.price : f.region && f.region !== 'mexico' && f.region !== 'caribbean' && f.region !== 'canada' ? 1500 : 500; }
// A place that is in no list of ours, taken from her sentence as she said it. Google reads the name.
var NOT_A_PLACE = /食|飲|饮|館|馆|菜|邊|哪|幾|返|玩|紐約|纽约|度假|渡假|旅行|旅游|旅遊|機|机|票|我|你|佢|一|飛|飞|去|嘅|的|看|睇|查|搵|找|幫|帮|酒店|同|有|咩|乜|地方|要|唔|簽|证|證|嗎|吗|呢|冇|錢|钱|探|朋友|親戚|屋企|^平|下平|超市|醫|医|銀行|银行|藥房|药房|公園|公园|圖書|图书|郵局|邮局|學校|学校|車站|车站|餐廳|餐厅|舖|店|廁所|厕所/;
// Words about the ticket or the date, taken out before looking for the place: "冰島三月最平機票".
var NOT_PART_OF_PLACE = /(?:[一二兩两三四五六幾几]|[1-6])[張张]|[張张](?=平|特)|國泰|国泰|航空|(?:下個|下个)?(?:星期|禮拜|礼拜)[一二三四五六日天]?|下(?:週|周|個月|个月)|(?:十[一二]|[一二三四五六七八九十]|1[0-2]|[1-9])月(?:份)?(?:[一二三四五六七八九十\d]+[號号日])?|今日|聽日|明天|過完年|過年|新年|春節|聖誕|暑假|寒假|中秋|清明|單程|单程|來回|来回|雙程|直航|直飛|直飞|最?(?:便宜|抵)|最平|平嘅|平啲|特價|特价|優惠|优惠|學生|学生|商務|經濟|有冇|有没有|有沒有|嘅|的/g;
function flyPlace(x) {
  var plain = x.replace(NOT_PART_OF_PLACE, ' ').replace(/\s+/g, ' ').trim();
  var latin = "((?:(?:St|Mt|Ft) )?[A-Za-z][A-Za-z'-]*(?: [A-Z][A-Za-z'-]*){0,3})";
  var tries = [
    /(?:去|飛(?!機)(?:去|到)?|飞(?!机)(?:去|到)?)\s*([一-鿿]{2,8}?)(?=\s|機票|机票|飛機|飞机|航班|$)/g,
    /(?:查|搵|找|訂|订|買|买)(?:下|一下)?\s*([一-鿿]{2,8}?)(?=\s*(?:機票|机票|飛機票|航班))/g,
    /^\s*([一-鿿]{2,8}?)(?=\s*(?:機票|机票|航班))/g,
    new RegExp('(?:去|飛|飞)\\s*' + latin, 'g'),
    new RegExp('\\b(?:[Ff]lights?|[Tt]ickets?|[Ff]ly(?:ing)?|[Tt]ravel(?:ing)?|[Tt]rip|[Gg]o(?:ing)?) (?:to|for) (?:the )?' + latin, 'g')
  ];
  for (var i = 0; i < tries.length; i++) {
    var m;
    while ((m = tries[i].exec(plain))) {
      var name = m[1].replace(/(?:玩|旅行)$/, '').replace(/ (?:in|on|for|next|this|please|from|and)\b.*$/i, '').trim();
      if (name.length >= 2 && !NOT_A_PLACE.test(name) && !/^(?:the|a|an|see|get|buy|my|new york|fly|visit|go|take|find|look|book|check|some|china ?town|korea ?town)\b/i.test(name)) return name;
      tries[i].lastIndex = m.index + 1;
    }
  }
  return '';
}
// "我想去日本", "去東南亞玩": going there and nothing else. Not dinner, a phone call, money sent or family who went.
function flyGoingTo(x, region) {
  var rest = x.replace(NOT_PART_OF_PLACE, '').replace(region[1], '#').replace(/\s+/g, ' ').trim();
  return /^(?:我(?:哋|们|們)?)? ?(?:想|要|可以)? ?(?:去|飛|飞) ?# ?(?:玩|旅行|旅游|旅遊|度假|睇下|走走|有咩(?:地方|好)?(?:去|玩))? ?(?:呀|啊)?$/.test(rest) ||
    /^(?:i |we )?(?:(?:want to|would like to|wanna) )?(?:go|fly|travel|take a trip) to (?:the )?#(?: (?:in|next|for) [a-z]+)?$/i.test(rest);
}
// Only what these words say; anything not said is left out.
// No place in mind: "二月五百蚊有咩地方去", "something around $500 for feb".
var ANYWHERE = /(?:邊度|邊到|哪里|哪裡|哪儿|有咩地方).{0,4}(?:機票|机票|飛)?.{0,2}(?:最?平|便宜|抵)|(?:好|抵|平).{0,2}(?:deal|機票|机票).{0,4}(?:邊度|邊到|哪里|哪裡|去邊|去哪)|\b(?:good|cheap|best) (?:flight )?deals?\b|\b(?:go|fly) anywhere\b|(?:有咩|有什麼|有什么|有乜|有冇|有没有|有沒有)(?:地方|好去處)(?:可以)?好?(?:去|玩|飛)|(?:可以)(?:去|飛)(?:邊|哪)|(?:邊度|哪里|哪裡)可以(?:去|飛)|\bsome ?(?:thing|where)\b.{0,12}(?:\$|around|under)|where can (?:i|we) (?:go|fly)/i;
function flightFacts(text, now) {
  var x = String(text || '').trim().replace(/[。，,!?！？]+/g, ' ').trim(), f = {}, m;
  var places = [];
  FLY_CITIES.forEach(function (c) { var hit = x.match(new RegExp(c[0], 'i')); if (hit) places.push({ at: hit.index, name: c[1] }); });
  if (!places.length) CITIES.forEach(function (c) {          // towns with no airport of their own, such as 台山
    var hit = !/, NY$/.test(c[1]) && x.match(new RegExp(c[0], 'i'));
    if (hit) places.push({ at: hit.index, name: c[0].split('|')[0] });
  });
  places.sort(function (a, b) { return a.at - b.at; });
  var region = places.length ? null : FLY_REGIONS.filter(function (r) { return r[1].test(x); })[0];
  var named = places.length ? '' : flyPlace(x);          // any other place: Google knows it
  if (region && named) named = named.replace(region[1], '').trim();          // "日本京都" is Kyoto, "日本" is the map
  if (named.length < 2) named = '';
  if (region && !named) { f.region = region[0]; f.anywhere = true; }
  var to = places.filter(function (p) { return /(?:去|到|飛|返|回|\bto|\binto) ?$/i.test(x.slice(0, p.at)); })[0] || places[0];
  if (to) f.to = to.name;
  else if (named) f.to = named;
  var days = flyDates(x, now);
  if (days.length > 1) { f.depart = flyIso(days[0].day); f.back = flyIso(days[1].day); }
  else if (days.length === 1) {
    if (/^ ?(?:先|就)?(?:返(?!去)|回來|回来|回程)/.test(x.slice(days[0].end)) || /(?:回程|return(?:ing)?(?: on)?) ?$/i.test(x.slice(0, days[0].at))) f.back = flyIso(days[0].day);
    else f.depart = flyIso(days[0].day);
  } else { var month = flyMonth(x, now); if (month) f.ym = month; }
  if (/單程|单程|one ?way/i.test(x)) f.oneWay = true;
  else if (/來回|来回|雙程|round ?trip/i.test(x)) f.oneWay = false;
  if ((m = x.match(/([一二兩两三四五六]|[1-6]) ?(?:個|个)?(?:大)?人/))) f.people = m[1] === '两' ? 2 : num(m[1]);
  else if (/(?:我)?(?:同|和|跟)(?:我)?(?:老公|老婆|先生|太太|丈夫|朋友)|兩公婆|两公婆/.test(x)) f.people = 2;
  else if (/我自己|自己一個|得我一個/.test(x)) f.people = 1;
  var money = flyMoney(x);
  if (money !== null) f.price = money;
  if (!f.to && ANYWHERE.test(x)) f.anywhere = true;
  if (/最平|最便宜|平啲|cheap/i.test(x)) f.sort = 'cheap';
  else if (/最好|最方便|最快|推介|推荐|推薦|\bbest\b|easiest|fastest|convenient|recommend/i.test(x)) f.sort = 'best';
  return f;
}
// "去邊度玩": somewhere to look, not a ticket yet.
function travelIdeas(x, ctx) {
  if (/^機票地圖$/.test(x)) return flightReply({ anywhere: true }, ctx, false);      // month and price, then Google's map
  if (!/^(?:去(?:邊度|哪里|哪裡|哪儿)玩|有(?:咩|什麼|什么)地方好玩|(?:有咩|有什麼|有什么)?旅行(?:主意|好去處)|travel ideas?)$/i.test(x)) return null;
  var r = reply('想睇邊度機票平,定係睇旅遊片?', 'Where could we go? A price map, or travel videos.', { pose: 'GoatTravel', buttons: [{ label: '🗺️ 機票地圖', text: '機票地圖' }, { label: '📺 旅遊片', text: 'YouTube 睇旅遊粵語' }] });
  r.written = '想看哪里机票便宜，还是看旅游片？'; r.sure = true; return r;
}
function flightTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+/g, ' ').trim();
  var ideas = travelIdeas(x, ctx);
  if (ideas) return ideas;
  var none = flightFacts(x, ctx.now);
  if (x.length <= 110 && none.anywhere && (none.price >= 100 || none.ym)) return flightReply(none, ctx, false);
  // "買 ticket 去 Hong Kong", "我想飛 San Francisco", "Cathay 去香港幾錢": loose words, but only with a city far away.
  var far = FLY_CITIES.concat(FLY_REGIONS.map(function (r) { return [r[1].source]; })).some(function (c) { return new RegExp(c[0], 'i').test(x); }) || /中國|日本|韓國|泰國|英國|法國|加拿大|\b(?:china|japan|korea|thailand|england|france|canada)\b/i.test(x);
  var loose = far && /\bticket|買飛|搵飛|訂飛|(?:想|要|可以)飛|飛(?:去|返)|飛.{0,15}(?:幾錢|幾多錢|價錢|平唔平)|\bcathay\b|國泰|航空|airline|\bunited\b|\bdelta\b/i.test(x) && !/戲|電影|演唱會|show|concert|車飛|巴士|火車|\btrain\b|\bbus\b|幾點|time/i.test(x);
  var area = none.region && FLY_REGIONS.filter(function (r) { return r[0] === none.region; })[0];
  var there = area && flyGoingTo(x, area);
  // "去日本東京": a country and then the city is going there too.
  if (!there && none.to) {
    var land = FLY_REGIONS.filter(function (r) { return r[1].test(x); })[0];
    if (land) there = flyGoingTo(x.replace(land[1], ''), ['', new RegExp((flyCity(none.to) || [none.to])[0], 'i')]);
  }
  var named = !none.region && none.to && /飛(?!機)|飞(?!机)|[坐搭](?:飛機|飞机)|機票|机票|\bfl(?:y|ights?)\b/i.test(x);          // "我想飛去冰島"
  if (x.length > 110 || !(FLIGHT.test(x) || loose || there || named) || /記低|記住|提(?:醒)?我|清單|買咗|取消|刪|英文點|點講|翻譯|in english|translate|how do you say|\b[a-z]{2} ?\d{2,4}\b/i.test(x)) return null;
  return flightReply(flightFacts(x, ctx.now), ctx, false);
}
// The card on screen is open and she said more about the trip.
function flightMore(text, ctx) {
  var s = String(text || '').trim();
  if (/^(?:(?:啱|係|好)[呀啊喇啦]?[，, ]*)?(?:帮我找|帮我搵|幫我搵|幫我找)(?:机票|機票)?[啊呀喇啦。！!]*$/.test(s) || /^(?:啱|啱喇|啱啦|係|係呀|好|好呀|得|对|對|可以|没问题|冇問題|沒問題|要|睇下|看看|ok(?:ay)?|yes|帮我找|幫我搵)[啊呀喇啦。！!]*$/i.test(s)) {
    var go = reply('好,幫你搵機票。', 'Opening the flights.', { action: { type: 'flightGo', tickets: /机票|機票/.test(s) }, pose: 'GoatTravel' }); go.written = '好，帮你找机票。'; return go;
  }
  var f = flightFacts(s, ctx.now), m;
  if (intent(s) && !/去|飛|號|返|單程|來回|人/.test(s)) return null;      // she asked for something else
  if (!f.to && !f.region && (m = s.match(/^(?:去|飛)([一-鿿]{2,5})$/)) && !/超市|醫|医|屋企|返|銀行|银行|藥|药|買|买|食|飲|廁|公園|圖書|郵|教堂|街|睇|舖|店|餐|學|車站|车站|要|嗎|吗/.test(m[1])) f.to = m[1];    // a city that isn't in the table
  return Object.keys(f).length ? flightReply(f, ctx, true) : null;
}
function flightReply(f, ctx, more) {
  var words = flightWords(f, ctx.now), action = { type: 'flightPicker', more: more };
  for (var k in f) action[k] = f[k];
  var r = reply(words.say, words.en, { action: action, pending: { kind: 'flight', text: '機票' }, pose: 'GoatTravel' });
  r.written = words.show;
  r.sure = true;                 // no "video or Google?" for this
  return r;
}

// ----- what the card says, and where it leads -----
function flyStep(f) {
  if (f.searched && (f.to || f.anywhere)) return 'after';          // she has been to Google: the next steps
  if (f.anywhere) return 'anywhere';
  if (!f.to) return 'to';
  if (!f.depart && !f.ym) return 'depart';
  if (f.depart && !f.oneWay && !f.back) return 'back';
  if (!f.sort) return 'sort';
  return 'confirm';
}
// Only a month: leave on the 10th (at least three days from now) and come back two weeks later.
function flyTrip(f, now) {
  if (f.depart || !f.ym) return f;
  var p = f.ym.split('-'), d = new Date(+p[0], +p[1] - 1, 10), soon = new Date(now);
  soon.setHours(0, 0, 0, 0); soon.setDate(soon.getDate() + 3);
  if (d < soon) d = soon;
  var out = {};
  for (var k in f) out[k] = f[k];
  out.depart = flyIso(d);
  out.date = false;
  if (!f.oneWay && !(f.back > out.depart)) { var back = new Date(d); back.setDate(back.getDate() + 14); out.back = flyIso(back); }
  return out;
}
// The card's line for a month: the days it will really search.
function flyWhen(f, now) {
  if (f.depart || !f.ym) return '';
  if (f.to && !flyCity(f.to)) return zh(+f.ym.split('-')[1]) + '月（两个星期）';          // Google picks the two weeks
  var t = flyTrip(f, now), from = t.depart.split('-'), month = +f.ym.split('-')[1];
  var day = function (iso) { var p = iso.split('-'); return +p[1] === month ? +p[2] + '日' : flyShowDay(iso); };
  return zh(month) + '月（例子：' + (+from[1] === month ? +from[2] + '日' : flyShowDay(t.depart)) + '去' + (t.oneWay ? '' : '，' + day(t.back) + '回') + '）';
}
function flyDayWords(iso) { var p = iso.split('-'); return zh(+p[1]) + '月' + zh(+p[2]) + '號'; }
function flyShowDay(iso) { var p = iso.split('-'); return +p[1] + '月' + +p[2] + '日'; }
function flightWords(f, now) {
  var step = flyStep(f), city = f.to ? (flyCity(f.to) || [])[2] || f.to : '';
  var say = '', show = '', en = '';
  var month = f.ym && !f.depart ? zh(+f.ym.split('-')[1]) + '月' : '';
  if (step === 'after' && f.anywhere) { say = '邊個地方鍾意呀?'; show = '哪个地方喜欢？'; en = 'Which place do you like?'; }
  else if (step === 'after') {
    var tip = FLY_TIPS[f.to] || ['', '', ''], next = flyNext(f, now).filter(function (n) { return n.main; })[0];
    say = tip[0] + FLY_ASK[next.key][0]; show = tip[1] + FLY_ASK[next.key][1]; en = (tip[2] ? tip[2] + ' ' : '') + FLY_ASK[next.key][2];
  }
  else if (step === 'anywhere') {
    var price = flyBudget(f);
    if (f.ym) { say = zh(+f.ym.split('-')[1]) + '月,來回機票每人' + price + '美金以內,睇下可以去邊度,啱唔啱?'; show = zh(+f.ym.split('-')[1]) + '月，来回机票每人 $' + price + ' 以内。看看可以去哪里？'; en = 'Round trip under $' + price + ' each. See where you can go?'; }
    else { say = '幾月去?機票大概幾多錢呀?'; show = '几月去？机票大概几多钱？'; en = 'Which month, and about how much for the ticket?'; }
  }
  else if (step === 'to') { say = '想飛去邊度呀?'; show = '想飞去哪里？'; en = 'Fly to where?'; }
  else if (step === 'depart') { say = '去' + f.to + '。幾月去呀?'; show = '几月去？'; en = 'To ' + city + '. Which month?'; }
  else if (step === 'back') { say = '幾時返嚟呀?'; show = '哪天回来？'; en = 'When do you come back?'; }
  else if (step === 'sort') { say = '想要推介嘅,定係最平嘅?'; show = '想要推荐的，还是最便宜的？'; en = 'Recommended or cheapest?'; }
  else if (month) {
    say = month + '去' + f.to + ',啱唔啱?'; show = month + '去' + f.to + '。啱唔啱？';
    var trip = flyTrip(f, now);
    en = city + ', ' + trip.depart + (f.oneWay ? ', one way' : ' to ' + trip.back) + (f.people > 1 ? ', ' + f.people + ' adults' : '') + ', at most 1 stop, ' + (f.sort === 'cheap' ? 'cheapest' : 'recommended') + (f.price ? ', under $' + f.price : '') + '. Right?';
  }
  else {
    // She is not asked how many people (it took room). Only a number she says shows; Google's page can still change it.
    var who = f.people > 1 ? (f.people === 2 ? '兩' : zh(f.people)) + '個人' : '';
    var cost = f.price ? '每位' + f.price + '美金以內' : '';
    say = [flyDayWords(f.depart) + '去' + f.to, f.oneWay ? '單程' : flyDayWords(f.back) + '返', who, '直飛或者轉一次機', f.sort === 'cheap' ? '最平' : '推介', cost].filter(Boolean).join(',') + '。啱唔啱?';
    show = [flyShowDay(f.depart) + '去' + f.to, f.oneWay ? '单程' : flyShowDay(f.back) + '回来', who.replace('個', '个'), '直飞或转一次机', f.sort === 'cheap' ? '最便宜' : '推荐', cost.replace('內', '内')].filter(Boolean).join('，') + '。啱唔啱？';
    en = city + ', ' + f.depart + (f.oneWay ? ', one way' : ' to ' + f.back) + (f.people > 1 ? ', ' + f.people + ' adults' : '') + ', at most 1 stop, ' + (f.sort === 'cheap' ? 'cheapest' : 'recommended') + (f.price ? ', under $' + f.price : '') + '. Right?';
  }
  return { step: step, say: punctuate(say), show: punctuate(show), en: en };
}
// One line about the cities she knows, so there is something to look forward to. No prices or claims that can go out of date.
var FLY_TIPS = {
  '香港': ['香港夜景好靚。', '香港的夜景很漂亮。', "Hong Kong's night view is beautiful."],
  '廣州': ['廣州飲早茶好出名。', '广州的早茶很出名。', 'Guangzhou is famous for morning dim sum.'],
  '深圳': ['深圳行街好方便。', '深圳逛街很方便。', 'Shopping in Shenzhen is easy.']
};
var FLY_ASK = { hotel: ['要唔要睇下酒店呀?', '要不要看看酒店？', 'Look at hotels?'], fun: ['睇下有咩好玩呀?', '看看有什么好玩？', 'See things to do?'], food: ['睇下有咩好食呀?', '看看有什么好吃？', 'See the food?'] };
// The buttons after Google: hotels, things to do, food. The first she has not seen is the suggested one.
function flyNext(f, now) {
  if (!f.to || f.anywhere) return [];
  var trip = flyTrip(f, now), known = flyCity(f.to), en = known ? known[2] : f.to, seen = f.seen || [];
  var month = trip.depart ? zh(+(f.ym || trip.depart).split('-')[1]) + '月' : '';
  var web = function (q) { return 'https://www.google.com/search?q=' + encodeURIComponent(q); };
  var hotel = 'hotels in ' + en + (trip.depart ? ' ' + trip.depart + (trip.back ? ' to ' + trip.back : '') : '') + (f.people ? ' ' + f.people + ' adults' : '');
  var list = [
    { key: 'hotel', title: '酒店', en: 'Hotels', url: web(hotel), recent: '酒店 ' + f.to },
    { key: 'fun', title: '好玩', en: 'Things to do', url: web([f.to, month, '好玩'].filter(Boolean).join(' ')), recent: '好玩 ' + f.to },
    { key: 'food', title: '美食', en: 'Food', url: web(f.to + ' 美食'), recent: '美食 ' + f.to }
  ];
  var suggested = list.filter(function (n) { return seen.indexOf(n.key) < 0; })[0] || list[0];
  return list.map(function (n) { n.seen = seen.indexOf(n.key) >= 0; n.main = n === suggested; return n; });
}
// The trip in one line, once she has been to Google.
function flySummary(f, now) {
  if (flyStep(f) !== 'after') return '';
  var month = f.ym ? zh(+f.ym.split('-')[1]) + '月' : '';
  var part = FLY_REGIONS.filter(function (r) { return r[0] === f.region; })[0];
  if (f.anywhere) return [part && part[2], month, '每人 $' + flyBudget(f) + ' 以内'].filter(Boolean).join(' · ');
  var when = f.depart ? flyShowDay(f.depart) + (f.back && !f.oneWay ? '到' + flyShowDay(f.back) : '') : flyWhen(f, now);
  return [f.to, when].filter(Boolean).join(' · ');
}
// Google Flights reads a search from "tfs": a small protobuf message, written out as web-safe base64.
function pbNumber(n) { var out = []; do { var b = n % 128; n = Math.floor(n / 128); out.push(n ? b + 128 : b); } while (n); return out; }
function pbInt(field, value) { return pbNumber(field * 8).concat(pbNumber(value)); }
function pbBytes(field, bytes) { return pbNumber(field * 8 + 2).concat(pbNumber(bytes.length), bytes); }
function pbText(field, text) { return pbBytes(field, String(text).split('').map(function (c) { return c.charCodeAt(0) & 255; })); }
function webBase64(bytes) {
  var table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', out = '';
  for (var i = 0; i < bytes.length; i += 3) {
    var n = bytes[i] * 65536 + (bytes[i + 1] || 0) * 256 + (bytes[i + 2] || 0), left = bytes.length - i;
    out += table[Math.floor(n / 262144)] + table[Math.floor(n / 4096) % 64] + (left > 1 ? table[Math.floor(n / 64) % 64] : '') + (left > 2 ? table[n % 64] : '');
  }
  return out;
}
// Google Flight Deals takes plain words, fills the address in "q", and honours "at most one stop" (checked in a browser).
function dealsURL(f) {
  var when = f.ym && !f.date ? zh(+f.ym.split('-')[1]) + (f.oneWay ? '月，单程' : '月，两个星期') : flyShowDay(f.depart) + '出发' + (f.oneWay || !f.back ? '，单程' : '，' + flyShowDay(f.back) + '回来');
  var words = ['从纽约去' + f.to, when, f.sort === 'cheap' ? '最便宜的' : '', '最多转一次机', f.price > 0 ? f.price + '美元以内' : '', f.people > 1 ? f.people + '个人' : ''].filter(Boolean).join('，');
  return 'https://www.google.com/travel/flights/deals?q=' + encodeURIComponent(words) + '&hl=zh-CN&gl=us&curr=USD';
}
function flightURL(f) {
  var city = flyCity(f.to), end = 'hl=zh-CN&gl=us&curr=USD';
  if (!city) return dealsURL(f);          // any other place: Google's AI search reads the name from her words
  var port = function (code) { return pbInt(1, code.charAt(0) === '/' ? 2 : 1).concat(pbText(2, code)); };
  var there = city[5] ? [city[5]] : city[4];
  var leg = function (day, from, to) {
    var bytes = pbText(2, day).concat(pbInt(5, 1));          // at most 1 stop
    from.forEach(function (c) { bytes = bytes.concat(pbBytes(13, port(c))); });
    to.forEach(function (c) { bytes = bytes.concat(pbBytes(14, port(c))); });
    return pbBytes(3, bytes);
  };
  var bytes = pbInt(1, 28).concat(pbInt(2, 2), leg(f.depart, FLY_FROM, there));
  if (!f.oneWay) bytes = bytes.concat(leg(f.back, there, FLY_FROM));
  for (var i = 0; i < (f.people || 1); i++) bytes = bytes.concat(pbInt(8, 1));
  bytes = bytes.concat(pbInt(9, 1));                                  // economy
  if (f.price > 0) bytes = bytes.concat(pbInt(12, f.price));
  bytes = bytes.concat(pbInt(14, 1), pbInt(19, f.oneWay ? 2 : 1));
  return 'https://www.google.com/travel/flights/search?tfs=' + webBase64(bytes) + (f.sort === 'cheap' ? '&tfu=EgoIABAAGAAgAigB' : '') + '&' + end;
}
// No place in mind: Google's map of where the money goes, New York there and back, at most 1 stop.
// Given now and only a month up to six months ahead, the map takes the whole month: each place shows its own cheapest
// two weeks. Google's own link for that has no days, and field 16 = { month (January is 0), length (3 is two weeks) }.
function flyWholeMonth(f, now) {
  if (!f.anywhere || !f.ym || f.depart || !now) return false;
  var p = f.ym.split('-'), d = new Date(now), ahead = (+p[0] - d.getFullYear()) * 12 + (+p[1] - 1 - d.getMonth());
  return ahead >= 1 && ahead <= 6;
}
// Where the map opens: [north, east, south, west]. The list beside it shows the places in view.
var FLY_VIEWS = { world: [72, 175, -50, -170] };
FLY_REGIONS.forEach(function (r) { FLY_VIEWS[r[0]] = r[4]; });
function pbDouble(field, value) {
  var view = new DataView(new ArrayBuffer(8)), out = pbNumber(field * 8 + 1);
  view.setFloat64(0, value, true);
  for (var i = 0; i < 8; i++) out.push(view.getUint8(i));
  return out;
}
function exploreView(region) {
  var v = FLY_VIEWS[region] || FLY_VIEWS.world;
  var corner = function (field, lat, lng) { return pbBytes(field, pbDouble(1, lat).concat(pbDouble(2, lng))); };
  return webBase64(pbBytes(3, pbBytes(3, corner(1, v[0], v[1]).concat(corner(2, v[2], v[3])))));
}
function exploreURL(f, now) {
  var whole = flyWholeMonth(f, now);
  var port = function (code) { return pbInt(1, 1).concat(pbText(2, code)); };
  var leg = function (day, field) {
    var bytes = (whole ? [] : pbText(2, day)).concat(pbInt(5, 1));
    FLY_FROM.forEach(function (c) { bytes = bytes.concat(pbBytes(field, port(c))); });
    return pbBytes(3, bytes);
  };
  var bytes = pbInt(1, 28).concat(pbInt(2, 3), leg(f.depart, 13), leg(f.back, 14), pbInt(8, 1), pbInt(9, 1),
    pbInt(12, flyBudget(f)), pbInt(14, whole ? 2 : 1),
    whole ? pbBytes(16, pbInt(1, +f.ym.split('-')[1] - 1).concat(pbInt(2, 3))) : [], pbInt(19, 1));
  return 'https://www.google.com/travel/explore?tfs=' + webBase64(bytes) + '&tfu=' + exploreView(f.region) + '&hl=zh-CN&gl=us&curr=USD';
}
// The card asks after every press: what to say now, and the link once everything is chosen.
function flightStateJSON(json) {
  var f = JSON.parse(json), words = flightWords(f, f.now);
  var after = words.step === 'after', map = (after || words.step === 'anywhere') && f.anywhere;
  words.url = map ? (f.ym ? exploreURL(flyWholeMonth(f, f.now) ? f : flyTrip(f, f.now), f.now) : '') : words.step === 'confirm' || (after && (f.depart || f.ym)) ? flightURL(flyTrip(f, f.now)) : '';
  words.when = flyWhen(f, f.now);
  words.next = after ? flyNext(f, f.now) : [];
  words.summary = flySummary(f, f.now);
  words.best = words.step === 'depart' ? 'https://www.google.com/search?q=' + encodeURIComponent(f.to + ' 幾月去最好') : '';
  words.known = !f.to || !!flyCity(f.to);
  return JSON.stringify(words);
}
