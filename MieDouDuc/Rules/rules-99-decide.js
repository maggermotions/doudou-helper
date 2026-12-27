// Deciding what she wants. Start reading here
// ---------- what kind of request is this? ----------

// She says she is lost for what to do, or that he got it wrong. Short sentences only, so a long request is never taken for this.
var CONFUSED = /^(?:我|都)?(?:真係|好|而家)?(?:唔知(?:道)?(?:點算|點做|做咩|講咩|說咩|點講|點樣好|點好|點樣|應該點)|唔識(?:點|做|用|講)|唔明|搞唔掂|搞唔明|好亂|亂晒|好混亂|冇頭緒|唔知好|唔知點)|你(?:搞|聽|做|講|理解)錯(?:咗|了|晒)?(?:喇|呀|啊)?|你(?:唔|不)明(?:我)?|唔係呢個|唔係咁|唔係我(?:想|要|講)|都唔啱|你(?:好似)?(?:唔|冇)(?:明|聽到)|^(?:i(?:'m| am) )?confused$|not what i (?:said|meant|want(?:ed)?)|^you(?:'re| are) wrong$|^i (?:don'?t|do not) (?:know|understand)(?: what to (?:do|say))?$/i;
// Short sentences about being wrong or lost, said in the many ways speech recognition writes them.
var CONFUSED_WIDE = /^(?:點解|为什么|點樣|點解你|你點解)?你?(?:仲|都|一啲都|一點都|完全|真係|根本|成日|次次)?(?:唔明白?|唔識|唔懂|冇聽明|聽唔明|聽唔到|唔聽|不明白?|不懂|不理解|听不懂|聽不懂|沒聽懂|没听懂)(?:呀|喇|啦|啊|嘅|喎|㗎|我|我意思|我講(?:咩|乜嘢)|我的意思|我说什么|我說什麼|我話咩|我講嘅|我講嘢|點解|嗎|吗)*$|^^(?:你|都|好似|次次|又|仲|真係)[^0-9]{0,6}(?:錯|错)(?:咗|晒|喇|了|呀|啦|啊)*$|^(?:你|都)?(?:搞|聽|听|答|講|说|說|弄|做|理解)(?:錯|错)(?:咗|晒|喇|了|呀|啦|啊)*$|^(?:你|都|我)?(?:唔啱|唔對|唔对|不對|不对|不是呢個|不是这个|聽唔明|听不懂|聽不懂|冇聽明|沒聽懂|没听懂|迷惑|糊塗|糊涂|混亂|混乱|不明白|不懂|睇唔明|看不懂|搞不懂)(?:呀|喇|啦|啊|嘅|了|晒|我講咩|我说什么|我說什麼)*$|^(?:錯|错|唔對|不對|不对)晒$|^(?:you(?:'re| are)?|it(?:'s| is)|that(?:'s| is)) ?(?:getting (?:it|that|this) wrong|got (?:it|that|this) wrong|wrong|not right|not correct|(?:so |very )?confusing)\b|^(?:you )?got (?:it|that) wrong|^(?:i(?:'m| am)|i feel) (?:so |very |really )?confused\b|^i (?:don'?t|do not|can'?t|cannot) (?:understand|get it|figure)|^you (?:don'?t|do not) (?:understand|get it)|^(?:no,? )?(?:that(?:'s| is) )?not (?:right|correct)$|^wrong$/i;
// "You're stupid": she is annoyed. He takes it kindly and the AI helps for her next few sentences.
var ANNOYED = /^(?:你|都都|你呢隻山羊)?(?:係|是)?(?:真係|真的|好|太|實在|都){0,2}(?:蠢|笨|傻|呆|白痴|白癡|低能|冇用|無用|没用|廢|废|垃圾|差勁|差劲|無腦|冇腦|無用|唔掂|唔叻|唔得)(?:嘅|的|呀|啊|喇|啦|了|咗|啦喎|蛋|仔|嘢|人|物|透|死|到|透頂)*$|^(?:你)?(?:係|是)?(?:個|个)?(?:笨蛋|白痴|白癡|傻瓜|廢物|废物|垃圾|蠢材|傻仔)$|^you(?:'re| are)? ?(?:so |very |really |too )?(?:stupid|dumb|useless|an idiot|idiot|bad|terrible|hopeless|rubbish|garbage|trash)$|^(?:stupid|dumb|useless|idiot)$/i;
// "Find the help army" (搵救兵): she asks him to bring in the AI.
var BACKUP = /^(?:都都|你)?(?:幫我|同我|快啲|快点|即刻|唔該|请|請|可唔可以|可不可以|不如|不如你)?(?:去)?(?:搵|找|叫|揾|请|請|召)(?:啲|些|个|個)?(?:救兵|救兵嚟|救兵來|救兵来|人幫手|人帮手|幫手|帮手|幫我|帮我|人幫我|人帮我|助手|ai|AI)(?:嚟|來|来|幫我|帮我|幫手|帮手|啦|喇|呀|啊|吧|過來|过来)*$|^(?:call|get|find) (?:the )?(?:backup|help|reinforcements|ai)$/i;
// She says she has the help she needed: the AI's extra help ends. 收兵 works at any time; the others only while the AI is helping.
var GOT_IT = /^(?:好|好喇|好啦|啱|咁)?(?:呀|喇|啦)?(?:搞掂|得|夠|明白|明|識|冇事|解決|好晒|可以)(?:咗|晒)?(?:喇|啦|呀|啊|囉|嘞)*(?:多謝|唔該|謝謝)?$|^(?:我)?(?:已經)?(?:搞掂|明白|明|識|得|夠|解決|知道|知)(?:咗|晒|道)?(?:喇|啦|呀|啊|囉)*$|^(?:唔使|不用|唔需要)(?:再)?(?:幫手|AI|ai|救兵|幫)(?:喇|啦|呀|啊)*$|^(?:多謝|唔該|謝謝)(?:你)?(?:呀|啊)?,?(?:搞掂|得|明白|夠)(?:喇|啦)*$|^(?:收兵|收工|救兵走|散|散啦|散喇)$|^(?:got it|i got it|i understand|thanks,? i got it|that'?s enough|all good|i'?m good|thanks,? i'?m good)$/i;
// She asks for the first-time guide again, in any of the ways she might.
var TOUR = /^(?:都都|你)?(?:請|唔該|可唔可以|可以|幫我|我想|我要|想)*(?:再|重新|由頭|從頭|再由頭)?(?:教|教下|教吓)(?:我|下我|吓我)?(?:一次|多次|返|返一次|返次|點樣|點|怎麼|怎樣|怎么|怎样)?(?:用)?(?:都都|你|咩都得|呢個app|呢個|app)?(?:一次|多次|返|返一次|返次)?(?:呀|啊|喇|啦|吧)*$|^(?:都都|你)?(?:我想|我要|想|請|唔該|可唔可以)*(?:再|重新)?(?:睇|看|學|做|開始|開)?(?:一次|返)?(?:新手)?(?:教學|指南|導覽|引導|教程)(?:一次|多次|返|返次)?(?:呀|啊|喇|啦|吧)*$|^(?:我想|我要|想)?(?:再|重新)(?:學|教|做)(?:一次|多次|返)(?:呀|啊|吧)?$|^(?:please )?(?:show me|start|do|teach me|run) (?:the )?(?:guide|tutorial|tour|intro)(?: again)?$|^teach me again$|^(?:teach me how to use|show me how to use) (?:you|this|the app|doudou|dou dou|mie dou duc|miedouduc)$/i;
function intent(s) {
  if (s.length <= 14 && GOT_IT.test(s) && (/收兵|收工/.test(s) || assistNow)) return 'gotIt';
  if (URGENT.test(s) && !NOT_URGENT.test(s)) return 'sos';
  if (SCAM.test(s) && !/提我|提醒/.test(s)) return 'scam';
  if (appNamed(s)) return 'openApp';
  if (netQuery(s)) return 'webSearch';
  if (/^(?:我嘅|我)?(?:食)?藥$|加食藥提醒|(?:要|今日)食咩藥|咩藥要食|食咗藥未|幾點食藥|食藥(?:提醒|時間)/.test(s)) return 'medicines';
  if (/^(?:重複|再做|再開)(?:多次|一次|返)?(?:頭先|上次|啱啱)?(?:嗰個|那個)?$|^(?:再嚟(?:一次|多次|過)?|(?:頭先|上次|啱啱)(?:嗰個|嗰度)?)(?:呀|啦)?$/.test(s)) return 'again';
  var alarm = /鬧鐘|鬧鈴|alarm/i.test(s), timed = findTimes(s).length > 0, delay = !!findDelay(s);
  if (s.length <= 20 && ANNOYED.test(s)) return 'annoyed';
  if (s.length <= 20 && BACKUP.test(s)) return 'backup';
  if (s.length <= 24 && (CONFUSED.test(s) || (s.length <= 28 && CONFUSED_WIDE.test(s)))) return 'confused';
  if (TOUR.test(s)) return 'tour';
  if (/你識做咩|(?:^|[^我])可以做咩|(?:可以|識|能).{0,3}幫我(?:做|搞)?(?:咩|啲咩)|點樣用你|點用你|有咩功能|幫手教|救命/.test(s)) return /救命/.test(s) ? 'sos' : 'help';
  if (/記低|寫低|加落清單|加入清單|加落.*清單/.test(s)) return 'addTask';
  if (/(?:改做|改到|改成|改為|改去|改)/.test(s) && (alarm || timed)) return 'editAlarm';
  if (alarm && /取消|刪|唔要|唔使|熄|閂|剷/.test(s)) return 'cancelAlarm';
  if (alarm && /有咩|有冇|幾多個|邊幾個|睇|讀|幾點(?:響|嘅)|咩/.test(s) && !timed) return 'listAlarms';
  if (alarm) return 'setAlarm';
  if (/有咩.{0,3}(?:未|冇|沒)(?:做|買|搞)|還有什麼沒做/.test(s)) return 'listTasks';
  if (/(?:睇|看|讀|開).{0,4}(?:張|我(?:嘅|張))單$/.test(s)) return 'listTasks';
  if (/清單.{0,2}(?:加|寫)(?!.*(?:睇|讀))./.test(s)) return 'addTask';
  if (/清單|要做咩|有咩要做|有咩做|有咩嘢要做|咩事要做|記低咗咩/.test(s) && !/剔|刪|搞掂|做完/.test(s)) return 'listTasks';
  if (/清單/.test(s) && /讀|睇|開/.test(s)) return 'listTasks';
  if (/^(?:睇|看|讀|開|我(?:嘅|的)?|全部)*(?:下|吓)?(?:嘅|的)?(?:記事|提醒|待辦|備忘|記事(?:同|、|,)?提醒|to-?dos?|reminders?)(?:清單|列表)?$/i.test(s)) return 'listTasks';   // the To-Dos page, not a new note
  if (/搞掂|做完|剔走|剔咗|[做買食交洗寄打]咗/.test(s)) return 'finishTask';
  if (/計時|倒數|timer/i.test(s) || (delay && /叫|提|響|通知/.test(s))) return 'setAlarm';
  if (/叫醒|起身|起床/.test(s) && (timed || /叫/.test(s))) return 'setAlarm';
  if (/提我|提醒|記得/.test(s) && /每個?月|每年|(?:每個?|逢)(?:星期|禮拜)(?![一二三四五六日天])/.test(s)) return 'addTask';      // Clock alarms can't do these
  if (/(?:有人|佢|對方).{0,6}叫我/.test(s)) return 'lost0';
  if (/提我|提醒|叫我|記得/.test(s)) {
    // Something to remember, with a time, belongs on her list: one place for reminders. Only a bare time, waking, medicine and timers stay alarms.
    var why = /叫我|叫醒|起身|起床/.test(s) ? '' : alarmLabel(s);
    if (timed && why.length > 1 && !/[食吃]?藥|vitamin|維他命|保健|補/i.test(s)) return 'addTask';
    return timed || (/[食吃]藥/.test(s)) ? 'setAlarm' : 'addTask';
  }
  if (STEPS.test(s)) return 'steps';
  if (WEATHER.test(s)) return 'weather';
  if (/youtube/i.test(s)) return 'howTo';
  if (/^(?:我|要|去|同我|幫我|仲要)*買(?!咗|到|完|嘢$)(?!.*(?:邊度|幾錢|幾多|點樣|點買|好唔好)).+/.test(s)) return 'addTask';
  if (busOnly(s)) return 'buses';
  if (/而家幾點|幾點鐘|幾點呀|幾多點|^幾點(?:喇|啦|了|啊|鐘|呢)*$|今日幾號|幾月幾號|星期幾|禮拜幾/.test(s) && !/去|搭|巴士|開門/.test(s)) return 'time';
  if (/附近|邊度有|最近嘅|最近有/.test(s) || NEAREST.test(s) || GAS.test(s) || nameNearby(s)) return 'nearby';
  if (/^(?:幫我|唔該|我想|我要)*(?:打開|開|睇|睇下|去)?(?:咕咕(?:嘅|的)?)?(?:做法|教學)(?:清單|list)?$|^咕咕教你$|^how ?to(?: list)?$/i.test(s)) return 'guides';
  if (/^(?:幫我|唔該|你|我想)*(?:搜尋|搜索|搜|查一下|查下|查)(?!.*(?:去|路線))|食譜|做法|煮法|recipe/i.test(s) && !/點樣|youtube/i.test(s)) return 'webSearch';
  if (/上網|google|谷歌|(?:要|用|有)咩材料|咩材料|嘅材料/i.test(s)) return 'webSearch';
  if (LOST.test(s)) return 'lost';
  if (/教我(?:啲)?咩|有咩(?:你)?(?:識)?教|有咩教學|有咩說明|識教咩|教咩嘢/.test(s)) return 'listHowTos';
  if (RIDE.test(s)) return 'go';
  if (asksWay(s)) return 'go';
  if (/^(?:幫我|唔該)*搵(?:下|吓)?間\s*[A-Za-z]/.test(s)) return 'nearby';
  if (/(?:幾點|幾時).{0,3}(?:開門|閂門|關門|收工|開檔)|(?:開|營業)到(?:幾點|幾時)|營業時間|開唔開門|有冇開/.test(s)) return 'webSearch';
  if (/^(?:幫我)?搵(?:下|吓|返)?.+(?:睇|看|聽)(?:下|吓)?$/.test(s)) return 'watch';
  if (/^(?:幫我|唔該)*搵(?:下|吓)?(?!片|影片|段片).{2,}/.test(s)) return 'webSearch';
  if (/^(?:我)?(?:想|要)?(?:聽(?!日|朝|晚|電話|唔|不|錯|得)|睇(?!唔|不|錯|得))(?!下)(?!.*(?:醫生|牙|戲飛|清單|鬧鐘)).{2,}/.test(s) && !/天氣|單$/.test(s)) return 'watch';
  if (/食得咩|(?:蒸|煲|煮|焗|炒|燉|滾|焯|浸|雪|放).{0,6}(?:幾耐|幾多分鐘)|食咩好|食唔食得|[食飲]得唔得|可唔可以[食飲]|可以食咩|有咩好處/.test(s)) return 'webSearch';
  if (/點樣|點整|點煮|點用|點開|點搞|點做|點洗|點換|點較|教我|教下|點先|係咩|咩意思|點解|youtube|搵片|睇片/i.test(s) || /.+點(?:用|開|整|煮|搞|打|玩|學|跳|織|種|洗|切|醃)/.test(s)) return 'howTo';
  if (/地址/.test(s)) return 'go';
  return null;
}

// Everything he can do, as a list on screen (Abilities in AbilitiesCard.swift). He only says one line about it.
function help() {
  return reply('呢啲我都得!撳一下,或者照住講。', 'Everything he can do. Press one, or say it.', { action: { type: 'abilities' } });
}
// "我頭先做咗咩": the last three things he did, out loud, with the same list on screen. ctx.done is newest first; see Done.swift.
var DID = /^(?:都都|你|我|請問|唔該|,|，| )*(?:(?:頭先|啱啱|剛才|剛剛|最近|今日|今天|尋日)(?:你|我|幫我|替我| )*(?:做|搞|叫你做)(?:咗|過|了)*(?:啲|些)?(?:咩|乜|什麼)|幫(?:咗|過|了)?我做(?:咗|過|了)(?:啲|些)?(?:咩|乜|什麼))(?:嘢|事|東西|呀|啊|呢|㗎|嘅|的)*[。.?？!！]*$|^what (?:did|have) (?:you|i|we) (?:just )?(?:do|done)(?: for me)?(?: just now| lately| today)?[.?!]*$/i;
var DID_WORDS = { opened: '開咗', wrote: '記低咗', finished: '做完咗', alarm: '較咗鬧鐘,', timer: '計咗時,', saved: '收藏咗' };
function didTalk(text, ctx) {
  if (!DID.test(String(text || '').trim())) return null;
  var list = (ctx.done || []).slice(0, 3), act = { action: { type: 'abilities' } }, r;
  if (!list.length) { r = reply('我仲未幫你做過嘢。你想做咩呢?', 'Nothing done yet. Everything he can do is listed.', act); r.written = '我還沒幫你做過事。你想做什麼呢?'; return r; }
  r = reply('我最近幫你' + list.map(function (d) { return (DID_WORDS[d.kind] || '') + d.title; }).join(';') + '。', 'The last things he did: ' + list.map(function (d) { return d.title; }).join('; ') + '.', act);
  r.written = '最近幫你做了這些。';
  return r;
}
var EXAMPLES = '你可以話:聽朝七點叫我起身。或者:記低買牛奶。或者:搭 bus 去唐人街。';
// She can always say it again, or see what he knows. '#listen' opens the microphone.
var SAY_AGAIN = [{ label: '🎤 再講一次', text: '#listen' }, { label: '❓ 你識做咩', text: '你識做咩' }];
// "再講一次": his last answer once more.
var REPEAT = /^(?:唔好意思|唔該|對唔住|都都|麻煩你?|可唔可以|你|請| )*(?:再講(?:多)?(?:一?次|一?遍|過)|講多(?:一?次|一?遍)|講(?:多|返)(?:一?次)?(?:俾|畀|給)我聽|再說(?:多)?(?:一?次|一?遍)|重複(?:一?次|一?遍)|(?:你)?(?:頭先|啱啱|剛才|剛剛)(?:講|說)(?:咗|過|了|緊)?(?:啲)?(?:咩|乜|什麼)(?:嘢)?|(?:你)?(?:講|說)(?:咩|乜|什麼)(?:嘢)?(?:話)?|咩話|吓|聽唔到|聽不到|聽唔清楚?|(?:please )?(?:say|repeat) (?:it |that )?again|repeat(?: that| it)?|what did you (?:just )?say|pardon|sorry what|say what)(?:呀|啊|呢|吖|啦|喇|得唔得|好唔好| please)*[。.?？!！]*$/i;
// "我唔舒服": he asks where, and help is one press away. He gives no medical advice.
var UNWELL = /^(?:我|今日|而家|依家|現在|有啲|有點|好|個人|成身|身體|覺得|感覺|真係|都都| |,|，)*(?:唔(?:係幾|多|係好|太)?舒服|不(?:太)?舒服|唔妥|辛苦|唔精神|(?:發|有(?:啲)?)燒|想嘔|作嘔|嘔|肚屙|屙肚|拉肚子|病咗|病了|冇氣|(?:頭|肚|牙|腰|背脊?|腳|手|膝頭|喉嚨|胃|耳仔?|頸|骨)(?:好|有啲|很)*(?:痛|疼|赤))(?:呀|啊|喇|啦|了|㗎|得好緊要)*$|^i(?:'m| am| feel| do(?:n'?t| not) feel)? ?(?:feeling )?(?:not (?:feeling )?(?:well|good)|unwell|sick|ill|(?:very )?(?:well|good))$/i;
function careButtons() { return [{ label: '📞 打 911', text: '打九一一' }, { label: '👤 打俾屋企人', text: '打電話' }, { label: '🏥 附近診所', text: '附近睇醫生' }]; }
function unwell(text) {
  var x = String(text || '').trim().replace(/[。.!！?？]+$/, '').replace(/[’‘]/g, "'");
  if (!UNWELL.test(x) || (/^i(?:'m| am| feel)? ?(?:feeling )?(?:very )?(?:well|good)$/i.test(x))) return null;
  return /舒服|唔妥|辛苦|精神|well|sick|ill|good|病/i.test(x) ? reply('你邊度唔舒服呀?如果好辛苦,即刻打九一一。', 'Where does it hurt? If it is bad, call 911 right away.', { pending: { kind: 'unwell' }, buttons: careButtons() }) : careFor();
}
function careFor() { return reply('坐低休息下。如果好辛苦,或者越嚟越差,即刻打九一一。', 'Sit down. If it is bad or getting worse, call 911.', { buttons: careButtons() }); }

// The online helper put her words into plain wording. Looking something up is harmless; anything else he asks about first.
function suggested(sentence, ctx) {
  var r = decide(sentence, Object.assign({}, ctx, { pending: null, ai: false }));
  if (r.lost || (r.action && /^tel:/.test(r.action.url || '')) || /911|988|scam/.test(r.en)) return Object.assign(r, { lost: true, action: null });
  if ((r.pending && r.pending.kind === 'confirm') || (!r.action && !r.pending) || (r.action && /^(?:weather|bus|subway|time|money)$/.test(r.action.type))) return r;
  return reply('你係咪想講:「' + sentence + '」?', 'He thinks she meant: ' + sentence + '. Right?', { pending: { kind: 'guess', text: sentence }, buttons: YES_NO });
}
// A long ramble with a request at the end ("好啦，今日我想整啲蘿蔔糕，你可唔可以俾啲食譜我睇下"): just the thing, said briefly.
// null for anything else, so short sentences and other jobs are handled as before.
function condensed(text) {
  var x = String(text || '').trim();
  var clauses = x.split(/[，,。.？?！!]+/).map(function (c) { return c.trim(); }).filter(Boolean);
  if (x.length < 14 || /提我|提醒|鬧鐘|打電話|打俾|清單|記低|remind|alarm|\bcall\b/i.test(x)) return null;
  var recipe = /食譜|菜譜|做法|\brecipes?\b/i.test(x), video = /(?:有冇|搵|睇)[^，。,.]{0,6}片|片教|影片|視頻|youtube|\bvideos?\b/i.test(x), web = /上網|網上|google|\bsearch\b/i.test(x);
  if (!recipe && !video && !web) return null;
  // Only rambles: more than one part, or she starts by telling him about her day.
  if (clauses.length < 2 && !/^(?:好啦|我今日|今日我|聽日|ok(?:ay)?\b|so\b|today\b)/i.test(x)) return null;
  var english = !/[\u4e00-\u9fff]/.test(x), dish = '', m;
  if (english) {
    m = x.match(/\b(?:make|cook|bake|knit|fix|plant|learn(?: how)? to (?:make|cook|bake))\s+(?:(?:some|a|an|the|my)\s+)?([a-z' -]+?)(?=\s*(?:[.,?!]|$|\b(?:for|today|tonight|tomorrow|and|but)\b))/i);
    return m && (recipe || video) ? (video ? m[0].trim() + ' video on youtube' : m[1].trim() + ' recipe') : null;
  }
  // "有咩湯水食譜": the kind of recipe is named right there.
  m = recipe && x.match(/(?:有咩|有冇|搵下|搵|啲)\s*([\u4e00-\u9fff]{2,6}?)(?:嘅)?(?:食譜|菜譜)/);
  var kind = m ? m[1].replace(/^(?:有咩|有冇|啲|下)+/, '') : '';
  if (kind.length > 1 && !/俾|畀|給|我|你|睇|啲/.test(kind)) return kind + '食譜';
  var made = x.match(/(整|煮|煲|蒸|焗|炒|燉|炆|織|種|修)(?:啲|個|條|件|煲|碟|一個|一條)?\s*([\u4e00-\u9fff]{1,7}?)(?=$|[^\u4e00-\u9fff]|呀|啊|啦|喇|俾|畀|給|食|飲|你|可|有|唔|幫)/);
  if (made) {
    dish = made[2].length < 2 || /織|種|修/.test(made[1]) ? made[1] + made[2] : made[2];
    if (recipe) return dish + '食譜';
    if (video) return '上youtube搵' + (/織|種|修/.test(made[1]) ? dish : '整' + dish);
    return null;
  }
  // "膝頭哥好痛…上網查下點解": the question points back at what she said first.
  if (web && clauses.length > 1 && /(?:點解|咩原因|點算|點樣好)(?:呀|啊)?$/.test(x)) {
    var about = clauses[0].replace(/^(?:好啦|我想問|我)(?:個|嘅)?/, '').replace(/呢幾日|今日|尋日|最近|好|咁|呀|啊|啦|喇/g, '').trim(), why = x.match(/(點解|咩原因|點算|點樣好)(?:呀|啊)?$/)[1];
    return about.length > 1 ? '上網搵' + about + ' ' + why : null;
  }
  return null;
}
// She didn't say where to look: a video, or words on Google? A plain question goes straight to Google.
var SAID_WHERE = /宜|忌|youtube|google|谷歌|上網|網上|影片|視頻|片|視像|睇|看|聽|唱|\b(?:video|clip|watch|listen|movie|song|show|online|web|internet)\b/i;
var QUESTION = /^(?:who|what|when|where|why|which|is|are|was|were|do|does|did|can|will|how (?:much|many|old|long|far|tall|big|often))\b|邊個|幾時|幾點|點解|為什麼|係咩|係乜|咩意思|係咪|嗎$|幾多|食得|邊度|有冇|得唔得|可唔可以|幾錢/i;
function askWhere(r, text, ctx) {
  var url = (r.action && r.action.type === 'open' && String(r.action.url)) || '', m = url.match(/(youtube\.com\/results\?search_query|google\.com\/search\?q)=([^&#]+)/);
  if (r.sure || !ctx.askWhere || ctx.pending || ctx.ai || !m || SAID_WHERE.test(text) || (/google/.test(m[1]) && QUESTION.test(String(text).trim()))) return r;
  var q = decodeURIComponent(m[2]);
  return reply('你想睇 YouTube 片,定係上 Google 搵呢?', 'A video, or Google? ' + q, { pending: { kind: 'where', q: q }, buttons: [{ label: '▶ 睇 YouTube 片', text: '睇片' }, { label: '🔍 上 Google 搵', text: '上 Google 搵' }] });
}
// Is she still talking about the thing he just saved? Another time, "每日", or "唔使".
function quietAnswer(text, p) {
  var raw = String(text || '').trim(), x = clean(fromEnglish(fromMandarin(raw))).replace(/\s/g, '');
  if (x.length > 14) return false;
  if (/^(?:要|想|佢|都)*(?:重複|每|逢|日日|晚晚|朝朝|(?:淨係)?[一1]次)/.test(x) || /^(?:repeat|every|daily|weekly|monthly|once)/i.test(raw)) return true;
  if (/^(?:唔使|唔要|唔好|好|得|ok|唔該|多謝)(?:喇|啦|提|提我|重複|呀)*$/i.test(x)) return true;
  if (!findTimes(x).length) return false;
  return !stripTime(x) || ((p.kind === 'taskWhen' || /^(?:唔係|唔啱|錯|不是|不對|改)/.test(x)) && !intent(x.replace(/改做|改到|改成|改/g, '')));
}
function think(text, ctx) {
  if (!(ctx.howtos || []).some(function (h) { return h.id === 'wifi'; })) ctx = Object.assign({}, ctx, { howtos: (ctx.howtos || []).concat([WIFI_STEPS]) });      // built in: joining a new Wi-Fi
  if (ctx.ai) { var idea = suggested(text, ctx); if (idea.pending && !idea.pending.again) idea.pending.again = { say: idea.say, en: idea.en, buttons: idea.buttons }; return idea; }
  if (REPEAT.test(String(text || '').trim()) && !(ctx.pending && /^(?:steps|say)$/.test(ctx.pending.kind))) return reply('', 'Says his last answer again.', { action: { type: 'repeat' }, pending: ctx.pending || null });
  // The currency table is up: an amount alone goes into its box.
  var dollars = ctx.rates && !ctx.pending ? dollarsSaid(text) : null;
  if (dollars) return reply('', 'Puts ' + dollars + ' US dollars into the currency table.', { action: { type: 'amount', amount: dollars } });
  if (!ctx.pending || ctx.pending.quiet) { var did = didTalk(text, ctx); if (did) return did; }
  // A question he didn't really ask ("要重複" is only a button): anything else she says is something new.
  if (ctx.pending && ctx.pending.quiet && !quietAnswer(text, ctx.pending)) ctx = Object.assign({}, ctx, { pending: null });
  var forget = FORGET.test(topicWords(text)) && freshTopic(ctx);
  if (forget && !ctx.pending) return reply('好,算喇。', 'OK, never mind.', { done: true, topic: null });
  // A follow-up to what she was just talking about, before any looser reading of the words.
  if (!URGENT.test(text) && !SCAM.test(text) && !/救命/.test(text)) {
    var next = followUp(text, ctx);
    if (next) { if (next.pending && !next.pending.again) next.pending.again = { say: next.say, en: next.en, buttons: next.buttons }; return next; }
  }
  var r = decide(text, ctx), p = ctx.pending;
  // In the middle of a how-to she may set a timer or ask the weather. He remembers which step she was on.
  var place = p && (p.kind === 'steps' ? p : p.steps);
  if (place && !r.done && !r.lost && !(r.action && !/^(?:setAlarms|cancelAlarms|skipAlarms|weather|time|money)$/.test(r.action.type))) {
    if (!r.pending) { r.pending = place; r.buttons = (r.buttons || []).filter(function (b) { return b.text !== '我有咩鬧鐘'; }).concat([{ label: '返去第' + zh(place.i + 1) + '步', text: '再講一次' }, { label: '下一步 ▶', text: '下一步' }]); }
    else if (r.pending.kind !== 'steps') r.pending.steps = place;
  }
  // The online helper tidied up a nearby search: nothing else may come of it.
  if (ctx.tidy && (r.unsure || !r.action || !/google\.com\/maps\/search/.test(r.action.url || ''))) return Object.assign(reply('', ''), { lost: true });
  // Missed her answer? Ask the same question again rather than dropping it.
  if (r.lost && !p && !ctx.guess) { var name1 = justName(text, ctx); if (name1) r = name1; }
  r = askWhere(nearHere(r, text, ctx), text, ctx);
  if (r.lost && p && p.again) return reply('我聽唔清楚。' + p.again.say, 'Did not catch that. ' + p.again.en, { pending: p, buttons: p.again.buttons, lost: true });
  if (r.pending && !r.pending.again) r.pending.again = { say: r.say, en: r.en, buttons: r.buttons };
  var note = forget ? null : topicOf(r, text, ctx);
  if (forget) r.topic = null; else if (note) { note.at = ctx.now; r.topic = note; }
  return r;
}

// ---------- other ways to say the same thing ----------
// Left: how people put it. Right: the plain wording the rules further down know. A function may also answer directly, or return null to pass.
var READY_FOOD = /^(?:(?:an? |some |the )*(?:pizza|burgers?|hamburgers?|ramen|sushi|tacos?|sandwich(?:es)?|fried chicken|bbq|ice cream|bubble tea|boba|dim ?sum|hot ?pot|coffee|desserts?|congee|pho|dumplings|wonton(?: noodles?)?|seafood|steak|donuts?|bagels?))$/i;
var HAN_THINGS = null;
function isThing(x) { if (/^(?:油|gas)$/i.test(x)) return false; if (!HAN_THINGS) HAN_THINGS = new RegExp('^(?:啲|個|包|樽|罐|盒)?(?:' + THINGS.map(function (t) { return t[1]; }).join('|') + '|醬油|衛生紙|鹽|肥皂|垃圾膠袋)$'); return HAN_THINGS.test(x) || !!inChineseThing(x); }
function say2(say, en) { return function () { return reply(say, en); }; }
var REPHRASE = [
  // "Chase銀行喺邊度", "chase bank 喺邊度": where is that one bank. Keep the English name, or it finds any bank.
  [/^(?:(?:幫我|唔該) ?)*(?:(?:che(?:ck|k)|睇) ?下 ?)?(?!(?:the|my|a|an) )([A-Za-z][A-Za-z0-9'&.]*(?: [A-Za-z0-9'&.]+)*?) ?(銀行|银行|bank) ?(?:喺邊度?|喺哪|在哪裡?|在哪里|在哪兒?)(?:呀|啊)?$/i, function (m) { return /^(?:food|blood|power|river)$/i.test(m[1]) ? null : nearReply(m[1] + ' 銀行', m[1] + ' bank near me', m[1] + ' bank'); }],
  // alarms
  [/^i (?:need|have|want|got) to be up (?:at|by|around) (.+)$/i, 'wake me up at $1'],
  [/^(?:i (?:need|have|want|got) to |i gotta )?(?:get|wake) up (?:at|by|around) (.+)$/i, 'wake me up at $1'], [/^(?:start a )?count ?down(?: for| from)? (.+)$/i, 'timer $1'], [/^(?:an? )?alarm (?!for|at|change)(.+)$/i, 'set alarm $1'],
  [/^(?:change|move|switch|push) (?:my |the )?alarm to (.+)$/i, function (m) { var w = whenInEnglish(/^\d/.test(m[1]) ? 'at ' + m[1] : m[1]); return w.when ? '鬧鐘改做' + w.when : null; }],
  // her list
  [/^(?:we(?:'re| are)|i(?:'m| am)) (?:all |almost |running )?out of (.+)$|^(?:i|we)(?:'ve)? (?:ran|run) out of (.+)$|^(?:there(?:'s| is) )?no more (.+)$/i, function (m) { var what = m[1] || m[2] || m[3]; return isThing(what) || !/\b(?:breath|time|town|money|pain|luck|room|work|office|here|order|country|state|cash|gas|battery|ideas?|patience|way|control|date|service|hand)\b/i.test(what) ? 'buy ' + what : null; }],
  [/^remind me (?:that )?i have (?:an? )?(.+)$/i, '$1'], [/^(?:make|take|leave) a note(?: to self)?(?: to| that| about)?:? (.+)$|^note to self:? (.+)$/i, function (m) { return 'note ' + (m[1] || m[2]); }],
  [/^what(?:'s| is)? (?:else (?:do|did) i (?:need|want)(?: to (?:do|buy|get))?|left(?: to (?:do|buy|get))?(?: on my list)?)$|^(?:clear|empty|delete|erase) (?:my |the )?(?:whole |entire )?list$/i, 'my list'],
  [/^(?:屋企)?(?:冇晒|冇曬|冇|沒有|用晒|食晒|用完|吃完)(?:咗|了)? ?(.+?)(?:喇|啦|了|呀)*$/, function (m) { return isThing(m[1].trim()) ? '記低買' + (inChineseThing(m[1]) || m[1]) : null; }],
  [/^(?:家裡|家里|屋企)?(.{1,8}?) ?(?:冇晒|冇曬|用晒|食晒|用完|吃完|冇)(?:咗|了|喇|啦)*$/, function (m) { return isThing(m[1].trim()) ? '記低買' + (inChineseThing(m[1]) || m[1]) : null; }],
  [/^(?:唔好|別|不要)(?:唔記得|忘記?|忘)(?:了|咗)?(.+)$/, '記低$1'], [/^我?要 ?((?:order|return|book|renew|cancel|退|換|修|拎|拿|攞|取) ?(?!錢|鬧鐘).+)$/i, '記低$1'],
  [/^(?:i'?m |we'?re |i am |we are )?(?:getting|running|almost) (?:low|out) (?:on|of) (.+)$/i, 'buy $1'], [/^(?:is there )?(?:anything|something) (?:else )?(?:on|in) (?:my |the )?list$/i, 'my list'], [/^take (?:the )?(.+) off$/i, 'delete $1'], [/^(?:張單|個list|個 list|清單)(?:加|寫)(?:返|多|埋|上)?(?:啲|個)? ?(.+)$/i, '記低買$1'], [/^(?:啱啱|頭先|剛剛)(?:買|攞)咗(.+)$/, '買咗$1'], [/^(?:咩|什麼)都(?:冇|未|沒|沒有)(?:買|做)$/, 'my list'],
  // near her
  [/^where can i park(?: my car| the car)?(?: here| nearby)?$/i, function () { return nearInEnglish('parking'); }], [/^(?:i )?(?:need|want|have) to (?:withdraw|get|take out) (?:some )?(?:money|cash)$/i, function () { return nearInEnglish('get cash'); }], [/^(?:邊間|邊個|哪間|哪個) ?(.+?) ?(?:最近|近啲|最近嘅)$/, function (m) { return nearby('附近' + m[1]); }],
  [/^(?:我)?(?:想|要)(?:去)?(按摩|massage|打針|影印|copy|洗車|修手機)$/i, function (m) { return nearReply(m[1], { '按摩': 'massage', '打針': 'urgent care', '影印': 'copy shop', 'copy': 'copy shop', '洗車': 'car wash', '修手機': 'phone repair' }[m[1]] || m[1], m[1]); }], [/^(?:我)?(?:個)?(?:肚子|肚)?(?:好|很)?(?:餓|肚餓).{0,8}$/, function () { return nearby('附近餐廳'); }], [/^(.{2,}?) ?(?:喺邊度?|在哪裡?|在哪兒?)$/, function (m) { return needOf(m[1]) && !/去|bus|巴士/i.test(m[1]) ? nearby('附近' + m[1]) : null; }],
  [/^(?:i(?:'m| am)? ?(?:want|craving|feel like|in the mood for|would like|could go for)|let'?s (?:get|eat|have))(?: to (?:eat|drink|have|get))? (.+)$/i, function (m) { return READY_FOOD.test(m[1]) ? nearInEnglish(m[1]) : null; }],
  [/^(?:find|locate|look for)(?: me)? (?:an? |the |some )?(.+)$/i, function (m) { return needOf(m[1]) && !/\b(?:recipe|video|how)\b/i.test(m[1]) ? nearInEnglish(m[1]) : null; }],
  [/^where (?:can|do|should|could) (?:i|we) (?:go (?:to )?)?(?:get|buy|find|eat|have|drink|see|mail|send) (?:my |an? |some |the )?(.+?)(?: near(?:by| me| here))?$/i, function (m) { return nearInEnglish(m[1]); }],
  [/^i (?:need|have|want) to (?:find|use|go to) (?:an? |the )?(bathroom|restroom|toilet|pharmacy|atm|gas station|bank)$|^i need (?:an? |the )?(bathroom|restroom|toilet|pharmacy|atm|doctor|dentist|bank)$/i, function (m) { return nearInEnglish(m[1] || m[2]); }],
  [/^(?:where(?:'s| is) )?(?:the )?(?:nearest|closest) (?:subway|train)(?: station| stop)?$|^(?:subway|train) station (?:near(?:by| me)|around here)$|^(?:最近嘅?|附近嘅?|最近的|附近的)(?:地鐵|地鐵站|subway ?station|subway)(?:喺邊|在哪|在哪裡|喺邊度)?$/i, function () { return nearReply('地鐵站', 'subway station near me', 'subway station'); }],
  [/^(?:我)?(?:好)?(?:想|要)(?:去)?(?:食|吃|飲|喝)(?:啲|個|杯|碗)? ?(.+?)(?:呀|啊|喇)?$/, function (m) { return /藥|咩|什麼|乜|喜酒|邊|去|點(?!心)/.test(m[1]) ? null : /[A-Za-z]/.test(m[1]) ? nearInEnglish(m[1]) : nearby('附近' + m[1]); }],
  [/^(?:我)?(?:急住|好急|想|要)(?:去|上)?(?:廁所|洗手間|toilet|bathroom)$/i, function () { return nearby('附近廁所'); }],
  [/^(?:喺)?(?:邊度|邊到|哪裡|哪里|去邊度)(?:可以|有得|有|先有得|先可以)?(?:買|搵)?(?:到)?(.+?)(?:呀|啊)?$/, function (m) { return needOf(m[1]) ? nearby('附近' + m[1]) : null; }],
  // bus, weather, getting there
  [/^([a-z]{1,3}\d{1,3}[a-z]?) ?(?:bus)? ?(?:仲有|仲要|還有|還要).{0,8}$/i, '$1 bus'], [/^(?:will|is) it (?:gonna |going to )?(?:be )?(?:very |too )?(?:hot|cold|warm|sunny|windy|nice|humid|freezing)(?: out(?:side)?)?(?: .+)?$/i, function (m) { return whenInEnglish(m[0]).when + '天氣'; }], [/^(?:送|載|車)我去 ?(.+)$/, '帶我去$1'], [/^(?:最近|今日)?(?:有咩|有什麼|睇|看)(?:新聞|新闻)$/, function () { return youTube('新聞'); }],
  [/^(?:is|has|did|will) (?:the |my )?([a-z]{1,3}\d{1,3}[a-z]?)(?: bus)? (?:running )?(?:late|here|coming|come|arrived?|delayed|on time|on its way)(?: yet| soon)?$/i, '$1 bus'], [/^(?:what(?:'s| is) it like|how is it|how(?:'s| is) the weather) (?:outside|out there|out)(?: today)?$/i, 'weather'],
  [/^(?:how(?:'s| is| will)|what(?:'s| is| will)) (?:the )?weather (?:be )?(?:like )?(?:gonna be )?(?:(?:for|on|this|next) .+|tomorrow|tonight)$/i, function (m) { var w = whenInEnglish(m[0]); return w.when && !/ in /i.test(m[0]) ? w.when + '天氣' : null; }],
  [/^(?:今日|聽日|出面|而家|外面|後日)*(?:有)?(?:幾|好唔好|係咪好)(?:凍|熱|冷)(?:呀|啊)?$/, function (m) { return (m[0].match(/聽日|後日/) || [''])[0] + '天氣'; }], [/^navigate (?:me )?to (.+)$/i, 'directions to $1'],
  // watch, listen
  [/^(?:show me |find |play |i want |watch )?(?:some )?(?:videos?|clips?) (?:of|about|on) (.+)$/i, function (m) { return youTube(m[1]); }], [/^(?:play |some |i want |find )*(.{3,}) (?:songs?|movies?|videos?|concerts?|karaoke|drama)$/i, function (m) { return /^(?:what|how|who|where|when|add|buy|my)\b/i.test(m[1]) ? null : youTube(m[0].replace(/^(?:play |some |i want |find )+/i, '')); }],
  [/^(?:我)?(?:想|要)?(?:睇|看|聽|播|放)?(?:下|吓|一下)?(.+?)(?:啲|嘅|的)(歌|戲|電影|電視劇|劇|粵曲|片|演唱會)$/, function (m) { return youTube(m[1].trim() + ' ' + m[2]); }],
  // medicine
  [/^(?:did|have) i (?:already )?(?:take|taken|have|had) .*\b(?:pills?|meds?|medicines?|medications?|vitamins?)\b.*$/i, 'did I take my medicine'], [/^(?:it'?s |is it )?time (?:for|to take) (?:my |the )?(?:pills?|meds?|medicines?|medications?|vitamins?)$|^i (?:forgot|missed|didn'?t|haven'?t) .*\b(?:pills?|meds?|medicines?|medications?)\b.*$/i, 'my medicine'],
  [/^(?:我)?(?:睇|看)(?:唔|不)(?:到|清楚?)(?:呀|啊)?$/, '字大啲'],
  // not an alarm, and not a cancelling either
  [/^(?:唔好|唔使|不要|不用|don'?t|do not) ?(?:取消|刪除?|cancel|delete).*(?:鬧鐘|alarm).*$/i, say2('好,冇改到任何嘢。', 'OK, nothing was changed.')],
  [/^(.*?)(?:唔使|唔好|唔要|不要|不用|don'?t) ?(?:再)?(?:叫(?:醒)?我|提我|wake me(?: up)?)(?!.*(?:藥|forget))(.*)$/i, function (m) { var t = findTimes(clean(m[1] + m[2])).length ? m[1] + m[2] + '嘅' : ''; var days = m[0].match(/(?:逢|每個?)(?:星期|禮拜|周|週)[一二三四五六日天至到同、 ]+|週末|周末|weekends?/i); return '取消' + t.replace(/起身|起床/g, '') + (/起身|起床|wake/i.test(m[0]) && !t ? '起身嘅' : '') + '鬧鐘' + (days ? ' ' + days[0] : ''); }],
  // the other person in a conversation
  [/^(?:佢|他|她|人哋|對方)(?:講|說)(?:緊|咗)?(?:咩|乜|什麼)(?:呀|啊)?$|^(?:聽下|聽聽)(?:佢|對方)(?:講咩|說什麼)?$|^what (?:did|is) (?:he|she|they) say(?:ing)?$/i, function () { return reply('好,請對方講英文。', 'OK. Ask the other person to speak English.', { action: { type: 'hear' } }); }],
  [/^(?:我)?(?:而家|現在)?(?:喺|在)(?:邊度?|哪裡?|哪兒?)$|^where am i$/i, function () { return reply('好,開地圖睇你喺邊。', 'Opening the map to show where she is.', { action: { type: 'open', url: 'https://www.google.com/maps' } }); }],
  [/^(?:我)?(?:唔記得|忘記了?|忘了)(?:咗)?(?:食|吃)藥$/, 'my medicine'],
  // sums, pictures, small talk
  [/^(?:sale |it'?s )?(\d+) ?(?:%|percent) off (?:of |on )?\$?(\d+(?:\.\d+)?)(?: dollars?| bucks?)?$/i, function (m) { var pay = Math.round(m[2] * (100 - m[1])) / 100; return reply('減 ' + m[1] + '% 之後係 ' + tidyNumber(pay) + ' 蚊。', m[2] + ' with ' + m[1] + '% off = ' + tidyNumber(pay) + '.'); }],
  [/^(?:都都|你|請問|唔該|,| )*(?:仲|還)?(?:識|會|可以|能|能夠|得)?(?:幫(?:到)?我(?:做|手|忙)?(?:到)?(?:啲|些)?(?:咩|乜|什麼)|(?:識|會|能)(?:做)?(?:啲|些)?(?:咩|乜|什麼)|有(?:啲|些)?(?:咩|乜|什麼)(?:用|功能|本事)|(?:點|怎麼|怎樣)(?:樣)?幫(?:到)?我)(?:嘢|事|東西|忙|手|㗎|呀|啊|呢|嘅|的)*$|^(?:so )?(?:how|what) (?:else )?(?:can|could|do) you (?:help|do|know)(?: me)?(?: with| do| for me)?$|^what are you (?:good )?for$|^(?:show|list|tell) (?:me )?(?:everything|all)(?: that)?(?: the things)? you can do$/i, function () { return help(); }], [/^(?:我)?(?:想|要)(?:看|觀看)(?!醫生|牙|病|清單|天氣|餐牌|菜單|農曆|唔|不)(.{2,12})$/, '我想睇$1'], [/^help me$|^help$|^(?:幫助|幫手|幫幫我|幫下我|點用|點樣用|使用方法|說明)(?:呀|啊)?$/i, function () { return help(); }], [/^(?:錯咗?|唔係|唔啱|不是|不對)(?:喇|呀|啊|咗|了)*$/, function () { return reply('唔好意思,我聽錯咗。再講一次俾我聽呀。', 'Sorry, he heard it wrong. She can say it again.', { buttons: SAY_AGAIN }); }], [/^never ?mind$/i, say2('好,算喇。', 'OK, never mind.')], [/^(?:你)?(?:真係|真|好|咁)(?:叻|勁|乖|聰明|得意|好人|棒)(?:呀|啊)?$|^(?:我)?(?:俾|畀|比|給|给)(?:你)? ?(?:一)?[個个]? ?(?:like|讚|赞|贊)(?: ?(?:你|俾你|畀你|給你|给你|呀|啊|喇|啦|咧|嚟))*$|^(?:you(?:'re| are) (?:so |very )?(?:good|great|smart|cute|awesome)|good (?:job|boy)|great job|nice)$/i, say2('多謝讚賞!', 'Thank you!')],
  [/^(?:split|divide) \$?(\d+(?:\.\d+)?) (?:by|between|among|into|with) (\d+)(?: people| ways)?$/i, '$1除以$2'], [/^(?:take )?(?:an? )?(?:photo|picture) of (?:this|the|my|a)\b.*$|^scan (?:this|the|a)\b.*$/i, 'take a picture'],
  [/^(?:bye|goodbye|bye ?bye|see you|good ?night)$|^(?:拜拜|再見|早唞)(?:呀|啦|喇|都都)*$/i, say2('拜拜!有嘢就撳個紅色掣。', 'Bye! Press the red button any time.')], [/^how(?:'s it going| are you)(?: today| doing)?$|^你好嗎$|^你(?:點呀|今日點)$/i, say2('我好好呀,多謝!想我幫你做咩呢?', 'Fine, thank you! What can he do for her?')],
  [/^(?:what(?:'s| is) your name|who are you)$|^你(?:叫|係|是)(?:咩|乜|什麼|邊)(?:名|名字|人|個|位|誰)*(?:呀|啊)?$|^你是誰$|^請問你(?:係|是)(?:邊位|誰)(?:呀|啊)?$|^你(?:係|是)?(?:叫)?(?:都都|咩都得)(?:呀|啊|嗎|㗎)?$/i, say2('我叫咩都得,你叫我都都就得。我係一隻山羊。', 'He is Mie Dou Duc, a goat. She can call him DouDou.')],
  [/^(?:(?:你)?(?:可唔可以|可以)?(?:講|說)?(?:大|細|小)聲(?:啲|一點|點|些))$|^(?:make it |speak |talk |be |a (?:little|bit) )*(?:louder|quieter|softer)$|^(?:turn )?(?:the )?volume (?:up|down)$|^turn (?:it|the volume) (?:up|down)$|^(?:講|說)?(?:大|細|小)聲(?:啲|一點|點|些)?$|^聽唔清楚?$/i, say2('撳電話左邊嘅音量掣,上面嗰個大聲啲。', 'Use the volume buttons on the left side of the phone.')]
];
function rephrase(text) {
  var x = simpleShai(String(text || '')).trim().replace(/[’‘]/g, "'").replace(/[.!?。！？]+$/, '').replace(/\s+/g, ' '), hi = x.replace(/,? please$/i, '').replace(/^(?:(?:hey|hi|ok|okay|please|都都|doudou)[, ，]+|(?:can|could|would) you (?:please )?|please |幫我|唔該|請)+(?=\S)/i, '');
  for (var k = 0; k < (hi === x ? 1 : 2); k++) for (var i = 0; i < REPHRASE.length; i++) {
    var y = k ? hi : x, m = y.match(REPHRASE[i][0]), to = REPHRASE[i][1];
    if (!m) continue;
    var got = typeof to === 'function' ? to(m) : y.replace(REPHRASE[i][0], to);
    if (got) return got;
  }
  return null;
}
// Translating for her: everything she says is put into English, also "I'm lost" or "my chest hurts". Only stopping and 911 are for him.
function interpret(text) {
  var raw = String(text || '').trim(), bare = raw.replace(/[\s，。！？,.!?]/g, '');
  if (!bare) return null;
  if (/^(?:算|算喇|算啦|算數|取消|返回|停|停止翻譯|夠喇?|夠啦|完喇?|講完喇?|唔好譯喇?|唔好翻譯喇?|返主頁|唔使譯喇?|唔使翻譯喇?|不用翻譯了?|唔使喇?|唔使啦|冇嘢|冇事|cancel|stop|back)$/i.test(bare)) return reply('好,算喇。', 'OK, never mind.');
  if (/^(?:幫我|快啲|快點)*(?:打|撥打|call)(?:電話)?(?:俾|去|到)?(?:911|九一一)$/i.test(bare)) return reply('好,撳一下確認就打。', 'Calling 911. iPhone asks to confirm.', { action: { type: 'open', url: 'tel://911' } });
  if (bare === '揀相') return reply('好,揀張相。', 'Choose a photo.', { action: { type: 'camera', album: true } });
  if (bare === '講嘢翻譯') return reply('撳紅色掣,講中文。', 'Press the red button and speak Chinese.', { pending: { kind: 'say' }, pose: 'GooGooFuse' });
  if (/^(?:幫我|唔該)?(?:影相|影張相|拍照|拍張照|打開相機|開相機|camera|(?:take|snap) (?:a )?(?:photo|picture))$/i.test(bare) || /^(?:open (?:the )?camera|take (?:a )?(?:photo|picture))$/i.test(raw) || /(?:寫|写)(?:咗|緊|住|了)?(?:啲)?(?:咩|乜|什麼)/.test(raw)) return OPEN_CAMERA();
  var words = sayWhat(raw), r = sayFor(words === null ? raw : words);
  if (URGENT.test(swapWords(raw, MIX1)) || /救命/.test(raw)) r.buttons = [{ label: '📞 打 911', text: '打九一一' }];
  return r;
}
// The iPhone's converter writes 晒 ("all") as 曬 ("sun-dry"). Put it back, except where it is about the sun.
function simpleShai(x) { return String(x).replace(/曬(?!衫|被|太陽|乾|相|黑|傷|燈)/g, '晒').replace(/(^|[^禮崇參敬跪膜])拜([一二三四五六日天])(?![神佛祭堂])/g, '$1禮拜$2').replace(/(星期|禮拜) ?6(?!\d|點|:)/g, '$1六').replace(/(星期|禮拜) ?([1-5])(?!\d|點|:)/g, function (a, w, n) { return w + '一二三四五'[n - 1]; }); }
// "quarter to seven" -> 6:45, "half past 8" -> 8:30
function clockWords(x) {
  if (/\bfrom\b/i.test(x)) return x;
  return x.replace(/\b(quarter|half|ten|five|twenty) (to|past|after) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})\b/i, function (a, part, way, hour) {
    var h = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }[hour.toLowerCase()] || +hour, n = { quarter: 15, half: 30, ten: 10, five: 5, twenty: 20 }[part.toLowerCase()];
    if (/to/i.test(way)) { h = h - 1 || 12; n = 60 - n; }
    return h + ':' + (n < 10 ? '0' : '') + n;
  });
}
function alarming0(text) { return URGENT.test(text) || SCAM.test(text) || /救命/.test(text); }
var FREE_WORDS = /^(?:task|web|youtube|near|dest|city)$/;
// From the list of what he can do: a question back, not an example run for her.
function startAsking(s) {
  var r;
  if (/^(?:計數|算數)(?:同|、)?換錢$/.test(s)) { r = reply('計數,定係換錢呀?', 'A sum or money to change? The calculator shows too.', { action: { type: 'calculator' } }); r.written = punctuate('算數,還是換錢呢?'); return r; }
  if (/^(?:幫我)?(?:計數|計下數|算數|計算|用計算機)$/.test(s)) { r = reply('你想計咩呀?例如:八十四加二十。', 'Asks what to work out. The calculator shows too.', { action: { type: 'calculator' } }); r.written = punctuate('你想算什麼呢?例如:八十四加二十。'); return r; }
  if (/^(?:幫我|我想|我要|想)?(?:換錢|换钱|兌換|兑换|找換|找换|換外幣|换外币|匯率|汇率|今日匯率|今天匯率|而家匯率|今日汇率|今天汇率|匯率幾多|汇率多少|exchangerate|currencyexchange|exchangerates?|rates?)$/i.test(s)) { r = reply('等等,我睇下今日嘅匯率。', 'Shows the four default rates.', { action: { type: 'rates' }, pose: 'GoatNotes' }); r.written = punctuate('等等,我看看今天的汇率。'); return r; }
  if (/^(?:外地|外國|其他地方|第二度|第二個地方)(?:而家)?(?:幾點|時間)$|^時差$/.test(s)) { r = reply('你想知邊度幾點呀?例如:廣州。', 'Asks which place.', { pending: { kind: 'fill', before: '', after: '而家幾點' } }); r.written = punctuate('你想知道哪裡幾點呢?例如:廣州。'); return r; }
  if (/^(?:youtube睇咩|睇咩片好?)$/i.test(s)) { r = reply('你想喺 YouTube 睇咩呀?例如:粵劇。', 'Asks what to watch on YouTube.', { pending: { kind: 'fill', before: 'YouTube 睇', after: '' } }); r.written = punctuate('你想在 YouTube 看什麼呢?例如:粵劇。'); return r; }
  if (/^(?:煮咩餸好|整咩餸好|想煮餸|煮咩好|整咩好)$/.test(s)) { r = reply('你想煮咩餸呀?例如:番茄炒蛋。', 'Asks which dish.', { pending: { kind: 'fill', before: '', after: '點整' }, pose: 'GoatChef' }); r.written = punctuate('你想煮什麼菜呢?例如:番茄炒蛋。'); return r; }
  return null;
}

var assistNow = false;
// The iPhone often writes his name as another word that sounds the same. Only where it is plainly a name (calling him, or the app's name) is it put back.
var NAME_ALIKE = '(?:都都|豆豆|兜兜|嘟嘟|度度|多多|杜杜|肚肚|督督|篤篤|都督|dou ?dou|doo ?doo|do ?do|dodo|dudu|du ?du|duo ?duo)';
var CALLING = new RegExp('^((?:喂|嗨|哈囉|哈啰|hello|hi|hey|ok|okay)?[ ,，]*)' + NAME_ALIKE + '(?:呀|啊|喔|哦)?(?:[ ,，]+|(?=[幫帮教你我搵找有而今點点想可請请唔打開开睇看講讲話话喺係听聽再行識识問问]))(?=.)', 'i');
var CALLED_AT_END = new RegExp('[,，](?:呀)?' + NAME_ALIKE + '(?:呀|啊)?$', 'i');
var USING_HIM = new RegExp('((?:教|學|学|睇|看)(?:我|下我|吓我)?(?:點樣|點|怎麼|怎么|怎樣|怎样)?用|^(?:點樣|點|怎麼|怎么|怎樣|怎样)用|^用)' + NAME_ALIKE + '(?=$|[呀啊呢嘅的]|[ ,，])', 'i');
var HIM_HOW = new RegExp('^' + NAME_ALIKE + '(?:點樣|點|怎麼|怎么)用$', 'i');
var ONLY_NAME = new RegExp('^(?:喂|嗨|哈囉|hello|hi|hey)?[ ,，]*' + NAME_ALIKE + '(?:呀|啊|喔|哦)?[ ,，!！?？]*$', 'i');
var YOU_ARE = new RegExp('^你(?:係|是|叫)' + NAME_ALIKE + '(?:呀|啊|嗎|吗|咩)?$', 'i');
function nameFix(s) {
  s = String(s);
  s = s.replace(HIM_HOW, '點用都都').replace(CALLING, function (m, lead) { return /^[A-Za-z]/.test(s.slice(m.length)) ? '' : lead + '都都'; }).replace(CALLED_AT_END, '').replace(USING_HIM, '$1都都').replace(YOU_ARE, '你係都都');
  if (ONLY_NAME.test(s)) return '你好';
  s = s.replace(/(?:咩|乜)(?:都|多|豆)(?:得|德)/g, '咩都得').replace(/\bmie ?dou ?(?:duc|duck|duk|dak)\b|\bmiedouduc\b/gi, 'Mie Dou Duc');
  return s.replace(/\s+/g, ' ').trim();
}

function decide(text, ctx) {
  assistNow = !!(ctx && ctx.assist);
  text = String(text === undefined || text === null ? '' : text).replace(/^(?:please |can you |could you )*(?:teach|show|tell|help) me (?=how to (?:get|go) to |the way to |where )/i, '').replace(/^(?:the )?way to /i, 'how to get to ').replace(/^(?:幫我|唔該)*(?:教|話)(?:我|俾我聽)(?:知)?(?=.{0,3}(?:點|怎).{0,2}(?:去|返))/, '');
  text = nameFix(clockWords(simpleShai(text === undefined || text === null ? '' : text)));
  // She said where to look ("search the internet for ..."): nothing else gets to read the words after it.
  if (!ctx.pending && netQuery(String(text).trim().replace(/[.?!。？！]+$/, '')) && !/you ?tube/i.test(text)) return webSearch(String(text).trim().replace(/[.?!。？！]+$/, ''));
  text = text.replace(/(^|[^A-Za-z])L\.?A\.?(?![A-Za-z])/g, '$1Los Angeles');          // "LA", said in capitals
  if (/^(?:打|call) ?(?:988|九八八)$/i.test(text.trim())) return reply('好,撳一下確認就打。', 'Calling 988. iPhone asks to confirm.', { action: { type: 'open', url: 'tel://988' } });
  if (DESPAIR.test(text) && !/(?:熱|笑|攰|餓|悶)到/.test(text)) return despair();
  // He asked "which place?" or "which dish?": her short answer finishes the sentence.
  if (ctx.pending && ctx.pending.kind === 'fill') {
    var pf = ctx.pending, plainF = String(text).replace(/[\s，。！？,.!?]/g, '');
    ctx = Object.assign({}, ctx, { pending: null });
    if (/^(?:算|算喇|算啦|算數|取消|唔使喇?|唔要喇?|冇嘢|冇事|cancel|never ?mind)$/i.test(plainF)) return reply('好,算喇。', 'OK, never mind.');
    if (plainF.length <= 12 && !intent(text)) text = pf.before + text.trim() + pf.after;
  }
  var asks = !ctx.pending && startAsking(text.replace(/[\s，。！？,.!?]/g, ''));
  if (asks) return asks;
  if (ctx.pending && ctx.pending.kind === 'address' && !URGENT.test(text) && !SCAM.test(text)) {
    var where = text.trim().replace(/^(?:係|喺|地址係|it'?s |the address is )/i, ''), plain0 = where.replace(/[\s，。！？,.!?]/g, ''), keep0 = ctx.pending.who;
    if (/電話簿|contacts?\b/i.test(where)) return pickCard(keep0, ctx.pending.mode);
    if (/^(?:算|算喇|算啦|算數|取消|唔使喇?|唔使啦|唔知(?:道)?|冇嘢|冇事|cancel|stop|no|never ?mind)$/i.test(plain0)) return reply('好,算喇。', 'OK, never mind.');
    if (/\d/.test(where) && plain0.length > 4 && !/(?:點|分鐘|:\d|am|pm)$/i.test(plain0)) {
      var off0 = go(keep0, ctx.pending.mode, null, Object.assign({}, ctx, { people: [{ names: [keep0], address: where }] }));
      if (!off0.action) off0.action = { type: 'keepPlace', name: keep0, address: where };
      return off0;
    }
  }
  // Translating: "唔譯喇" (or the ✓ 翻译完了 button) ends it. Anything else is still for the other person, even "我想返屋企" to a taxi driver.
  if (ctx.pending && ctx.pending.kind === 'say') {
    var flat = String(text).replace(/[\s,，。.!！?？]/g, '');
    if (/^(?:唔(?:使|好|洗)?譯(?:喇|啦|了)?|譯完(?:喇|啦|了)?|翻譯完(?:喇|啦|了)?|唔使再譯|停止翻譯|stop translating)$/i.test(flat)) { var stop = reply('好,唔譯喇。有咩再搵我。', 'Stops translating.', { pending: null }); stop.written = '好，不翻譯了。有事再找我。'; return stop; }
  }
  var tick = !alarming0(text) && !(ctx.pending && ctx.pending.kind === 'say') && !(ctx.translate && sayWhat(text)) && timerTalk(text, ctx); if (tick) return tick;
  if (ctx.pending && ctx.pending.kind === 'say') { if (/^(?:佢|他|她|對方|人哋)(?:講|說)(?:緊|咗)?(?:咩|乜|什麼)(?:呀|啊)?$/.test(text.trim())) return reply('好,請對方講英文。', 'OK. Ask the other person to speak English.', { action: { type: 'hear' } }); var put = interpret(text); if (put) return put; }
  // One question about one phrase: answer it, and then he's listening normally again.
  if (ctx.translate && !ctx.pending) { var ask1 = howSay(text); if (ask1) return Object.assign(sayFor(ask1), { action: { type: 'say', text: ask1, once: true } }); }
  if (ctx.translate && !CAMERA.test(String(text))) { var wanted = sayWhat(text); if (wanted) return interpret(text); }
  // A question that takes any words as its answer keeps them as they are.
  var alarming = URGENT.test(text) || SCAM.test(text) || /救命/.test(text);
  // His own question comes before any looser reading of her words.
  if (ctx.pending && !alarming && !ctx.rephrased && !ctx.swapped && !FREE_WORDS.test(ctx.pending.kind)) {
    var heard0 = clean(fromEnglish(fromMandarin(isMixed(text) ? swapWords(text, MIX1) : text))), direct = heard0 && answer(answerInEnglish(text) || heard0, ctx);
    if (direct) return direct;
  }
  // "唔係呀,係八點" right after an alarm was set: change that one.
  if (!ctx.pending && ctx.last && /^(?:唔係|唔啱|錯咗?|不是|不對|聽錯|no|wrong|改做)/i.test(text.trim())) {
    var meant = clean(fromEnglish(fromMandarin(text))), mine = (ctx.alarms || []).filter(function (a) { return a.id === ctx.last; });
    if (mine.length && findTimes(meant).length) return editAlarm('改做' + (findTimes(meant).length > 1 && /係/.test(meant) ? meant.slice(meant.lastIndexOf('係') + 1) : meant.replace(/^(?:唔係|唔啱|錯咗?|聽錯咗?|改做)(?:呀|啊)?[ ,]*係?/, '')), ctx, mine);
    if (mine.length) return cancelAlarms('', ctx, mine);
  }
  if (!ctx.pending && !ctx.condensed) { var short1 = condensed(text); if (short1) return decide(short1, Object.assign({}, ctx, { condensed: true })); }
  if (!alarming && !ctx.noted && !ctx.mapped && !ctx.lunar && !ctx.pending) { var skip1 = phoneTalk(text, ctx) || flightTalk(text, ctx) || skipTalk(text, ctx) || moonTask(text, ctx) || unwell(text) || whereIsIt(text, ctx); if (skip1) return skip1; var eat1 = wantsToEat(text); if (eat1) return eat1; var luck1 = termTalk(text, ctx) || clashTalk(text, ctx) || almanacTalk(text, ctx); if (luck1) return luck1; var moon1 = lunarTalk(text, ctx); if (moon1) { if (/農曆|初|係/.test(moon1.say) && (!moon1.action || moon1.action.type === 'moon')) moon1.written = moon1.written || moonWritten(moon1.say); return moon1; } }
  if (!alarming && !ctx.noted && !ctx.mapped) { var asked = askList(text, ctx) || whenTalk(text, ctx); if (asked) return asked; var gone0 = dropTalk(text, ctx); if (gone0) return gone0; var keep = remindTalk(text, ctx); if (keep) return keep; }
  if (!ctx.mapped && !alarming && !FREE_WORDS.test((ctx.pending || {}).kind || '')) { var ring = callTalk(text, ctx); if (ring) return ring; var food = recipes(text, ctx); if (food) return food; }
  if (!ctx.mapped && !alarming && !FREE_WORDS.test((ctx.pending || {}).kind || '')) { var onMap = mapsTalk(text, ctx); if (onMap) return onMap; }
  if (!ctx.rephrased && !FREE_WORDS.test((ctx.pending || {}).kind || '') && !alarming) {
    var other = money(text) ? null : rephrase(isMixed(text) ? swapWords(text, MIX1) : text);          // "我要換美金" is money, not a to-do
    if (other && other.say) return other;
    if (other) return decide(other, Object.assign({}, ctx, { rephrased: true }));
  }
  if (isMixed(text) && !ctx.swapped) {
    text = swapWords(text, MIX1).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)(?= (?:pounds?|lbs?|kg|kilos?|cups?|oz|ounces?|grams?|dollars?|bucks?|miles?)\b)/gi, function (x) { return 'onetwothreefourfivesixseveneightnineten'.match(/one|two|three|four|five|six|seven|eight|nine|ten/g).indexOf(x.toLowerCase()) + 1; });
    var asked1 = swapWords(text, MIX2);
    if (URGENT.test(asked1) && !NOT_URGENT.test(asked1)) return sos(text);
    var tried = decide(text, Object.assign({}, ctx, { swapped: true }));
    if (!tried.lost || asked1 === text) return tried;
    var again1 = decide(asked1, Object.assign({}, ctx, { swapped: true }));
    return again1.lost ? tried : again1;
  }
  var plainWords = clean(fromEnglish(fromMandarin(text)));
  if (/^(?:幫我|快啲|快點)*(?:打|撥打|call)(?:電話)?(?:俾|去|到)? ?(?:911|九一一)$/i.test(String(text || '').replace(/[。.!！\s]+$/, ''))) return reply('好,撳一下確認就打。', 'Calling 911. iPhone asks to confirm.', { action: { type: 'open', url: 'tel://911' } });
  if ((URGENT.test(plainWords) || URGENT.test(text) || /救命/.test(text)) && !NOT_URGENT.test(plainWords)) return sos(text);
  if (SCAM.test(plainWords) && !/提我|提醒/.test(plainWords)) return scam();
  if (/^(?:設|改|加|較|set )(?:返|個)?(?:the )?(?:提醒)?(?:嘅)?(?:時間|日期|time|date)$/i.test(String(text).trim())) return reply('揀返日期同時間。', 'Pick the date and time.', { action: { type: 'taskTime' } });
  var cash = money(text) || shoes(text);
  if (cash) return cash.action ? cash : measureWritten(cash);
  var measure = convert(text, ctx);
  if (measure) return measureWritten(measure);
  var total = sum(text);
  if (total) return total;
  if (/計數機|计数机|計算機|计算器|計算器|calculator|幫我計數|我想計數/i.test(text)) { var calc = reply('好,計數機喺度。撳數字,或者講條數俾我聽都得。', 'The calculator is here. Press the keys, or say the sum.', { action: { type: 'calculator' } }); calc.written = punctuate('好,計算機在這裡。按數字,或者說算式給我聽也可以。'); return calc; }
  if (/(?:clock|鬧鐘|闹钟|時鐘) ?(?:app|程式|應用)|^(?:打開|開|open)(?: the)? ?clock$/i.test(String(text || '').replace(/[。.!?？！\s]+$/, ''))) return reply('好,開 Clock。', 'Opening the Clock app.', { action: { type: 'openClock' } });
  if (/^開地圖搵巴士站$/.test(text)) return buses('附近巴士站', {});          // the map button under the nearby buses
  if (/(?:打開|開|open)(?:個|返|下| the)? ?(?:天氣|weather) ?(?:app|程式|應用)?$|(?:天氣|weather) ?app/i.test(String(text || '').replace(/[。.!?？！\s]+$/, ''))) {
    return reply('好,開 Weather。', 'Opening the Weather app.', { action: { type: 'open', url: 'weather://' } });
  }
  var s = clean(fromEnglish(fromMandarin(text)));
  if (!s) return reply('我聽唔到,再撳個掣講多次。', 'Heard nothing. Press the button and try again.', { pending: ctx.pending || null });
  if (ctx.pending && ctx.pending.kind === 'say' && !/^(?:算|算喇|算啦|算數|取消|唔使喇?|唔使啦|冇嘢|冇事)$/.test(s.replace(/\s/g, ''))) return sayFor(String(text).trim());
  // A how-to's own steps win while she is in the middle of one.
  if (ctx.pending) {
    var inWords = answerInEnglish(String(text)), a = answer(inWords || s, ctx);
    if (a) return a;
  }
  if (ctx.meds) { var med = medicineTalk(text, s, ctx); if (med) return med; }
  var bigger = /(?:字|文字|text|font|words?|letters?)(?:體)?.{0,6}(?:大|bigger|larger)|睇唔(?:清楚?|到)(?:啲)?字|(?:bigger|larger) (?:text|font|words|letters)/i.test(text), smaller = /字(?:體)?.{0,4}(?:細|小)(?:啲|點|一點|些)|smaller (?:text|font|words|letters)|(?:text|font) smaller/i.test(text);
  if (/太大/.test(text) && /字/.test(text)) { bigger = false; smaller = true; } else if (/太[細小]/.test(text) && /字/.test(text)) { bigger = true; smaller = false; }
  if (ctx.textSize !== undefined && (bigger || smaller)) {
    if (bigger && ctx.textSize >= 2) return reply('啲字已經最大喇。', 'The text is already the biggest.');
    if (smaller && ctx.textSize <= 0) return reply('啲字已經最細喇。', 'The text is already the smallest.');
    return reply(bigger ? '好,啲字大咗喇。' : '好,啲字細咗喇。', bigger ? 'Text is bigger now.' : 'Text is smaller now.', { action: { type: 'textSize', by: bigger ? 1 : -1 } });
  }
  var more = busAgain(s, ctx) || cityList(text, s, ctx) || shopping(text) || subway(text, s, ctx);
  if (more) return more;
  var english1 = sayWhat(text), inEn = String(text).match(/^點(?:樣|樣樣)?講(.+?)(?:用)?(?:英文|in english)$/i);
  if (inEn) english1 = inEn[1].trim();
  if (english1 !== null && ctx.translate) return sayFor(english1);
  if (ctx.translate && CAMERA.test(String(text))) return reply('好,影張相俾我睇。', 'Opening the camera.', { action: { type: 'camera' } });
  if (/^(?:where(?:'s| is)? |find |show me |i need )?(?:the |a |me )*(?:nearest |closest |nearby )?(?:gas station|gas)s?(?: near(?:by| me)| around here)?\??$/i.test(String(text).trim())) return nearby('附近油站');
  var some = String(text).match(/^(?:幫我|唔該)*搵(?:一)?[間個家](.+)$/);
  if (some && needOf(some[1].trim())) return nearby('附近' + some[1].trim());
  var near = placeNearHer(text);
  if (near) return near;
  if (/^(?:how (?:do|can) i use (?:this|you)(?: app)?|what(?:'s| is) today'?s (?:date|day)|(?:will|do|should) i (?:need|wear|bring) (?:a |my )?(?:jacket|coat|sweater|boots).*)\??$/i.test(String(text).trim()) || (/^(?:i|we) (?:need|have|gotta|got) to /i.test(String(text).trim()) && whenInEnglish(text).when)) { var first = plainEnglish(text, ctx); if (first) return first; }
  if (/\b(?:don'?t (?:let me )?forget|remember to|remind me)\b/i.test(text) && !/\b(?:take|took|medicine|meds?|pills?|vitamins?)\b/i.test(text)) { var keep = plainEnglish(text, ctx); if (keep && !findTimes(whenInEnglish(text).when).length) return keep; }
  var order = englishOrder(text);
  if (order) return decide(order, Object.assign({}, ctx, { pending: null }));
  var clock = otherTime(text, ctx);
  if (clock) return clock;
  var english = inEnglish(text, ctx);
  if (english) return english;
  var named = (ctx.howtos || []).some(function (h) { return [h.title].concat(h.keywords || []).some(function (k) { return k && sameThing(s, k); }); });
  var kind = intent(s);
  if (/刪|移除|取消|攞走|唔要|唔使/.test(s) && !/鬧鐘|鬧鈴/.test(s) && kind !== 'sos' && kind !== 'scam' && kind !== 'addTask') { var gone = deleteTask(s, ctx); if (gone) return gone; }
  switch (kind) {
    case 'sos': return sos(text);
    case 'help': return help();
    case 'gotIt': return reply('好!有需要再叫我。', 'Good! The extra AI help ends. She can call again any time.', { action: { type: 'assistEnd' } });
    case 'backup': return reply('好!我叫救兵嚟幫手。你慢慢講,我哋一齊諗。', 'Okay! He calls for backup. The AI helps for her next few sentences. She can take her time.', { action: { type: 'assist' }, buttons: SAY_AGAIN });
    case 'annoyed': return reply('對唔住呀,我再努力啲。你慢慢講,用你自己嘅講法,我會仔細啲聽。', 'Sorry, he will try harder. She can say it in her own words, and he listens more carefully and reads the last few lines.', { action: { type: 'assist' }, buttons: SAY_AGAIN });
    case 'confused': return reply('唔緊要,慢慢嚟。你想做咩,用你自己嘅講法講俾我聽,我會仔細啲聽。', 'No problem. He listens more carefully now. She can say it in her own words, and he reads the last few lines too.', { action: { type: 'assist' }, buttons: SAY_AGAIN });
    case 'tour': return reply('好呀,我再教你一次。', 'OK. He shows her how to use him again.', { action: { type: 'tour' } });
    case 'addTask': return addTask(s, ctx);
    case 'editAlarm': return editAlarm(s, ctx);
    case 'cancelAlarm': return cancelAlarms(s, ctx);
    case 'listAlarms':
      var l = ctx.alarms || [];
      if (!l.length) return reply('你而家冇較到鬧鐘。', 'There are no alarms set in this app.');
      var w = listWords(l, ctx);
      return reply('你有' + countWord(l.length) + '個鬧鐘:' + w[0] + '。', l.length + ' alarm(s): ' + w[1] + '.');
    case 'setAlarm': return setAlarms(s, ctx);
    case 'listTasks': return listTasks(ctx);
    case 'finishTask': return finishTask(s, ctx);
    case 'time':
      var d = new Date(ctx.now);
      return reply('今日係' + zh(d.getMonth() + 1) + '月' + zh(d.getDate()) + '號,星期' + WEEK[d.getDay()] + ',而家' + sayTime(d.getHours(), d.getMinutes()) + '。',
        'It is ' + WEEK_EN[d.getDay()] + ', ' + enTime(d.getHours(), d.getMinutes()) + '.');
    case 'steps': return steps(s);
    case 'weather': return weather(s, ctx);
    case 'buses': return buses(s, ctx);
    case 'medicines': return medicines(s, ctx);
    case 'nearby': return nearby(s);
    case 'again': return again(ctx);
    case 'openApp': return openApp(s);
    case 'webSearch': return webSearch(s);
    case 'scam': return scam();
    case 'lost': var home = go('屋企', null, null, ctx); home.say = punctuate('唔使驚。') + home.say; home.en = 'Don\'t worry. ' + home.en; return home;
    case 'go': return directions(s, ctx);
    case 'howTo': return /點解|為咩/.test(s) ? webSearch(s) : /youtube/i.test(text) && !named ? youTube(text) : howTo(s, ctx);
    case 'listHowTos': return listHowTos(ctx);
    case 'guides': return openGuides();
    case 'watch': return youTube(text.replace(/^(?:我)?(?:想|要)*(?:聽|睇|看)/, '').replace(/(?:睇|看|聽)(?:下|吓)?[。？?!！]*$/, ''));
  }
  if (named) return howTo(s, ctx);
  var late = plainEnglish(text, ctx) || lastChance(s, String(text), ctx);
  if (late) return late;
  // Two tries failed in a row: he offers the AI, and says plainly not to share personal things while it helps. She decides.
  if (ctx.misses >= 2 && ctx.smart && !ctx.assist) return reply('我好似聽唔明。要唔要搵救兵(AI)幫手?用 AI 嘅時候,請唔好講個人或者敏感嘅資料。', 'He is not understanding her. Ask her: use AI help? Warn her: do not share personal or sensitive information while AI is helping.', { pending: { kind: 'aiHelp' }, buttons: [{ label: '✓ 要', text: '要' }, { label: '✗ 不要', text: '唔要' }] });
  var r = reply(EXAMPLES, 'Not understood: "' + s + '". Read out some examples.');
  // First time: simply try again. The second time in a row: examples of what works.
  r.say = punctuate('唔好意思,我唔明。') + (ctx.misses ? r.say : punctuate('換個講法,再講一次。'));
  if (!ctx.misses) r.en = 'Not understood: "' + s + '". Asks her to say it another way.';
  // A general question: look it up. Anything else: say so, and offer to look it up.
  if (/點解|幾點|幾時|幾多|幾錢|邊個|邊位|邊間|邊度|係咩|咩係|有咩|點算|為咩|多唔多|得唔得|好唔好食/.test(s) && s.length > 3) return webSearch(s);
  // Something wrong with her ("I have a lip blister, what can I do", "我有個疱疹"): a plain Google search
  if (/我.{0,20}(?:可以|應該|要|仲可以).{0,2}(?:做|點|點樣|怎樣|怎麼)(?:啲|些)?(?:咩|乜|什麼|辦|算|好)|點辦|怎麼辦|怎樣辦/.test(s) && s.length > 5) return webSearch(s);
  if (/^我(?:有|生咗|起咗|而家有|隻|個|條|對).{0,8}(?:痛|疹|泡|皰|疱|癢|腫|瘡|爛|血|燒|咳|嗽|暈|嘔|瘀|痕)/.test(s) && s.length > 4) return webSearch(s);
  r.buttons = SAY_AGAIN;
  r.lost = true;
  return r;
}

// English for the EN toggle: button names, and the most common alarm labels.
var BUTTON_EN = [['以後都唔使', 'Never again'], ['要重複', 'Repeat'], ['再講一次', 'Say it again'], ['你識做咩', 'What can he do?'], ['影相睇字', 'Read a photo'], ['附近 bus', 'Buses nearby'], ['☀️ 天氣', 'Weather'], ['打俾屋企人', 'Call family'], ['打電話', 'Call someone'], ['附近診所', 'Clinics nearby'], ['講英文', 'Say it in English'], ['返去第', 'Back to this step'], ['睇農曆', 'Lunar calendar'], ['喺電話簿揀', 'Choose from Contacts'], ['睇 YouTube 片', 'Watch on YouTube'], ['影相', 'Picture or photo'], ['行路', 'Walk'], ['睇片', 'Watch a video'], ['上 Google 睇', 'Read it on Google'], ['要買咩', 'What to buy'], ['喺地圖睇', 'See on the map'], ['都唔係', 'None of these'], ['點去', 'Directions'], ['聽對方講', 'They speak first'], ['唔使提', 'No reminder'], ['自己揀', 'Pick it'], ['每個星期', 'Every week'], ['每個月', 'Every month'], ['每日', 'Every day'], ['一次', 'Just once'], ['今晚七點', '7 PM tonight'], ['明晚七點', '7 PM tomorrow'], ['明早九點', '9 AM tomorrow'], ['朝早九點', '9 AM'], ['下晝三點', '3 PM'], ['夜晚七點', '7 PM'], ['夜晚九點', '9 PM'], ['🌙 夜晚', 'Evening'], ['設提醒時間', 'Set a date and time'], ['睇鬧鐘', 'See her alarms'], ['Clock app', 'Open Clock'], ['睇清單', 'See the list'], ['附近 bus 站', 'Bus stops nearby'], ['加一個', 'Add one'], ['記低一樣', 'Add to list'], ['唔啱', 'No'], ['啱', 'Yes'], ['朝早', 'Morning'], ['下晝', 'Afternoon or evening'], ['Bus / subway', 'Transit'], ['揸車', 'Drive'], ['行路', 'Walk'], ['上 Google', 'Search Google'], ['Uber', 'Uber'], ['下一步', 'Next step'], ['再講', 'Say it again'], ['搞掂', 'Done']];
var LABEL_EN = [['睇牙醫', 'see the dentist'], ['看牙醫', 'see the dentist'], ['買雞蛋', 'buy eggs'], ['倒垃圾', 'take out the trash'], ['淋花', 'water the plants'], ['交租', 'pay the rent'], ['起身', 'wake up'], ['食藥', 'take medicine'], ['吃藥', 'take medicine'], ['看醫生', 'see the doctor'], ['買菜', 'buy groceries'], ['覆診', 'follow-up visit'], ['睇醫生', 'see the doctor'], ['睇牙', 'dentist'], ['買餸', 'buy groceries'], ['買牛奶', 'buy milk'], ['屋企', 'home'], ['唐人街', 'Chinatown']];
function poseFor(r) {
  var a = r.action || (r.pending && r.pending.action) || {}, p = r.pending || {}, u = String(a.url || '');
  if (r.lost) return 'GoatLost';
  if (a.type === 'med') return 'GoatMedicine';
  if (/藥/.test((a.alarms || []).map(function (x) { return x.label; }).join('') + (p.text || '')) || /^Medicine times/.test(r.en)) return 'GoatMedicine';
  if (p.kind === 'mode' || p.kind === 'who' || p.kind === 'dest' || a.type === 'bus' || /google\.com\/maps|bustime|uber/.test(u)) return 'GoatTravel';
  if (a.type === 'shopping' || /食譜|材料|做法|煮|點整|點炒|點蒸|recipe|cook/i.test(a.recent || '') || DISHES.some(function (d) { return d[0].split('|').some(function (n) { return fold(a.recent || '').indexOf(n) >= 0; }); })) return 'GoatChef';
  if (/買|餸/.test(a.title || '')) return 'GoatShopping';
  if (/Task$/.test(a.type || '') || /^task/.test(p.kind || '') || p.kind === 'done' || p.kind === 'delete' || /to do:|to-do list/.test(r.en)) return 'GoatNotes';
  return '';
}
function buttonEnglish(b) {
  for (var i = 0; i < BUTTON_EN.length; i++) if (b.label.indexOf(BUTTON_EN[i][0]) >= 0 && b.label.length < 18 && !b.id) return BUTTON_EN[i][1];
  var t = findTimes(b.label)[0];
  return t && b.id ? enTime(t.hour, t.minute) : '';
}

// Swift calls this with plain text in and out.
function thinkJSON(text, ctxJSON) {
  var ctx = JSON.parse(ctxJSON), r = think(text, ctx), mandarin = ctx.dialect === 'mandarin', uk = ctx.english === 'uk';
  LABEL_EN.forEach(function (p) { r.en = r.en.split(p[0]).join(p[1]); });
  r.buttons = (r.buttons || []).map(function (b) {
    var own = b.id && !findTimes(b.label).length;                 // her own to-do title: leave as is
    if (r.pending && r.pending.kind === 'again') return { label: toMandarin(b.label), text: b.text, en: '' };
    return { label: own ? b.label : toMandarin(b.label), text: b.text, en: uk ? british(buttonEnglish(b)) : buttonEnglish(b), note: b.note || '', card: b.id === 'person' || b.id === 'place' ? b.id : '', row: !!b.row, soft: !!b.soft };
  });
  // On screen: always standard written Chinese. Out loud: Cantonese, unless the family picked Mandarin.
  r.show = r.written || toMandarin(r.say);
  if (mandarin) r.say = r.show;
  // 咕咕 keeps the almanac and the family's how-tos. Her bubble has only the answer; out loud, 都都 says he asked her.
  if ((r.action && r.action.type === 'moon' && !r.opened) || r.asked) r.say = (mandarin ? '我問問咕咕。她說,' : '等我問下咕咕。佢話,').replace(/,/g, '，') + r.say;
  if (uk) r.en = british(r.en);
  r.pose = r.pose || poseFor(r);
  r.list = !!r.list || /^\d+ to do:|^The to-do list is empty|^\d+ alarm\(s\)/.test(r.en);     // show the list itself, with its buttons
  return JSON.stringify(r);
}
if (typeof module !== 'undefined') module.exports = { tripJSON: tripJSON, moonMonthJSON: moonMonthJSON, moonOf: moonOf, flightStateJSON: flightStateJSON, flightFindJSON: flightFindJSON, feastOn: feastOn, luckOf: luckOf, think: think, thinkJSON: thinkJSON, lunarDaysJSON: lunarDaysJSON, weatherJSON: weatherJSON, busJSON: busJSON, nearBusJSON: nearBusJSON, fillMedJSON: fillMedJSON, photoJSON: photoJSON, moneyJSON: moneyJSON, subwayJSON: subwayJSON, plainChinese: plainChinese, numbersKept: numbersKept, numbersKeptJSON: numbersKeptJSON, timeJSON: timeJSON, findTimes: findTimes, findDelay: findDelay, clean: clean };
