// Everyday sentences, written without looking at the rules. [what she says, what should happen]
// Kept apart from tests/run.js on purpose: never edit a phrase to make it pass.
module.exports = [
['聽日六點半叫醒我', 'alarm'], ['七點三個字叫我', 'alarm'], ['一個鐘頭之後提我熄火', 'alarm'], ['幫我set個鬧鐘朝早六點', 'alarm'], ['明天早上六點半叫我', 'alarm'], ['下星期二十點提我去睇醫生', 'todo'], ['唔使叫我起身喇', 'alarm'], ['聽日嗰個鬧鐘幾點', 'alarm'], ['半個鐘後叫我食飯', 'alarm'], ['wake me up at 7 tomorrow', 'alarm'], ['set an alarm for 6 30 am', 'alarm'], ['鬧鐘改遲半個鐘', 'alarm'],
['記得買豉油', 'todo'], ['寫低要交電話費', 'todo'], ['我有咩未做', 'todo'], ['買咗雞蛋喇', 'todo'], ['買蛋同麵包', 'todo'], ['幫我記住攞藥', 'todo'], ['清單有咩', 'todo'], ['我交咗電費喇', 'todo'], ['add eggs to my list', 'todo'], ['what is on my list', 'todo'], ['唔使買牛奶喇', 'todo'],
['點去法拉盛圖書館', 'go'], ['我想返屋企', 'go'], ['帶我去最近嘅醫院', 'go|near'], ['由屋企去唐人街點搭車', 'go'], ['怎麼坐車去八大道', 'go'], ['開車去Costco', 'go'], ['幫我叫架的士返屋企', 'go'], ['我唔識返屋企', 'go'], ['how do I get to Elmhurst hospital', 'go'], ['去機場要點去', 'go'],
['附近有冇銀行', 'near'], ['邊度有得食點心', 'near'], ['最近嘅超市喺邊', 'near'], ['我要入油', 'near'], ['哪裡有廁所', 'near'], ['附近的藥房', 'near'],
['Q28仲有幾耐', 'bus'], ['架巴士幾時嚟呀', 'bus'], ['下一班車幾點', 'bus'], ['巴士來了沒有', 'bus'], ['最近嘅巴士站', 'bus'],
['今日凍唔凍', 'weather'], ['使唔使著外套', 'weather'], ['出街要唔要帶遮', 'weather'], ['聽日會唔會落雪', 'weather'], ['香港熱唔熱', 'weather'], ['明天天氣怎麼樣', 'weather'], ['is it going to rain today', 'weather'], ['星期六天氣好唔好', 'weather'],
['加州而家幾點', 'time'], ['廣州嗰邊係咪夜晚', 'time'], ['北京時間幾點', 'time'], ['而家幾點呀', 'time'], ['今日星期幾', 'time'],
['我食咗血壓藥', 'med'], ['今日食咗藥未呀', 'med'], ['每日食一粒阿士匹靈', 'med'], ['add my blood pressure pills', 'med'], ['夜晚十點提我食安眠藥', 'med|alarm'], ['我嘅藥幾點食', 'med'],
['番薯糖水點煮', 'search'], ['搵下粵劇睇', 'search'], ['YouTube 睇太極', 'search'], ['糖尿病食得咩', 'search'], ['美國總統係邊個', 'search'], ['豉油雞食譜', 'search'], ['how to make congee', 'search'], ['Costco今日開到幾點', 'search|near'], ['play teresa teng songs on youtube', 'search'],
['三十六加四十八', 'sum'], ['買嘢五十六蚊俾一百蚊找幾多', 'sum'], ['72 divided by 3', 'sum'], ['六十蚊打八折幾錢', 'sum'],
['我心口好痛', 'sos'], ['我跌親起唔到身', 'sos'], ['有人打電話話我中咗獎要俾錢', 'scam'], ['有人叫我買gift card', 'scam'],
['點樣用洗衣機', 'search|howto'], ['再嚟一次', 'again'], ['你識做咩', 'help']
];
