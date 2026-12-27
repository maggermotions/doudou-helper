// Tidying up what the phone heard: Mandarin, Chinglish
// The "brain": turns what Mom said (Cantonese text) into one action.
// Pure logic, no iPhone code, so it can be tested anywhere: node tests/run.js
//
// think(text, ctx) -> { say, en, action, pending, buttons }
//   say      what the app says aloud (Cantonese)
//   en       the same thing in English, for the family test screen
//   action   what the iPhone should do (see Actions.swift), or null
//   pending  a question waiting for an answer; passed back in on the next call
//   buttons  big on-screen answers: [{ label, text }]
//
// ctx: { now (ms), pending, alarms, tasks, howtos, home }

var DIGITS = { '零': 0, '〇': 0, '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
var WEEK_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var N = '(?:\\d+|[零〇一二兩三四五六七八九十廿]+)';

function num(s) {
  if (s == null || s === '') return null;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  s = s.replace(/^廿/, '二十');
  var m = s.match(/^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/);
  if (m) return (m[1] ? DIGITS[m[1]] : 1) * 10 + (m[2] ? DIGITS[m[2]] : 0);
  m = s.match(/^[零〇]?([零〇一二兩三四五六七八九])$/);
  return m ? DIGITS[m[1]] : null;
}

function zh(n) {
  if (n < 10) return '零一二三四五六七八九'[n];
  var t = Math.floor(n / 10), o = n % 10;
  return (t > 1 ? '零一二三四五六七八九'[t] : '') + '十' + (o ? '零一二三四五六七八九'[o] : '');
}

// Tidy up the different ways speech recognition writes the same thing.
function clean(text) {
  return String(text || '')
    .replace(/[\uFF0C\u3002\uFF1F\uFF01\u3001\uFF1B]/g, ' ').replace(/\uFF1A/g, ':')
    .replace(/[,。!?、,!?;;]/g, ' ')
    .replace(/:/g, ':')
    // "um" sounds, unless that's all she said (嗯 alone means yes)
    .replace(/(?:嗯|呃|即係)+(?=.{2})/g, '')
    // "七點,唔係,八點": keep only the corrected time
    .replace(/(?:[\d零〇一二兩三四五六七八九十]+點(?:鐘|半|正|[一二三四五六七八九十]+分?)?|\d{1,2}:\d{2}) *(?:唔係|唔啱|錯咗?)(?:呀|啊|喇)? *(?:係|應該係)?(?=(?:朝早|下晝|夜晚|晏晝|中午)?(?:[\d一二兩三四五六七八九十]+點|\d{1,2}:))/g, '')
    .replace(/^(唔?)系/, '$1係')
    .replace(/點鍾/g, '點鐘').replace(/鬧鍾/g, '鬧鐘').replace(/分鍾/g, '分鐘').replace(/個鍾/g, '個鐘')
    .replace(/[較校教]鬧鐘/g, '較鬧鐘')
    .replace(/的(?!士)/g, '嘅').replace(/什麼|甚麼|乜嘢|咩嘢|乜野/g, '咩')
    .replace(/怎麼樣|怎麼|怎樣|點樣/g, '點樣')
    .replace(/明天/g, '聽日').replace(/後天/g, '後日').replace(/今天/g, '今日')
    .replace(/現在|宜家|依家|而家/g, '而家')
    .replace(/(\d)\s+(?=[點:個分])/g, '$1')
    .replace(/\s+/g, ' ').trim()
    // "check下" (check ha, "have a check") is her 睇下: the English verb in a Cantonese sentence.
    .replace(/\bche(?:ck|k) ?(?:一 ?che(?:ck|k)\b|下|吓|ha(?![a-z]))/gi, '睇下')
    // A topic with only "have a look" beside it asks the plain question about that topic.
    .replace(/^(?:幫我|唔該)?(?:睇下(匯率|地鐵|藥|幾點)|(匯率|地鐵|藥|幾點)睇下)$/, function (all, a, b) { return { '匯率': '匯率幾多', '地鐵': '地鐵有冇事', '藥': '我嘅藥', '幾點': '而家幾點' }[a || b]; })
    // His name comes out as other doubled words that sound alike (刀刀, "knife knife"). Only where she would be calling him.
    .replace(/^((?:喂|hey) ?)?(?:刀刀|叨叨|多多|到到|豆豆|兜兜|倒倒|道道|逗逗|斗斗|d(?:o|ou|oh) ?d(?:o|ou|oh)(?![a-z]))(?!謝|谢|指教|少)/i, '$1都都')
    .replace(/(多謝|多谢|謝謝|谢谢|唔該|唔该|你好|早晨|早唞|拜拜) ?(?:刀刀|叨叨|多多|到到|豆豆|兜兜|倒倒|道道|逗逗|斗斗)$/, '$1都都')
    .replace(/^(?:喂 ?)?都都(?:呀|啊)? ?(?=.)/, '')          // "都都,聽朝七點…": calling him by name
    .replace(/^(?:喂 ?)?咩都得(?:呀|啊|[,，、 ])\s*(?=.)/, '')           // and by his full name, only when something follows: "咩都得，今日天氣點"
    // Fillers that carry no meaning, in English, Cantonese and Mandarin. Never the whole sentence: 嗯 alone means yes.
    .replace(/(^| )(?:um+|uh+|erm*|hmm+)(?= |$)/gi, '$1').replace(/\s+/g, ' ').trim()
    .replace(/^(?:嗱|咁呢?|那個|那个|就是|就係) (?=.{2})/, '')          // a "well..." at the start, said with a pause
    .replace(/([\u4e00-\u9fffA-Za-z0-9]) ?(?:呀|啊|喎|啦|喇|嗱|吖|哦|咯|囉|啰)+$/, '$1');   // particles at the very end
}

// Speech arrives in traditional characters, but saved lists and how-tos may be simplified.
// Compare both in simplified. The iPhone supplies toSimplified (see Brain.swift).
function fold(x) { return typeof toSimplified === 'function' ? toSimplified(String(x)) : String(x); }
function has(text, part) { return fold(text).indexOf(fold(part)) >= 0; }

// ---------- Mandarin ----------
// She may mix the two, even in one sentence, so Mandarin wording is always accepted: it is turned
// into the Cantonese the rules below expect. The family setting only decides how DouDou answers.

var FROM_MANDARIN = [
  [/^(?:對|對的|對了|對啊|對呀|是|是的|是啊|沒錯|沒問題|行|好的|好啊)$/, '啱'],
  [/^(?:不對|不是|不行|不好|錯了|不要)$/, '唔啱'], [/^(?:算了|不用了|不要了|沒事)$/, '算啦'],
  [/明天早上|明天早晨|明早/g, '聽朝'], [/明天晚上|明晚/g, '聽晚'], [/今早/g, '今朝'], [/大後天/g, '大後日'],
  [/(?:設置|設定|設|定|上)(?:一)?個?鬧鐘/g, '較鬧鐘'], [/[周週](?=[一二三四五六日天])/g, '星期'],
  [/不是|不對/g, '唔係'], [/^唔係[ ,]*是/, '唔係 係'], [/^是(?=.*[點:])/, '係'],
  [/找(?=一下|附近|最近|加油|個|間|家)/g, '搵'], [/^(?:幫我)?(?:上網)?找/, '上網搵'], [/需要什麼材料|要什麼材料/g, '要咩材料'], [/哪裡|哪裏|哪里|哪兒|哪/g, '邊度'], [/在(?=邊度)/g, '喺'], [/怎麼走/g, '點樣去'],
  [/記一下|記下來|記下|寫下來|寫下|記住/g, '記低'], [/吃了/g, '食咗'], [/(買|做|交|洗|寄|打)了/g, '$1咗'],
  [/弄好了?|做好了?|搞定了?|完成了/g, '搞掂'], [/刪掉/g, '刪除'], [/關掉/g, '熄'], [/不要|不用/g, '唔要'],
  [/有沒有/g, '有冇'], [/沒有/g, '冇'], [/幾點了/g, '幾點'], [/再來(?:一次|一遍)?/g, '再嚟一次'], [/剛才|剛剛/g, '頭先'], [/(頭先|上次)(?:的)?那個/g, '$1嗰個'], [/再說一遍|再說一次|再說/g, '再講'],
  [/你(?:會|能)做什麼/g, '你識做咩'], [/吸塵器/g, '吸塵機']
];
// English words she drops into Chinese: "搭 bus 去 Flushing", "cancel 個 alarm". A word that is part of
// a longer English name ("Port Authority Bus Terminal") is left alone.
var FROM_ENGLISH = [
  ['alarm change', '鬧鐘改'], ['bus stop', '巴士站'], ['bus', '巴士'], ['subway|train|metro', '地鐵'], ['drive|driving', '揸車'], ['walk', '行路'],
  ['gas station|gas', '油站'], ['shopping list|to[ -]?do list|to[ -]?do|check ?list|list', '清單'],
  ['cancel|delete', '取消'], ['change', '改'], ['remind|reminder', '提'], ['note', '記'], ['alarm', '鬧鐘'],
  ['search', '搵'], ['open', '開'], ['(?:i (?:want to|wanna|need to) |how (?:do|can) i |can you |please )?(?:(?:take|bring) me home|go(?:ing)? home|get home)', '返屋企'], ['call (?:an? )?(?:taxi|cab|uber)', '叫的士'], ['taxi|cab', '的士'], ['home', '屋企'], ['next', '下一步'], ['repeat|again', '再講'], ['help', '你識做咩']
].map(function (p) { return [new RegExp('(^|[^A-Za-z ]|[^A-Za-z] ) ?(?:' + p[0] + ')(?: ?(?=[^A-Za-z ])|(?= ?$))', 'gi'), p[1]]; });
function fromEnglish(text) {
  // Twice, because neighbouring words share the space between them.
  for (var i = 0; i < 2; i++) text = FROM_ENGLISH.reduce(function (s, p) { return s.replace(p[0], function (all, before) { return before.trim() + p[1]; }); }, text);
  return text.replace(/提(?=聽|明|今|後|下)/g, '提我').replace(/記低低/g, '記低').replace(/記(?=買|要|交|打)/g, '記低');
}

// ---------- Chinglish: English words inside a Chinese sentence ----------
// A word is swapped only when it stands alone among Chinese, so names like "Today Show" or "Rite Aid" stay as they are.
// These are always swapped, because guessing them wrong matters: days, times, medicine, emergencies.
var MIX_ALWAYS = [["(?:can ?not|can'?t|cannot|hard to) breathe?", '唞唔到氣'], ['send money|wire money|transfer money', '過錢'], ['owes?', '欠'], ['money', '錢'], ['wake ?up call|morning call', '叫我起身'], ['one', '1'], ['two', '2'], ['three', '3'], ['four', '4'], ['five', '5'], ['six', '6'], ['seven', '7'], ['eight', '8'], ['nine', '9'], ['ten', '10'], ['in english', '英文'], ['tomorrow|tmr|tmrw', '聽日'], ['today', '今日'], ['tonight', '今晚'], ['every ?day|daily', '每日'], ['every week|weekly', '每個星期'], ['every month|monthly', '每個月'], ['next week', '下個星期'], ['morning', '朝早'], ['afternoon', '下晝'], ['evening|night', '夜晚'],
  ['mondays?', '星期一'], ['tuesdays?', '星期二'], ['wednesdays?', '星期三'], ['thursdays?', '星期四'], ['fridays?', '星期五'], ['saturdays?', '星期六'], ['sundays?', '星期日'],
  ['medicines?|medications?|meds?|pills?', '藥'], ['degrees?|temperature', '度'], ['chest', '胸口'], ['heart', '心口'], ['breathe?', '呼吸'], ['fell|fall(?: down)?', '跌親'], ['faint(?:ed)?', '暈低'], ['bleed(?:ing)?', '流好多血'], ['pain(?:ful)?|hurts?', '痛']];
// These only when he would otherwise give up.
var MIX_LAST = [['lost', '蕩失路'], ['skip', '跳過'], ['exchange|convert', '兌'], ['ok(?:ay)?', '好'], ['labels?|ingredients?', '成分'], ['insurance', '保險'], ['rent', '租'], ['add|put|write(?: down)?|note', '記低'], ['buy|get', '買'], ['pay', '交'], ['check|see|show|look', '睇'], ['find|look for', '搵'], ['nearest|closest', '最近嘅'], ['near ?by|near me', '附近'], ['arrived?|coming|comes?|here', '到'], ['play|listen(?: to)?', '聽'], ['watch', '睇'], ['music|songs?', '音樂'], ['wake(?: up)?', '叫醒'],
  ['take(?= ?我| ?佢)|bring', '帶'], ['take', '影'], ['photos?|pictures?|pics?', '相'], ['translate|translation', '翻譯'], ['thank you|thanks?|thx', '多謝'], ['hello|hi|hey', '你好'], ['good morning', '早晨'], ['what time', '幾點'], ['cold', '凍'], ['hot', '熱'], ['rain(?:ing|y)?', '落雨'], ['snow(?:ing)?', '落雪'], ['umbrella', '遮'], ['weather', '天氣'],
  ['forget|forgot', '唔記得'], ['remember', '記得'], ['cook', '煮'], ['make', '整'], ['fix|repair', '整'], ['use', '用'], ['go(?: to)?', '去'], ['turn off|stop', '熄'], ['turn on', '開'], ['appointments?|appt', '約'], ['finish(?:ed)?|done', '做完'], ['bought', '買咗'], ['news', '新聞'], ['delay(?:s|ed)?', '延誤'], ['tips?', '貼士'], ['off', '折'], ['dollars?|bucks?', '蚊'], ['minutes?|mins?', '分鐘'], ['hours?', '個鐘'], ['o.?clock', '點'], ['big(?:ger)?|large(?:r)?', '大'], ['small(?:er)?', '細'], ['sum', '條數'], ['send', '寄'], ['when', '幾時'], ['where', '邊度'], ['how much', '幾多錢'], ['how(?: to)?', '點樣']];
function mixRules(list) { return list.map(function (p) { return [new RegExp("(^|[^A-Za-z' ]|[^A-Za-z'] +)(?:" + p[0] + ")(?= *[^A-Za-z' ]| *$)", 'gi'), p[1]]; }); }
var MIX1 = mixRules(MIX_ALWAYS), MIX2 = mixRules(MIX_LAST);
function isMixed(text) { return /[A-Za-z]{2}/.test(text) && /[一-鿿]/.test(text); }
function swapWords(text, rules) {
  text = String(text);
  for (var i = 0; i < 2; i++) rules.forEach(function (p) { text = text.replace(p[0], function (all, before) { return before.trim() + p[1]; }); });
  return text.replace(/([一-鿿]) +(?=[一-鿿])/g, '$1');
}

function fromMandarin(text) {
  return FROM_MANDARIN.reduce(function (s, p) { return s.replace(p[0], p[1]); }, String(text || '').replace(/[\uFF0C\u3002\uFF1F\uFF01]/g, ' ').trim());
}

// Longest first. Written with ordinary commas; spoken() puts in the Chinese ones.
var TO_MANDARIN = [
  ['撳返嗰次,就可以記低。', '按一下那一次,就可以記下來。'], ['講藥名,同幾點食。或者打字都得。', '說藥名,和幾點吃。也可以打字。'], ['我聽唔清楚。講藥名,同幾點食。', '我沒聽清楚。說藥名,和幾點吃。'], ['啱就撳保存。', '對就按保存。'], ['未有藥名', '還沒有藥名'],
  ['呢度係過去七日嘅食藥記錄。', '這是過去七天的吃藥記錄。'], ['呢度係你嘅藥。', '這是你的藥。'], ['今日冇要食嘅藥。', '今天沒有要吃的藥。'], ['唔好食多咗。', '不要多吃。'],
  ['食咗喇', '吃了'], ['跳過咗', '跳過了'], ['仲未記錄', '還沒有記錄'], ['睇鬧鐘', '看鬧鐘'], ['飯後食', '飯後吃'], ['空腹食', '空腹吃'], ['飲多啲水', '多喝水'], ['唔好飲酒', '不要喝酒'], ['唔好食西柚', '不要吃西柚'],
  ['想刪除邊一樣呢?', '想刪掉哪一樣呢?'], ['刪除咗喇。', '刪掉了。'], ['刪除「', '刪掉「'], ['睇清單', '看清單'],
  ['等等,我睇下嗰度幾點。', '等一下,我看看那裡幾點。'],
  ['找返 ', '找回 '],
  ['你想講咩?講中文,我幫你變做英文。', '你想說什麼?說中文,我幫你變成英文。'], ['等等,我譯做英文。', '等一下,我翻成英文。'], ['好,影張相俾我睇。', '好,拍張照片給我看。'],
  ['好,幫你搵附近嘅油站。', '好,幫你找附近的加油站。'],
  ['好,撳一下確認就打。', '好,按一下確認就打。'], ['撳返嗰個提醒,就可以改或者刪。藥本身停唔停,問咗醫生先。', '按那個提醒,就可以改或者刪。藥本身停不停,先問醫生。'],
  ['唔使食嗰隻,撳一下就可以刪咗個提醒。', '不用吃的那種,按一下就可以刪掉提醒。'], ['我未識得每隔幾個鐘或者隔日提你。問下藥劑師每日幾點食,再話俾我聽。', '我還不會每隔幾個小時或者隔天提醒你。請問藥劑師每天幾點吃,再告訴我。'],
  ['即刻出去,唔好搭𨋢。出到去打九一一!', '馬上出去,不要坐電梯。出去以後打九一一!'], ['去安全嘅地方,即刻打九一一!', '去安全的地方,馬上打九一一!'], ['即刻坐低。如果好辛苦,或者越嚟越差,就打九一一!', '馬上坐下。如果很辛苦,或者越來越差,就打九一一!'], ['即刻打九一一!講清楚你喺邊度。', '馬上打九一一!說清楚你在哪裡。'], ['小心,可能係呃人!唔好過錢,唔好講密碼,唔好撳條 link。收線先。', '小心,可能是騙人!不要轉錢,不要說密碼,不要按連結。先掛電話。'],
  ['要用呢啲。屋企有嘅,撳一下就去掉。', '要用這些。家裡有的,按一下就去掉。'], ['你想睇邊條地鐵線?例如七號線。', '你想看哪條地鐵線?例如七號線。'], ['等等,我睇下地鐵。', '等一下,我看看地鐵。'],
  ['等等,我睇下之後嗰班。', '等一下,我看看之後那班。'], ['等等,我睇下附近其他站。', '等一下,我看看附近其他站。'], ['好,加咗落清單。', '好,加到清單了。'], ['好,開地圖。', '好,打開地圖。'],
  ['啲字已經最大喇。', '字已經最大了。'], ['啲字已經最細喇。', '字已經最小了。'], ['好,啲字大咗喇。', '好,字變大了。'], ['好,啲字細咗喇。', '好,字變小了。'],
  ['想我幾時提你呢?', '想我什麼時候提醒你呢?'], ['幾點提你呢?', '幾點提醒你呢?'], ['淨係提一次,定係要重複?', '只提醒一次,還是要重複?'], ['好,淨係提一次。', '好,只提醒一次。'], ['好,唔提你。已經記低咗。', '好,不提醒。已經記下了。'], ['好。已經記低咗。', '好。已經記下了。'], ['每日,每個星期,定係每個月?', '每天,每個星期,還是每個月?'], ['唔使提', '不用提醒'], ['⏰ 自己揀', '⏰ 自己選'],
  ['正提你', '整提醒你'], ['半提你', '半提醒你'], ['分提你', '分提醒你'], ['你好!想我幫你做咩呢?', '你好!想我幫你做什麼呢?'], ['唔使客氣!', '不客氣!'], ['多謝讚賞!', '謝謝誇獎!'], ['好,開 Google Maps 搵 ', '好,打開 Google Maps 找 '], ['嘅地址係 ', '的地址是 '], ['好,收藏咗。', '好,收藏了。'], ['你想睇片,定係睇食譜呢?', '你想看影片,還是看食譜?'], ['睇片', '看影片'], ['上 Google 睇', '上 Google 看'], ['要買咩', '要買什麼'], ['喺電話簿揀', '從電話簿選'], ['好,喺電話簿揀返個人。', '好,從電話簿選一個人。'], ['喺電話簿冇地址。講或者打個地址俾我,我會記住。', '在電話簿裡沒有地址。把地址告訴我,或者打字,我會記住。'], ['嘅地址。講或者打個地址俾我,我會記住。', '的地址。把地址告訴我,或者打字,我會記住。'], ['你想點去呢?', '你想怎麼去?'], ['你想睇 YouTube 片,定係上 Google 搵呢?', '你想看 YouTube 影片,還是上 Google 找?'], ['睇 YouTube 片', '看 YouTube 影片'], ['你想譯啲咩呢?見到嘅字,撳「影相」。想講嘢,直接講中文。', '你想翻譯什麼?看到的字,按「拍照」。想說話,直接說中文。'], ['影相', '拍照'], ['好,打俾', '好,打給'], ['。撳一下確認就打。', '。按一下確認就撥打。'], ['你想打俾邊個呢?', '你想打給誰?'], ['。打俾邊個呢?', '。打給哪一個?'], ['嘅電話號碼。喺電話簿揀返個人,我會記住。', '的電話號碼。從電話簿選這個人,我會記住。'], ['好。再講一次個名,或者喺電話簿揀。', '好。再說一次名字,或者從電話簿選。'], ['。提你做咩呢?', '。要提醒你做什麼?'], ['呢七日', '這七天'], ['今日仲有藥未食。', '今天還有藥沒吃。'], ['。清單上面仲有', '。清單上還有'], ['樣嘢。', '件事。'], ['嗰日冇嘢要做。', '那天沒有事要做。'], ['冇嘢要做。', '沒有要做的事。'], ['樣嘢,啱唔啱?', '件事,對嗎?'], ['全部刪除咗喇。', '全部刪除了。'], ['睇農曆', '看農曆'], ['係呀,今日係', '對,今天是'], ['唔係,今日係', '不是,今天是'], ['日就係', '天就是'], ['呢啲我都得!撳一下,或者照住講。', '這些我都會!按一下,或者照著說。'], ['你識做咩', '你會做什麼'], ['再講一次俾我聽呀。', '請再說一次。'], ['唔好意思,我聽錯咗。', '不好意思,我聽錯了。'], ['🎤 再講一次', '🎤 再說一次'], ['影相睇字', '拍照看字'], ['打俾屋企人', '打給家人'], ['以後都唔使', '以後都不用'], ['部電話喺你手度呀!', '電話就在你手上呀!'], ['你記低過:', '你記過:'], ['我冇記錄喎。慢慢諗下,最後喺邊度用過佢。下次話我知「記低鎖匙喺抽屜」,我就幫你記住。', '我沒有記錄。慢慢想一想,最後在哪裡用過它。下次告訴我「記下鑰匙在抽屜」,我就幫你記住。'], ['你邊度唔舒服呀?如果好辛苦,即刻打九一一。', '你哪裡不舒服?如果很難受,馬上打九一一。'], ['坐低休息下。如果好辛苦,或者越嚟越差,即刻打九一一。', '坐下休息一下。如果很難受,或者越來越差,馬上打九一一。'], ['有咩唔妥就話我知。', '有什麼不舒服就告訴我。'], ['今日嗰個已經響過喇。', '今天那個已經響過了。'], ['冇鬧鐘會響。', '沒有鬧鐘會響。'], ['本身已經唔會響。', '本來就不會響。'], ['唔響,之後照舊。', '不響,之後照舊。'], ['唔響。之後照舊。', '不響。之後照舊。'], ['淨係', '只有'], ['唔響', '不響'], ['我冇你今日食藥嘅記錄,所以唔知你食咗未。', '我沒有你今天吃藥的記錄,所以不知道你吃了沒有。'], ['清單上面仲有:', '清單上還有:'], ['未剔。', '還沒打勾。'], ['食藥鬧鐘:', '吃藥鬧鐘:'], ['清單上面冇寫。你想我記低嘅話,話我知係幾時。', '清單上沒有寫。想讓我記下的話,告訴我是什麼時候。'], ['冇寫時間', '沒寫時間'], ['停咗計時喇。', '計時停了。'], ['而家冇計緊時。', '現在沒有在計時。'], ['計幾耐呢?', '計時多久呢?'], ['計時最長係一日。更耐嘅話,講日子同時間,我幫你較鬧鐘。', '計時最長一天。更久的話,說日子和時間,我幫你設鬧鐘。'], ['個半鐘', '個半小時'], ['初一同十五', '初一和十五'], ['你想飛去邊度呢?', '你想飛去哪裡呢?'], ['呢樣我仲未識。', '這個我還不會。'], ['你可以問我第二樣嘢。', '你可以問我別的事。'], ['等等,我睇下。', '等一下,我看看。'], ['個計時一直行緊。', '計時一直在走。'], ['暫停咗。想繼續就話我知。', '暫停了。想繼續就告訴我。'], ['已經暫停緊。', '已經暫停了。'], ['等等,我搵下。', '等等,我找一下。'], ['都唔係', '都不是'], ['你係咪想去呢度呢?', '你是想去這裡嗎?'], ['。係咪呢個人呢?', '。是不是這個人?'], ['係咪呢個人呢?', '是不是這個人?'], ['嘅地址。你想去邊個屋企呢?', '的地址。你想去誰的家?'], ['附近有呢幾間。想去邊間就撳邊間。', '附近有這幾家。想去哪家就按哪家。'], ['附近有呢一間。想去邊間就撳邊間。', '附近有這一家。想去就按它。'], ['喺地圖睇', '在地圖上看'], ['你想去邊一個呢?', '你想去哪一個?'], ['好。你再講一次個名,或者講條街名。', '好。請再說一次名字,或者說街名。'], ['好,開 Apple Maps。', '好,打開 Apple Maps。'], ['等等,我睇下 Contacts。', '等一下,我看看 Contacts。'], ['嘅地址。講條街名俾我聽,或者喺 Contacts 加返個地址。', '的地址。請說街名,或者在 Contacts 加上地址。'], ['我搵唔到', '我找不到'], ['🗺️ 點去', '🗺️ 怎麼去'], ['你係咪想講:', '你是不是想說:'], ['好。換個講法,再講一次。', '好。請換個說法,再說一次。'], ['👂 聽對方講', '👂 聽對方說'], ['改咗做', '改成了'], ['好,冇改到任何嘢。你可以撳個掣再講過。', '好,什麼都沒有改。你可以按一下按鈕再說一次。'], ['好,冇改到任何嘢。', '好,什麼都沒有改。'], ['好,請對方講英文。', '好,請對方說英文。'], ['好,開地圖睇你喺邊。', '好,打開地圖看看你在哪裡。'], ['聽到你咁講,我好擔心你。你而家安唔安全?打九八八,有人會聽你講。如果有即時危險,打九一一。', '聽到你這樣說,我很擔心你。你現在安全嗎?打九八八,有人會聽你說。如果有立即的危險,打九一一。'], ['仲未搞掂。', '還沒弄好。'], ['拜拜!有嘢就撳個紅色掣。', '再見!有事就按紅色按鈕。'], ['我好好呀,多謝!想我幫你做咩呢?', '我很好,謝謝!想我幫你做什麼呢?'], ['我叫咩都得,你叫我都都就得。我係一隻山羊。', '我叫咩都得,你叫我都都就得。我是一隻山羊。'], ['撳電話左邊嘅音量掣,上面嗰個大聲啲。', '按手機左邊的音量鍵,上面那個大聲一點。'], ['呢樣我仲未識。換個講法,再問我一次。', '這個我還不會。請換個說法,再問我一次。'], ['揀返日期同時間。', '選一下日期和時間。'], ['設提醒時間', '設提醒時間'], ['等等,我睇下今日嘅匯率。', '等一下,我看看今天的匯率。'], ['換個講法,再講一次。', '請換個說法,再說一次。'], ['我好似聽唔明。要唔要搵救兵(AI)幫手?用 AI 嘅時候,請唔好講個人或者敏感嘅資料。', '我好像沒聽明白。要不要找救兵(AI)幫忙?用 AI 的時候,請不要說個人或敏感的資料。'], ['好,冇問題。你換個講法,再講一次。', '好,沒問題。你換個說法,再說一次。'], ['好!有需要再叫我。', '好!需要再叫我。'], ['好!我叫救兵嚟幫手。你慢慢講,我哋一齊諗。', '好!我叫救兵來幫忙。你慢慢說,我們一起想。'], ['對唔住呀,我再努力啲。你慢慢講,用你自己嘅講法,我會仔細啲聽。', '對不起,我再努力一點。你慢慢說,用你自己的說法,我會仔細聽。'], ['唔緊要,慢慢嚟。你想做咩,用你自己嘅講法講俾我聽,我會仔細啲聽。', '不要緊,慢慢來。你想做什麼,用你自己的說法告訴我,我會仔細聽。'],
  ['等等,我睇下天氣。', '等一下,我看看天氣。'], ['等等,我睇下架 bus。', '等一下,我看看 bus。'], ['等等,我睇下附近嘅 bus。', '等一下,我看看附近的 bus。'], ['我淨係睇到未來七日嘅天氣。', '我只能看到未來七天的天氣。'], ['你想搭 bus 去邊度呢?', '你想坐 bus 去哪裡呢?'],
  [' 幾時到。揀返你個站。', ' 什麼時候到。請選你的站。'], ['好,幫你睇 ', '好,幫你看 '], ['好,幫你搵附近嘅 bus 站。撳個站就見到幾時到。', '好,幫你找附近的 bus 站。按一下車站,就看到什麼時候到。'],
  ['你想喺 YouTube 睇咩呢?', '你想在 YouTube 看什麼呢?'], ['好,喺 YouTube 搵', '好,在 YouTube 找'], ['而家未有食藥提醒。', '現在還沒有吃藥提醒。'], ['每日幾點提你食藥呢?', '每天幾點提醒你吃藥呢?'],
  ['你嘅食藥時間:', '你的吃藥時間:'], ['加一個', '加一個'], ['記低一樣', '記下一件事'], ['等等,我睇下你嘅步數。', '等等,我看一下你的步數。'],
  ['你可以話:聽朝七點叫我起身。或者:記低買牛奶。或者:搭 bus 去唐人街。或者:點樣用吸塵機。', '你可以說:明天早上七點叫我起床。或者:記下買牛奶。或者:坐 bus 去唐人街。或者:怎麼用吸塵器。'],
  ['你可以話:聽朝七點叫我起身。', '你可以說:明天早上七點叫我起床。'],
  ['我未知道你屋企喺邊。講個地方名,再問我一次。', '我還不知道你家在哪裡。請說一個地方的名字,再問我一次。'],
  ['冇改到任何嘢。你可以撳個掣再講過。', '什麼都沒有改。你可以按一下按鈕再說一次。'],
  ['我聽唔到,再撳個掣講多次。', '我沒聽到,請再按一下按鈕說一次。'], ['我聽唔清楚。', '我沒聽清楚。'],
  ['唔好意思,我唔明。', '不好意思,我沒聽懂。'], ['即刻打九一一', '馬上打九一一'],
  ['係朝早定係夜晚呢?', '是早上還是晚上呢?'], ['嗰個時間已經過咗喇。你想改幾點呢?', '那個時間已經過了。你想改成幾點呢?'],
  ['你而家冇較到鬧鐘。', '你現在沒有設鬧鐘。'], ['搵唔到嗰個鬧鐘。', '找不到那個鬧鐘。'], ['係邊一個呢?', '是哪一個呢?'],
  ['取消咗喇。', '已經取消了。'], ['你想改做幾點呢?', '你想改成幾點呢?'], [',改做', ',改成'], ['改好喇,', '改好了,'],
  ['較鬧鐘,', '設鬧鐘,'], ['較好喇,', '設好了,'], ['呢個鬧鐘已經有喇,', '這個鬧鐘已經有了,'], ['你想我記低啲咩呢?', '你想我記下什麼呢?'], ['記低咗喇:', '記下了:'],
  ['清單上面冇嘢要做。', '清單上沒有要做的事。'], ['樣嘢要做:', '件事要做:'], [';仲有其他。', ';還有其他的。'],
  ['係邊一樣呢?', '是哪一件呢?'], ['好嘢,「', '太好了,「'], ['」剔咗喇。', '」完成了。'],
  ['你想搭 bus、subway,定係揸車呢?', '你想坐 bus、subway,還是開車呢?'], ['搭 bus', '坐 bus'], ['幫你搵點樣', '幫你找怎麼'], ['你想去邊度呢?', '你想去哪裡呢?'], ['睇清楚地址同價錢先好撳。', '看清楚地址和價錢再按。'], ['唔使驚。', '別怕。'], ['唔使開。講條數俾我聽就得,例如八十四加二十。', '不用打開。告訴我怎麼算就行,例如八十四加二十。'], ['貼士係', '小費是'], ['打完折係', '打折後是'], ['慳咗', '省了'], [' 嘅 ', ' 的 '], ['% 係', '% 是'], ['唔可以除以零。', '不能除以零。'], ['小心,可能係呃人!唔好過錢,唔好講密碼。收線先。', '小心,可能是騙人的!不要轉錢,不要說密碼。先掛電話。'],
  ['幫你上 Google 搵', '幫你上 Google 找'], ['上 Google 搵', '上 Google 找'], ['我識教你呢啲:', '我可以教你這些:'], ['你想學邊樣呢?', '你想學哪一樣呢?'], ['呢樣我仲未識。你可以問我第二樣嘢。', '這個我還不會。你可以問我別的事。'], ['或者 subway', '或者 subway'], ['你想搵啲咩呢?', '你想找什麼呢?'], ['幫你搵附近嘅', '幫你找附近的'], ['我喺 YouTube 搵片教你', '我在 YouTube 找視頻教你'],
  ['做完就得喇。', '做完就好了。'], ['做完喇,叻呀!', '做完了,真棒!'], ['叻呀!', '真棒!'], ['好,算喇。', '好,算了。'],
  ['啱唔啱?', '對不對?'], ['唔啱', '不對'], ['啱', '對'], ['搞掂', '做完了'], ['再講', '再說一次'],
  ['暫時未有嘢可以再嚟。', '暫時還沒有可以再來一次的。'], ['你想再嚟邊一個呢?', '你想再來哪一個呢?'], ['再開多次。', '再打開一次。'],
  ['返屋企', '回家'], ['食藥', '吃藥'], ['覆診', '複診'], ['睇醫生', '看醫生'], ['睇牙', '看牙'], ['買餸', '買菜'],
  ['今日係', '今天是'], [',而家', ',現在'], ['搭車', '坐車'], ['揸車', '開車'], ['行路', '走路'], ['去屋企', '回家'], ['屋企', '家'],
  ['聽日', '明天'], ['後日', '後天'], ['今日', '今天'], ['每日', '每天'], ['逢星期', '每個星期'], ['朝早', '早上'], ['下晝', '下午'],
  ['夜晚', '晚上'], ['點正', '點整'], [',同埋', ',還有'], ['個鐘之後', '個小時之後'], ['起身', '起床']
];
function punctuate(x) { return x.replace(/([\u4e00-\u9fff])([A-Za-z])/g, '$1 $2').replace(/([A-Za-z])([\u4e00-\u9fff])/g, '$1 $2').replace(/,/g, '\uFF0C').replace(/:/g, '\uFF1A').replace(/\?/g, '\uFF1F').replace(/!/g, '\uFF01').replace(/;/g, '\uFF1B'); }
function toMandarin(x) { return TO_MANDARIN.reduce(function (s, p) { return s.split(punctuate(p[0])).join(punctuate(p[1])); }, x); }

// American wording is the default; British swaps the day and month and a few words.
function british(x) {
  return x.replace(/\b(\d{1,2})\/(\d{1,2})\b/g, '$2/$1').replace(/(\d) AM\b/g, '$1 am').replace(/(\d) PM\b/g, '$1 pm')
    .replace(/\btransit\b/g, 'public transport').replace(/\bTransit\b/g, 'Public transport')
    .replace(/Checked off/g, 'Ticked off').replace(/buy groceries/g, 'do the food shopping');
}
