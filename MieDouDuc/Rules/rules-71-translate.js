// Translating for her
// ---------- "say it in English for me" ----------
// Apple translates from written Chinese, so her Cantonese is put into that first.
var PLAIN = [
  [/唔該晒?|多謝晒?/g, '謝謝'], [/唔好意思/g, '不好意思'], [/有冇/g, '有沒有'], [/係咪/g, '是不是'], [/可唔可以/g, '可不可以'], [/使唔使/g, '需不需要'], [/得唔得/g, '可以嗎'], [/識唔識/g, '會不會'], [/啱唔啱/g, '對不對'], [/好唔好/g, '好不好'], [/唔使/g, '不用'], [/唔要/g, '不要'], [/唔好/g, '不要'], [/唔係/g, '不是'], [/唔知/g, '不知道'], [/唔識/g, '不會'], [/唔同/g, '不一樣'], [/唔/g, '不'],
  [/邊度|邊處/g, '哪裡'], [/邊個|邊位/g, '誰'], [/邊(?=[條隻件間部架張班種])/g, '哪'], [/點解/g, '為什麼'], [/點樣/g, '怎麼'], [/幾時/g, '什麼時候'], [/幾多錢|幾錢|幾多蚊/g, '多少錢'], [/幾多/g, '多少'], [/幾耐/g, '多久'], [/乜嘢|乜野|咩嘢|咩|乜/g, '什麼'], [/點(?=[去用食做開])/g, '怎麼'],
  [/呢度/g, '這裡'], [/嗰度/g, '那裡'], [/呢個/g, '這個'], [/嗰個/g, '那個'], [/呢(?=[條隻件間部架張班種樣啲])/g, '這'], [/嗰(?=[條隻件間部架張班種樣啲])/g, '那'], [/啲/g, '些'], [/佢哋/g, '他們'], [/我哋/g, '我們'], [/你哋/g, '你們'], [/佢/g, '他'],
  [/洗手間|廁所/g, '洗手間'], [/而家|依家/g, '現在'], [/聽日/g, '明天'], [/今日/g, '今天'], [/尋日|琴日/g, '昨天'], [/朝早/g, '早上'], [/下晝/g, '下午'], [/夜晚/g, '晚上'], [/頭先/g, '剛才'], [/屋企/g, '家'], [/屋企人/g, '家人'],
  [/想要/g, '想要'], [/俾返|畀返/g, '還給'], [/(?:俾|畀)(?=我|你|他|佢)/g, '給'], [/俾|畀/g, '給'], [/攞/g, '拿'], [/搵/g, '找'], [/睇醫生/g, '看醫生'], [/睇/g, '看'], [/食藥/g, '吃藥'], [/食/g, '吃'], [/飲/g, '喝'], [/行路/g, '走路'], [/企/g, '站'], [/瞓覺/g, '睡覺'], [/瞓/g, '睡'], [/買餸/g, '買菜'], [/埋單/g, '結帳'], [/打包/g, '打包帶走'], [/凍(?=水|飲|茶|咖)/g, '冰'], [/好凍/g, '很冷'], [/大聲啲/g, '大聲一點'], [/慢慢講/g, '說慢一點'], [/講/g, '說'], [/識/g, '會'], [/嚟/g, '來'], [/返/g, '回'], [/喺/g, '在'], [/係/g, '是'], [/冇/g, '沒有'], [/咗/g, '了'], [/緊(?=$|[，。？嗎])/g, '著'], [/嘅/g, '的'], [/蚊/g, '塊錢'], [/㗎|喎|囉|啫|嘞|吖|喇|啦|咋|架(?=$|[？。])/g, ''], [/(?:呀|呢)(?=$|[？。，])/g, ''], [/晒/g, '了']
];
function plainChinese(text) { return PLAIN.reduce(function (s, p) { return s.replace(p[0], p[1]); }, String(text || '').trim()); }
// What she wants said, or '' when she only asked for the tool; null when it's something else.
// The asking itself ("can you help me translate") is for him, so it's cut off; only the rest gets translated.
var ASK_TRANSLATE = [
  /^(?:都都|喂|唔該晒?|請問?|麻煩你?|你|我想|我要|想|要|可唔可以|可不可以|可以|能不能|能|幫手|幫我|幫忙|幫|同我|俾我|將|把|呢句|這句話?|呢句嘢|[\s,，]){0,8}(?:翻譯|translate|譯|(?:講|說)(?=(?:做|成)?(?:英文|英語)))(?:一下|下|吓|返|呢句嘢?|這句話?|做|成|俾我聽|俾佢聽|給我|給他聽)*(?:英文|英語)?(?:得唔得|得嗎|好唔好|好嗎|可以嗎|可唔可以|嗎|嘛|呀|啊|吖|呢)*[\s,，:：。？?]*/,
  /^(?:(?:hey|hi|ok|okay|please|doudou)[, ]+)*(?:(?:can|could|would|will) you |i (?:want|need)(?: you)? to |i'?d like (?:you )?to )?(?:please )?(?:help(?: me)?(?: to| with)? )?(?:translate|translating|translation)(?: for me)?(?: (?:this|these words|the following))?(?: for me)?(?: (?:in)?to english)?(?:,? please)?[\s,:?.]*/i
];
// "how do you say 廁所 in English", 廁所英文點講, 英文點講廁所, 我想退貨點講, "receipt 係咩意思": only the words she asks about, else null.
var HOW_SAY = (function () {
  var P = "^(?:(?:hey|hi|ok|so|please|doudou|can you tell me|do you know|tell me|teach me|i want to know)[, ]+)*", L = '(?:english|chinese|cantonese|mandarin)', E = '(?:,? please)?$';
  var Z = '^(?:都都|唔該|請問|請|幫我|同我|我想知(?:道)?|我想問|你知唔知(?:道)?|你知道|教我|[\\s,，])*', G = '(?:英文|英語|中文|國語|廣東話|粵語|普通話|english|chinese)', Q = '(?:呀|啊|㗎|呢|嘅|的|喎|嗎|先|好|得唔得)*$';
  var H = '(?:應該|要)?(?:點樣?|怎麼樣?|怎樣|如何)(?:講|說|話|叫|讀|念)';
  return [
    P + "(?:how (?:do|can|would|should|to|did|does)?(?: ?(?:you|i|we))?(?: to)? ?say|what(?:'s| is| do you call| do they call)(?: the word for)?|say|tell (?:him|her|them)|ask (?:him|her|them)) (.+?),? (?:in|into|using) " + L + E,
    P + "(?:how (?:do|can|would|should|to|did|does)?(?: ?(?:you|i|we))?(?: to)? ?say) (.+?)(?: " + L + ')?' + E,
    P + "what(?:'s| is) the " + L + " (?:word |name )?(?:for|of) (.+?)" + E,
    P + 'what (?:does|do) (.+?) mean(?: in ' + L + ')?' + E,
    P + '(?:say|tell (?:him|her|them)(?: that)?|ask (?:him|her|them)) ([一-鿿].*?)' + E,
    '^([一-鿿].*?) (?:in|into|to) ' + L + E,
    Z + '(?:點樣?|怎麼樣?|怎樣|如何)(?:可以)?(?:用)? ?' + G + ' ?(?:講|說|話|表達|問|同佢講|跟他說) ?(.+?)' + Q,
    Z + '(?:用)? ?' + G + ' ?' + H + ' ?(.+?)' + Q,
    Z + '(?:用)? ?' + G + ' ?(?:講|說) ?(.+?)' + Q,
    Z + '(.+?)(?:嘅|的)?(?:用)? ?' + G + '(?:字)? ?(?:係|是)?(?:' + H + '|(?:係|是)?(?:咩|乜嘢?|什麼)|叫(?:做)?(?:咩|乜嘢?|什麼))(?:名|字)?' + Q,
    Z + '(?:用)? ?' + G + ' ?(.+?) ?' + H + Q,
    Z + '(.+?)(?:叫(?:做)?|係|是)(?:咩|乜嘢?|什麼) ?' + G + Q,
    Z + '(?:講|說)?(.+?)(?:嘅|的)? ?' + G + Q,
    Z + H + ' ?(.+?)' + Q,
    Z + '(.+?)(?:用)? ?' + H + Q,
    Z + "([a-z][a-z' -]*?) ?(?:嘅|的)?(?:(?:係|是|即係|即是)?(?:咩|乜嘢?|什麼)(?:意思|嚟㗎?|來的)?|點解|解(?:做)?(?:咩|乜)|係咩解)" + Q
  ].map(function (x) { return new RegExp(x, 'i'); });
})();
function howSay(text) {
  var t = String(text || '').replace(/[，。？！,.?!]+$/g, '').replace(/[’‘]/g, "'").trim(), m, x;
  if (!t || t.length > 120 || CAMERA.test(t)) return null;
  for (var i = 0; i < HOW_SAY.length; i++) {
    if (!(m = t.match(HOW_SAY[i]))) continue;
    x = m[1].replace(/^[「『"'：:\s]+|[」』"'\s]+$/g, '').replace(/^(?:the word |個字|個詞)/i, '').trim();
    if (!x || /^(?:我|你|佢|他|她|人|你哋|我哋|人哋|大家|點樣?|應該|it|them|him|her|you|i|up|hi to|goodbye to)$/i.test(x)) return null;
    if (POINTING.test(x) || /^(?:呢|這|嗰|那)(?:個|句|樣|隻|件|啲|些)?$/.test(x)) return '';
    // "廁所英文" yes; 學英文, 講英文, "news in Chinese" no
    if (i === 12 && (x.length > 12 || /學|識|講|說|聽|睇|讀|寫|譯|轉|用|開|關|英文|課|老師|^(?:我|你|佢)|新聞|電影|歌|片|小說|報紙|餐牌|字幕/.test(x))) return null;
    if (i === 14 && /^(?:醫生|佢|老師|新聞|天氣|報紙|電視)/.test(x) && x.length < 5) return null;
    if (i === 15 && /^(?:youtube|google|uber|wechat|whatsapp|facetime|costco|bus|subway)$/i.test(x)) return null;
    return x;
  }
  return null;
}
function sayWhat(text) {
  var t = String(text || '').replace(/[，。？！,.?!]+$/g, '').trim(), m;
  if (CAMERA.test(t)) return null;
  var how = howSay(t);
  if (how !== null) return how;
  if (/^(?:呢|這|嗰|那)(?:句|個字|啲字|些字|段)(?:話|嘢|英文)?(?:係|是)?(?:咩|乜|什麼|點)(?:嘢)?意思(?:呀|啊)?$|^what (?:does|do) (?:this|that|it|these)(?: (?:phrase|sentence|words?|text))? mean$|^what(?:'s| is) (?:this|that) in (?:chinese|english)$/i.test(t)) return '';
  for (var a = 0; a < ASK_TRANSLATE.length; a++) if ((m = t.match(ASK_TRANSLATE[a])) && m[0]) {
    var rest = t.slice(m[0].length).replace(/ (?:in|to|into) english$/i, '').replace(/[\s,，]*(?:用|做|成)?(?:英文|英語)(?:點樣?講|怎麼說)?$/, '').replace(/[\s,，]*(?:點樣?講|怎麼說)$/, '').trim();
    return /^(?:我)?(?:講|說)?(?:嘅|的)?(?:嘢|話|東西)?$/.test(rest) || POINTING.test(rest) ? '' : rest;
  }
  if (/^(?:幫我|唔該|我想|我要|可唔可以)*(?:用|講|說|識|翻譯做?|譯做?)?(?:英文|英語|english)(?:講|說|話|點講|怎麼說|翻譯)?(?:嘢|話)?(?:俾人聽)?$|^(?:幫我|唔該)?(?:翻譯|translate)$/i.test(t)) return '';
  if ((m = t.match(/^(?:幫我|唔該|你|請)*(?:用(?:英文|英語)(?:同(?:佢|人|佢哋)|跟(?:他|人))?(?:講|話|說|問)(?:俾(?:佢|人)(?:聽|知))?|(?:翻譯|譯)(?:做|成)?(?:英文|英語)?|(?:同|跟)(?:佢|人|他)用英文(?:講|說))[\s:,，：]*(.+)$/))) return m[1];
  if ((m = t.match(/^[「『"']?(.+?)[」』"']?\s*(?:用)?(?:英文|英語)(?:係)?(?:點樣?講|點樣?話|怎麼說|怎麼講|係咩|是什麼)$/))) return m[1];
  if ((m = t.match(/^(?:幫我|唔該|請)*(?:講|說)(?:做|成)?(?:英文|英語)[\s:,，：]*(.{2,})$/))) return m[1];
  if ((m = t.match(/^(.{2,}?)[\s,，。]*(?:幫我|唔該|請)+(?:翻譯|譯|講英文|說英文)(?:做英文|成英文|俾佢聽)?$/))) return m[1];
  if ((m = t.match(/^(?:幫我|唔該|請)+(?:話俾|話畀|告訴)(?:佢|他|她|人|佢哋|對方)(?:聽|知)?[\s:,，：]*(.{2,})$/))) return m[1];
  if ((m = t.match(/^(?:how do (?:i|you) say|translate) (.+?)(?: (?:in|to|into) english)?$/i))) return m[1];
  return null;
}
// "this phrase", 呢句, 啲字: she points at something; he can't hear what it is.
var POINTING = /^(?:(?:this|that|these|those|the|some|a|it|my)\s*)*(?:phrase|sentence|words?|text|writing|message|thing|one|part|line|paragraph)?s?$|^(?:呢|這|嗰|那|下|一|啲|些)*(?:句|個|張|啲|段|些|份|行|條)*(?:字|嘢|東西|文字|英文字?|句子|短信|訊息|信息)*$/i;
var OPEN_CAMERA = function () { return reply('好,影張相俾我睇。', 'Opening the camera.', { action: { type: 'camera' } }); };
function sayFor(words) {
  if (!words) return reply('你想譯啲咩呢?見到嘅字,撳「影相」。想講嘢,直接講中文。', 'Translate what? For something written, take a picture or pick a photo. To say something, just speak Chinese.', { pending: { kind: 'say' }, buttons: [{ label: '📷 影相', text: '影相' }, { label: '👂 聽對方講', text: '佢講咩' }] });
  return reply('等等,我譯做英文。', 'Translating.', { action: { type: 'say', text: words } });
}
// "I want to translate this" (我想翻譯呢個) is something she is showing him. Bare "translate", or "this phrase", still asks what.
var CAMERA = /(?:影|拍)(?:張|低|個)?(?:相|照).{0,6}(?:睇|譯|翻譯|知)|(?:睇|看|讀|譯|翻譯)(?:下|一下|吓)?(?:呢|這|張|個|份|啲|餐牌|菜單|成分|包裝).{0,8}(?:寫|係|是|咩|乜|什麼|字|餐牌|菜單|menu|成分|英文|包裝|招牌|牌|label)|(?:呢|這)(?:個|張|包|樽|盒|罐)?(?:嘢|東西)?(?:上面)?(?:寫|係|是)(?:咗|緊|嘅|的)?(?:啲)?(?:咩|乜|什麼)|^(?:幫我)?(?:睇|看|讀|譯|翻譯)?(?:下|一下|吓)?(?:個|張)?(?:餐牌|菜單|menu|成分表?)$|睇唔明.{0,4}(?:英文|字|餐牌)|有冇(?:花生|牛奶|味精|豬肉|麩質|海鮮).{0,4}(?:喺入面|成分)|拍照翻譯|影相翻譯|(?:張|份|封|幅|塊)(?:紙|信|單|相|圖|通知|牌|招牌)(?:上面?|度)?(?:寫|講|說).{0,3}(?:咩|乜|什麼)|(?:翻譯|譯)(?:下|一下|返)?(?:呢|這|嗰|那)?(?:張|幅|份|封|塊|個)?(?:相|照片|圖|截圖|紙|信|單|通知|招牌|牌)$|\b(?:read|translate|scan) (?:this|that|the|a|my|these) (?:menu|label|sign|letter|paper|page|photo|picture|screenshot|note|mail|bill|form|receipt|poster|package)|^(?:please |can you |could you )*(?:help me )?(?:read|scan) (?:this|that|it)(?: (?:for|to) me)?(?: please)?$|what does (?:this|it) say|^(?:都都|唔該|請|请|麻煩你|麻烦你|你|我|想|要|可唔可以|可不可以|可以|能不能|幫我|帮我|同我|[\s,，]){0,8}(?:翻譯|翻译|譯|translate)(?:一下|下|吓)?(?:呢個|呢样|呢樣嘢?|呢啲|呢張|這個|这个|這些|这些|\s*this)[呀啊吖嘛。!！?？\s]*$|^(?:(?:hey|ok|okay|please|doudou)[, ]+)*(?:(?:can|could|would) you |i (?:want|need)(?: you)? to |i'?d like (?:you )?to )?(?:please )?(?:help me (?:to )?)?translate (?:this|that)(?: (?:one|thing))?(?: for me)?(?:,? please)?[.?!]?$/i;
