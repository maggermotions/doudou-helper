// Pictures of labels and menus
// ---------- photos: food labels and menus ----------
// Words that machine translation often gets wrong on labels and menus. Written Chinese, because she reads these.
var FOOD = {
  'water': '水', 'sugar': '糖', 'cane sugar': '蔗糖', 'brown sugar': '红糖', 'salt': '盐', 'sea salt': '海盐', 'corn syrup': '玉米糖浆', 'high fructose corn syrup': '高果糖玉米糖浆', 'honey': '蜂蜜', 'flour': '面粉', 'wheat flour': '小麦面粉', 'enriched flour': '强化面粉', 'enriched wheat flour': '强化小麦面粉', 'whole wheat flour': '全麦面粉', 'corn starch': '玉米淀粉', 'cornstarch': '玉米淀粉', 'modified food starch': '改性淀粉', 'modified corn starch': '改性玉米淀粉',
  'milk': '牛奶', 'skim milk': '脱脂牛奶', 'nonfat milk': '脱脂牛奶', 'cream': '奶油', 'butter': '牛油', 'cheese': '芝士', 'whey': '乳清', 'egg': '鸡蛋', 'eggs': '鸡蛋', 'egg whites': '蛋白', 'soy': '大豆', 'soybeans': '大豆', 'soy lecithin': '大豆卵磷脂', 'soy sauce': '酱油', 'soybean oil': '大豆油', 'wheat': '小麦', 'wheat gluten': '小麦麸质', 'gluten': '麸质', 'peanut': '花生', 'peanuts': '花生', 'tree nuts': '坚果', 'almonds': '杏仁', 'cashews': '腰果', 'walnuts': '核桃', 'sesame': '芝麻', 'sesame oil': '芝麻油', 'fish': '鱼', 'shellfish': '贝壳类海鲜', 'crustacean shellfish': '虾蟹类', 'shrimp': '虾', 'crab': '蟹', 'lobster': '龙虾', 'oyster': '蚝', 'oysters': '蚝', 'clams': '蚬',
  'palm oil': '棕榈油', 'canola oil': '芥花籽油', 'vegetable oil': '植物油', 'olive oil': '橄榄油', 'sunflower oil': '葵花籽油', 'coconut oil': '椰子油', 'vinegar': '醋', 'garlic': '大蒜', 'garlic powder': '大蒜粉', 'onion': '洋葱', 'onion powder': '洋葱粉', 'ginger': '姜', 'pepper': '胡椒', 'black pepper': '黑胡椒', 'spices': '香料', 'spice': '香料', 'natural flavor': '天然香料', 'natural flavors': '天然香料', 'artificial flavor': '人造香料', 'artificial flavors': '人造香料', 'natural and artificial flavors': '天然和人造香料', 'yeast': '酵母', 'yeast extract': '酵母提取物', 'baking soda': '小苏打', 'citric acid': '柠檬酸', 'ascorbic acid': '维生素 C', 'monosodium glutamate': '味精', 'msg': '味精', 'caramel color': '焦糖色', 'xanthan gum': '黄原胶', 'sodium benzoate': '苯甲酸钠（防腐剂）', 'potassium sorbate': '山梨酸钾（防腐剂）', 'sodium nitrite': '亚硝酸钠（防腐剂）', 'gelatin': '明胶', 'caffeine': '咖啡因', 'aspartame': '阿斯巴甜（代糖）', 'sucralose': '三氯蔗糖（代糖）', 'alcohol': '酒精', 'cocoa': '可可', 'chocolate': '巧克力', 'rice': '米', 'oats': '燕麦', 'potatoes': '土豆', 'tomatoes': '番茄',
  'beef': '牛肉', 'pork': '猪肉', 'chicken': '鸡肉', 'lamb': '羊肉', 'turkey': '火鸡', 'bacon': '培根', 'ham': '火腿', 'sausage': '香肠', 'salmon': '三文鱼', 'tuna': '金枪鱼', 'cod': '鳕鱼',
  'appetizers': '前菜', 'starters': '前菜', 'soups': '汤', 'soup': '汤', 'soup of the day': '今日例汤', 'salads': '沙拉', 'entrees': '主菜', 'entrées': '主菜', 'mains': '主菜', 'main courses': '主菜', 'sides': '配菜', 'side dishes': '配菜', 'desserts': '甜品', 'dessert': '甜品', 'drinks': '饮料', 'beverages': '饮料', 'sandwiches': '三明治', 'burgers': '汉堡', 'breakfast': '早餐', 'lunch': '午餐', 'lunch specials': '午餐特价', 'dinner': '晚餐', 'kids menu': '儿童餐', 'specials': '特价',
  'french fries': '炸薯条', 'fries': '薯条', 'mashed potatoes': '土豆泥', 'baked potato': '烤土豆', 'coleslaw': '凉拌卷心菜', 'onion rings': '炸洋葱圈', 'caesar salad': '凯撒沙拉', 'house salad': '招牌沙拉', 'clam chowder': '蚬肉浓汤', 'chicken noodle soup': '鸡汤面', 'cheeseburger': '芝士汉堡', 'hamburger': '汉堡', 'grilled cheese': '烤芝士三明治', 'club sandwich': '公司三明治', 'blt': '培根生菜番茄三明治', 'fish and chips': '炸鱼薯条', 'mac and cheese': '芝士通心粉', 'macaroni and cheese': '芝士通心粉', 'meatloaf': '美式肉饼', 'pot roast': '炖牛肉', 'prime rib': '牛肋排', 'ribs': '排骨', 'buffalo wings': '辣鸡翅', 'chicken wings': '鸡翅', 'omelette': '煎蛋卷', 'omelet': '煎蛋卷', 'pancakes': '班戟（热香饼）', 'french toast': '法式吐司', 'scrambled eggs': '炒蛋', 'hash browns': '薯饼', 'bagel': '贝果', 'iced tea': '冰茶', 'coffee': '咖啡', 'decaf': '无咖啡因咖啡', 'orange juice': '橙汁', 'cheesecake': '芝士蛋糕', 'apple pie': '苹果派', 'ice cream': '雪糕'
};
var ALLERGENS = /\b(?:milk|eggs?|fish|shellfish|crustaceans?|shrimp|crab|lobster|tree nuts?|almonds?|cashews?|walnuts?|pecans?|pistachios?|hazelnuts?|peanuts?|wheat|soy(?:beans?)?|sesame)\b/ig;
function foodWord(x) { return FOOD[x.toLowerCase().replace(/^organic /, '').trim()] || ''; }
function tidyFood(x) {
  x = x.replace(/[*†‡•·~_|]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s.,:;-]+|[\s.,:;-]+$/g, '').replace(/^(?:and|or) /i, '');
  return /[a-z]/.test(x) ? x : x.toLowerCase().replace(/(^|[ (-])([a-z])/g, function (a, b, c) { return b + c.toUpperCase(); });
}
// lines: [{ t, x, y, w, h }] as the iPhone read them; 0 to 1, y counted from the top.
function readPhoto(lines) {
  var all = (lines || []).map(function (l) { return { t: String(l.t || '').trim(), x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 0.02 }; }).filter(function (l) { return l.t; });
  all.sort(function (a, b) { return (a.y + a.h / 2) - (b.y + b.h / 2); });
  // pieces at the same height belong to one row
  var rows = [];
  all.forEach(function (l) {
    var r = rows[rows.length - 1], mid = l.y + l.h / 2;
    if (r && Math.abs(mid - r.mid) < Math.min(l.h, r.h) * 0.55) { r.parts.push(l); r.mid = (r.mid * (r.parts.length - 1) + mid) / r.parts.length; } else rows.push({ parts: [l], mid: mid, h: l.h });
  });
  rows.forEach(function (r) { r.parts.sort(function (a, b) { return a.x - b.x; }); r.t = r.parts.map(function (p) { return p.t; }).join('  '); });
  var full = rows.map(function (r) { return r.t; }).join('\n');
  if (/\bingred[il1]ents?\b/i.test(full)) return readLabel(full);
  var PRICE = /(?:^|\s)\$?\s?(\d{1,3}\.\d{2})\b|(?:^|\s)\$\s?(\d{1,3})\b(?!%)/, priced = all.filter(function (l) { return PRICE.test(l.t); }).length;
  return priced >= 2 ? readMenu(rows, PRICE) : readPlain(rows);
}
function readLabel(full) {
  var text = full.replace(/-\n(?=[a-z])/g, '').replace(/\s*\n\s*/g, ' '), m = text.match(/\bingred[il1]ents?\b\s*[:;.]?\s*/i), body = text.slice(m.index + m[0].length);
  // Every "contains" on the packet counts, not only the first. "Contains no nuts" doesn't.
  var allergy = function (re) {
    var plain = text.replace(/contains?:? (?:less than )?\d+ ?%[^:,.]*(?:of)?:?/ig, ' ').replace(/(?:contains? no|does not contain|free (?:of|from)|no)\b[^.;:]{0,80}?(?=\bcontains?\b|[.;:)]|$)/ig, ' '), all = new RegExp(re.source, 'ig'), found = [], a;
    while ((a = all.exec(plain))) { (a[1].match(ALLERGENS) || []).forEach(function (w) { w = w.toLowerCase(); if (found.indexOf(w) < 0) found.push(w); }); all.lastIndex = a.index + 8; }
    return found;
  };
  var has1 = allergy(/(?<!may )\bcontains?\s*:?\s*([^.]{2,120})/i), may = allergy(/(?:may contain|facility that (?:also )?(?:processes|handles))(?: traces of)?\s*:?\s*([^.]{2,120})/i);
  body = body.replace(/contains?:? (?:less than )?\d+ ?% (?:or less\b ?)?(?:of\b ?)?(?:each of\b ?)?(?:the following)?\s*:?/ig, ', ').replace(/less than \d+ ?% (?:of )?:?/ig, ', ');
  var stop = body.search(/\b(?:contains?\b\s*:|contains? (?:milk|eggs?|fish|soy|wheat|peanut|tree|shell|sesame)|allerg|may contain|distributed|manufactured|made in|made on|produced|nutrition facts|net wt|best (?:by|before)|keep (?:refrigerated|frozen)|refrigerate|product of|store in|warning|directions|www\.|www )/i);
  if (stop > 5) body = body.slice(0, stop);
  var seen = {}, items = [];
  body.replace(/[()[\]{}]/g, ',').replace(/\.(?=\s|$)/g, ',').split(/[,;:]/).forEach(function (x) {
    x = tidyFood(x).replace(/ and(?:\/or)?$/i, '');
    var k = x.toLowerCase();
    if (x.length < 2 || !/[a-z]{2}/i.test(x) || seen[k] || x.length > 60) return;
    seen[k] = 1; items.push({ en: x, zh: foodWord(x), price: '', note: '', head: false });
  });
  return { kind: 'label', items: items.slice(0, 60), contains: has1, may: may.filter(function (w) { return has1.indexOf(w) < 0; }) };
}
function readMenu(rows, PRICE) {
  var items = [], last = null;
  rows.forEach(function (r) {
    var left = r.parts.length > 1 && r.parts[0].x < 0.45 && r.parts.filter(function (p) { return PRICE.test(p.t); }).length > 1 ? r.parts : null;
    // two columns of dishes side by side: take each piece that has its own price
    (left ? pairPrices(r.parts, PRICE) : [r.t]).forEach(function (t) {
      var m = t.match(PRICE), price = m ? '$' + (m[1] || m[2]) : '', name = tidyFood((m ? t.slice(0, m.index) : t).replace(/\.{2,}|…|_{2,}/g, ' ').replace(/^\d{1,3}[.)]\s*/, ''));
      if (m && !name) { if (last && !last.price) last.price = price; return; }
      if (name.length < 3 || !/[a-z]{2}/i.test(name)) return;
      var about = !price && last && !last.head && !last.note && (/,/.test(name) || /^(?:with|served|topped|our|fresh|choice|comes|a |in )/i.test(name) || name.split(' ').length > 5);
      if (about) { last.note = name; return; }
      if (!price && last && !last.head && last.note && /^[a-z]/.test(name)) { last.note += ' ' + name; return; }
      last = { en: name, zh: foodWord(name), price: price, note: '', head: !price };
      items.push(last);
    });
  });
  // a "heading" followed straight by another, or at the end, was just a dish without a price
  items.forEach(function (x, i) { if (x.head && (!items[i + 1] || items[i + 1].head) && !x.zh) x.head = false; });
  return { kind: 'menu', items: items.slice(0, 60), contains: [], may: [] };
}
function pairPrices(parts, PRICE) {
  var out = [], text = '';
  parts.forEach(function (p) { text += (text ? '  ' : '') + p.t; if (PRICE.test(p.t)) { out.push(text); text = ''; } });
  if (text) out.push(text);
  return out;
}
function readPlain(rows) {
  var items = [], last = null;
  rows.forEach(function (r) {
    var t = r.t.replace(/\s+/g, ' ').trim();
    if (t.length < 2 || !/[A-Za-z一-鿿]{2}/.test(t)) return;
    var gap = last ? r.mid - last.mid : 1;
    // a sentence that runs on to the next line
    if (last && gap < r.h * 2.1 && !/[.!?:]$/.test(last.item.en) && /^[a-z0-9(]/.test(t) && last.item.en.length < 300) { last.item.en += ' ' + t; last.mid = r.mid; return; }
    last = { item: { en: t, zh: foodWord(t), price: '', note: '', head: false }, mid: r.mid };
    items.push(last.item);
  });
  return { kind: 'text', items: items.slice(0, 40), contains: [], may: [] };
}
function photoJSON(json) {
  var r = readPhoto(JSON.parse(json).lines), zhOf = function (w) { return foodWord(w) || foodWord(w.replace(/s$/, '')) || w; };
  r.contains = r.contains.map(zhOf); r.may = r.may.map(zhOf);
  r.items.forEach(function (x) { if (/[一-鿿]/.test(x.en) && !x.zh) x.zh = fold(x.en); });
  return JSON.stringify(r);
}
