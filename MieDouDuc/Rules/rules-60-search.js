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
  if ((m = x.match(/^(?!.*\bhow\b.*\b(?:use|make|cook)\b).*?\b(?:bus|train|subway|transit|take me|go|going|get|directions?|drive|walk|uber|taxi|cab)\b.*?\bto (?!go|get|take)(?:the )?(.+)$/i))) {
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
// "可唔可以幫我搵三月由紐約去廣州嘅機票": Google shows flights and prices, so only the cities and the date go there.
var FLIGHT = /機票|飛機票|航班|班機|(?:有冇|有無|有沒有|搵|幾點(?:有)?)(?:直航)?飛?機(?:去|飛|返|到)|\b(?:air ?fares?|flights?|(?:plane|air(?:line)?) tickets?|fly(?:ing)? (?:to|from))\b/i;
var MONTHS_EN = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
function flightTalk(text, ctx) {
  var x = String(text || '').trim().replace(/[。，,.!?！？]+/g, ' ').trim(), m;
  // "買 ticket 去 Hong Kong", "我想飛 San Francisco", "Cathay 去香港幾錢": loose words, but only with a city far away.
  var far = CITIES.some(function (c) { return !/, (?:NY)$/.test(c[1]) && new RegExp(c[0], 'i').test(x); }) || /中國|日本|韓國|泰國|英國|法國|加拿大|\b(?:china|japan|korea|thailand|england|france|canada)\b/i.test(x);
  var loose = far && /\bticket|買飛|搵飛|訂飛|(?:想|要|可以)飛|飛(?:去|返)|飛.{0,15}(?:幾錢|幾多錢|價錢|平唔平)|\bcathay\b|國泰|航空|airline|\bunited\b|\bdelta\b/i.test(x) && !/戲|電影|演唱會|show|concert|車飛|巴士|火車|\btrain\b|\bbus\b|幾點|time/i.test(x);
  if (x.length > 110 || !(FLIGHT.test(x) || loose) || /記低|記住|提(?:醒)?我|清單|買咗|取消|刪|英文點|點講|翻譯|in english|translate|how do you say|\b[a-z]{2} ?\d{2,4}\b/i.test(x)) return null;
  var places = [];
  CITIES.forEach(function (c) { var hit = x.match(new RegExp(c[0].replace('san fran(?:cisco)?', 'san francisco|san fran'), 'i')); if (hit) places.push({ at: hit.index, zh: c[0].split('|')[0] }); });
  if ((m = x.match(/中國|日本|韓國|泰國|英國|法國|加拿大|\b(?:china|japan|korea|thailand|england|france|canada)\b/i))) places.push({ at: m.index, zh: { china: '中國', japan: '日本', korea: '韓國', thailand: '泰國', england: '英國', france: '法國', canada: '加拿大' }[m[0].toLowerCase()] || m[0] });
  places.sort(function (a, b) { return a.at - b.at; });
  var before = function (p, re) { return re.test(x.slice(0, p.at)); }, from = '', to = '';
  var start = places.filter(function (p) { return before(p, /(?:由|從|喺|在|\bfrom) ?$/i); })[0], end = places.filter(function (p) { return p !== start && before(p, /(?:去|到|飛|返|回|\bto|\binto) ?$/i); })[0];
  if (!start && end) start = places.filter(function (p) { return p !== end && p.at < end.at; })[0];
  if (!end) end = places.filter(function (p) { return p !== start; }).pop();
  if (start) from = start.zh; if (end) to = end.zh;
  // "飛曼谷", a city that isn't in the table
  if (!to && (m = x.replace(/嘅|的/g, ' ').match(/(?:去|飛|到|返)\s*([一-鿿]{2,5}?)(?=\s|機票|飛機|航班|$)/)) && !/邊|哪|幾/.test(m[1])) to = m[1];
  if (!to && (m = x.match(/\bto ([a-z]+(?: [a-z]+)?)(?= in | on | for |$)/i))) to = m[1];
  if (!to) return reply('你想飛去邊度呢?', 'Fly to where?', { pending: { kind: 'flight', text: x } });
  if (!from && /\bNY\b|New York/i.test(ctx.home || '') && to !== '紐約') from = '紐約';
  var now = new Date(ctx.now), month = 0, year = now.getFullYear(), day = 0;
  if ((m = x.match(/(十[一二]|[一二三四五六七八九十]|\d{1,2})月(?:份)?(?:(十[一二三四五六七八九]?|[一二三四五六七八九]|[二廿]十?[一二三四五六七八九]?|三十一?|\d{1,2})[號日])?/))) { month = /\d/.test(m[1]) ? +m[1] : num(m[1]); if (m[2]) day = /\d/.test(m[2]) ? +m[2] : num(m[2]); }
  else if ((m = x.match(/\b(?:in |on )?(jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec)[a-z]*\b(?: (\d{1,2}))?/i))) { month = MONTHS_EN[m[1].slice(0, 3).toLowerCase()]; if (m[2]) day = +m[2]; }
  else if (/下個?月|next month/i.test(x)) { month = now.getMonth() + 2; if (month > 12) { month = 1; year++; } if ((m = x.match(/月(十[一二三四五六七八九]?|[一二三四五六七八九]|[二廿]十?[一二三四五六七八九]?|\d{1,2})[號日]/))) day = /\d/.test(m[1]) ? +m[1] : num(m[1]); }
  else { var d0 = resolveDay(findDay(clean(fromEnglish(fromMandarin(x)))), ctx.now); if (d0) { month = d0.getMonth() + 1; day = d0.getDate(); year = d0.getFullYear(); } }
  // Times of year she may give instead of a month
  if (!month && (m = x.match(/過完年|過年|新年|春節|聖誕|暑假|寒假|中秋|清明/))) month = { 過完年: 3, 過年: 2, 新年: 2, 春節: 2, 聖誕: 12, 暑假: 7, 寒假: 1, 中秋: 9, 清明: 4 }[m[0]];
  // No date yet: ask roughly when, once. "唔知" or "隨便" searches without one.
  var anyTime = /唔知|未知|未定|隨便|是但|都得|冇所謂|any ?time|not sure|don'?t know/i.test(x) || /google|search|上網|搵下/i.test(x);
  if (!month && !anyTime && !ctx.askedWhen) {
    var ask = reply('想幾時去' + to + '呀?講個大概都得,例如三月,或者一月十號。', 'Asks roughly when she wants to fly to ' + to + '.', { pending: { kind: 'flightWhen', text: x } });
    ask.written = punctuate('想什麼時候去' + to + '呢?說個大概就行,例如三月,或者一月十日。');
    return ask;
  }
  if (month && month < now.getMonth() + 1 && year === now.getFullYear()) year++;
  var when = month ? zh(month) + '月' + (day ? zh(day) + '號' : '') : '', back = /來回|雙程|round ?trip/i.test(x), q = [from, '到', to, back ? '來回機票' : '機票', month ? year + '年' + month + '月' + (day ? day + '日' : '') : ''].filter(Boolean).join(' ').replace(/^到 /, '');
  var r = reply('好,幫你搵' + when + (from ? from : '') + '去' + to + '嘅' + (back ? '來回' : '') + '機票。', 'Searching Google for flights' + (from ? ' from ' + from : '') + ' to ' + to + (month ? ', ' + month + '/' + (day ? day + '/' : '') + year : '') + '.', { action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(q), recent: 'Google: ' + q } });
  r.sure = true;                 // no "video or Google?" for this
  r.written = punctuate('好,幫你找' + (month ? month + '月' + (day ? day + '日' : '') : '') + from + (from ? '到' : '去') + to + '的' + (back ? '來回' : '') + '機票。');
  return r;
}
