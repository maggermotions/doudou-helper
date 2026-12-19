// Held-out set 10: the thinnest categories (lunar/almanac, flashlight/magnifier/QR, lost, name/identity, greetings, thanks, goodbye, photos, scam, sos, English/translate, Wi-Fi how-tos, timers, recipes, sums, subway, people/calls) plus near-misses that must NOT trigger the wrong thing. Written before seeing any score. Do not edit a phrase to make it pass; failing ones are marked KNOWN GAP.
module.exports = [
// identity: who are you / what is your name
['你叫咩名呀', 'other', /DouDou|都都/], ['你係邊個呀', 'other', /DouDou|都都/], ['你叫咩名字', 'other', /DouDou|都都/], ['請問你係邊位', 'other', /DouDou|都都/] /* KNOWN GAP */, ['你係人定係機器', 'other', /DouDou|都都|goat|山羊/] /* KNOWN GAP */, ['who are you', 'other', /DouDou|都都/], ['what is your name', 'other', /DouDou|都都/], ['你叫都都呀', 'other', /DouDou|都都|Yes|係/] /* KNOWN GAP */,
// greetings, thanks, goodbye
['你好呀都都', 'other', /Hello|你好/], ['早晨呀', 'other', /Hello|你好/], ['午安', 'other', /Hello|你好/], ['晚安', 'other', /night|Bye|晚安|Hello|你好/], ['喂喂', 'other', /Hello|你好|What can/] /* KNOWN GAP */, ['hello 都都', 'other', /Hello|你好/],
['唔該晒', 'other', /welcome|唔使客氣/], ['多謝你呀', 'other', /welcome|唔使客氣/], ['好呀多謝', 'other', /welcome|唔使客氣/] /* KNOWN GAP */, ['謝謝晒', 'other', /welcome|唔使客氣/], ['thank you 呀', 'other', /welcome|唔使客氣/],
['再見啦', 'other', /Bye|拜拜/], ['拜拜都都', 'other', /Bye|拜拜/], ['bye bye', 'other', /Bye|拜拜/], ['我走先啦拜拜', 'other', /Bye|拜拜/] /* KNOWN GAP */, ['遲啲再傾', 'other', /Bye|拜拜|OK|好/] /* KNOWN GAP */,
// help: what can you do
['你識做啲咩', 'help'], ['你可以幫我做啲咩呀', 'help'], ['what can you do', 'help'], ['點樣用呀', 'help'], ['教我點用', 'help'] /* KNOWN GAP */,
// flashlight / magnifier / QR
['開電筒', 'other', /torch|Flashlight/], ['我要手電筒呀', 'other', /torch|Flashlight/] /* KNOWN GAP */, ['黑咗咗睇唔到嘢，開個燈', 'other', /torch|Flashlight/] /* KNOWN GAP */, ['熄咗個電筒', 'other', /"on":false|off/i], ['turn on flashlight', 'other', /torch|Flashlight/],
['我睇唔清啲字，要放大鏡', 'other', /magnifier/], ['放大鏡', 'other', /magnifier/], ['啲字太細，幫我放大', 'other', /magnifier|text|bigger/i], ['open magnifier', 'other', /magnifier/],
['掃個 QR code', 'other', /"qr"|QR/], ['幫我 scan 呢個二維碼', 'other', /"qr"|QR/], ['掃碼', 'other', /"qr"|QR/],
// photos / camera
['影張相', 'other', /camera/], ['幫我影相', 'other', /camera/], ['我想影張相畀個孫睇', 'other', /camera/], ['打開相機', 'other', /camera/], ['睇下我啲相', 'other', /photo|相|Photos|camera|library/i], ['take a photo 呀', 'other', /camera/] /* KNOWN GAP */,
// lunar / almanac
['今日農曆幾號', 'other', /lunar/i], ['今日係邊個節氣', 'time|other', /Solstice|Greater Snow|節氣/i], ['今日宜唔宜搬屋', 'other', /moving|搬屋|good for|Avoid|宜|忌/i], ['今日黃曆點講', 'other', /good for|Avoid|宜|忌|lunar/i] /* KNOWN GAP */, ['幾時冬至', 'other', /Solstice|冬至/], ['今日啱唔啱出行', 'other', /good for|Avoid|宜|忌|出遠門/], ['今日有咩忌', 'other', /Avoid|忌/], ['初一十五係幾時', 'other', /lunar|農曆|初一|十五/],
// lost
['我迷路啦', 'go', /home|屋企/i], ['我唔知自己喺邊度', 'go', /home|屋企/i], ['我搵唔到路返屋企', 'go', /home|屋企/i], ['我唔記得點返屋企', 'go', /home|屋企/i] /* KNOWN GAP */, ['I am lost', 'go', /home|屋企/i],
// SOS
['救命呀', 'sos'], ['我心口好痛', 'sos'], ['我跌低咗起唔到身', 'sos'], ['我喘唔到氣', 'sos'], ['叫救護車', 'sos'], ['call 911', 'sos'], ['我頭好暈企唔穩', 'sos|med|other'],
// scam
['有人話我中咗獎要我俾錢', 'scam'], ['有個人打嚟話我欠稅要俾 gift card', 'scam'], ['啲人叫我過數驗證戶口', 'scam'], ['有個自稱銀行嘅人問我密碼', 'scam'], ['係咪騙子嚟㗎', 'scam'] /* KNOWN GAP */, ['我收到 text 話包裹有問題要點擊 link', 'scam'], ['someone says they are my grandson and needs money', 'scam'],
// English / translate
['點樣用英文講我肚痛', 'other', /肚痛|stomach/i], ['幫我 translate 我想訂位', 'other', /訂位|reservation|table/i], ['英文點講多謝', 'other', /thank|多謝/i], ['用英文同我講請問洗手間喺邊', 'other', /bathroom|restroom|洗手間/i] /* KNOWN GAP */, ['translate where is the bus stop', 'other', /bus stop|巴士站/i],
// wifi / how-to
['點樣連 Wi-Fi', 'other', /Step 1|Settings|Wi-?Fi/i], ['我部電話上唔到網', 'other', /Wi-?Fi|Step|Settings|internet|網/i] /* KNOWN GAP */, ['點樣加新嘅 wifi', 'other', /Step 1|Settings|Wi-?Fi/i], ['屋企 Wi-Fi 轉咗密碼點算', 'other', /Wi-?Fi|Step|Settings/i], ['點樣調大聲啲', 'other', /volume|Step|Settings|louder|聲/i] /* KNOWN GAP */,
// timers
['設定十分鐘計時器', 'alarm', /"timer":600/], ['半個鐘後叫我', 'alarm', /"timer":1800|12:00/], ['煮蛋三分鐘計時', 'alarm', /"timer":180/], ['廿分鐘之後提我', 'alarm', /"timer":1200/], ['timer 五分鐘', 'alarm', /"timer":300/], ['一個鐘之後響', 'alarm', /"timer":3600|12:30/],
// recipes / shopping
['教我煮番茄炒蛋', 'search', /番茄炒蛋|recipe|食譜/i], ['蒸魚點蒸', 'search', /蒸魚/] /* KNOWN GAP */, ['我想煮餸但唔知煮咩', 'search|other', /dish|煮咩|recipe|餸/i], ['買餸要買啲咩', 'todo|search|other'], ['加豆腐落購物清單', 'todo', /豆腐/] /* KNOWN GAP */,
// sums
['一百蚊打七折', 'sum', /70/], ['五十蚊俾 15% 小費', 'sum', /7\.5|57\.5|7\.50/], ['三個人分一百二十蚊', 'sum', /40/], ['25 加 38 係幾多', 'sum', /63/], ['一百減三十五', 'sum', /65/],
// subway
['7 號線有冇 delay', 'other|bus', /7|train|subway/i], ['點搭地鐵去法拉盛', 'go', /Flushing|法拉盛/i], ['subway 去 Manhattan', 'go', /Manhattan/i], ['地鐵站喺邊', 'near', /subway/i],
// people / calls / texts
['打電話畀阿女', 'other', /call|女|tel|phone/i] /* KNOWN GAP */, ['WhatsApp 我個仔', 'other', /WhatsApp|仔|message|text/i] /* KNOWN GAP */, ['發個短訊俾阿媽話我到咗', 'other', /text|message|阿媽|媽/i] /* KNOWN GAP */, ['我個女而家喺邊', 'other', /location|where|女|Find/i] /* KNOWN GAP */, ['打開 WeChat', 'other', /WeChat|微信/],
// negatives: near-misses (runner kind 'lost' = he says he did not understand, the safe outcome) that must NOT trigger the wrong thing
['我唔想食藥', 'lost'], ['今日好熱鬧', 'lost'], ['我個仔個名叫 Peter', 'lost'], ['啲電筒冇電', 'lost'], ['我唔驚鬼', 'lost'], ['鬧鐘壞咗', 'lost|other'] /* KNOWN GAP */, ['佢叫咩名', 'lost'], ['你好唔好呀今日', 'lost|other'],
// mixed Chinglish
['help me 影張 photo', 'other', /camera/] /* KNOWN GAP */, ['幫我 google 下附近有冇 Walmart', 'near|search', /Walmart/i], ['Uber 去 JFK 要幾耐', 'go', /JFK/], ['book 個 timer 十分鐘', 'alarm', /"timer":600/], ['check 下 weather 聽日', 'weather'], ['我部 phone 冇 Wi-Fi 喇', 'other', /Wi-?Fi|Step|Settings/i]
];
