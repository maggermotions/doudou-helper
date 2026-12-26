// Pictures of labels and menus
// ---------- photos: food labels and menus ----------
// Words that machine translation often gets wrong on labels and menus. Written Chinese, because she reads these.
var FOOD = {
  'butylene glycol': '丁二醇', 'dipropylene glycol': '二丙二醇', 'glycerin': '甘油', '1,2-hexanediol': '1,2-己二醇', 'panthenol': '泛醇', 'sodium hyaluronate': '透明质酸钠', 'allantoin': '尿囊素', 'centella asiatica extract': '积雪草提取物', 'cetearyl alcohol': '鲸蜡硬脂醇', 'fragrance': '香料', 'parfum': '香料', 'sorbitol': '山梨糖醇', 'calcium propionate': '丙酸钙', 'green bean': '绿豆', 'chicken meat floss': '鸡肉松',
  'water': '水', 'sugar': '糖', 'cane sugar': '蔗糖', 'brown sugar': '红糖', 'salt': '盐', 'sea salt': '海盐', 'corn syrup': '玉米糖浆', 'high fructose corn syrup': '高果糖玉米糖浆', 'honey': '蜂蜜', 'flour': '面粉', 'wheat flour': '小麦面粉', 'enriched flour': '强化面粉', 'enriched wheat flour': '强化小麦面粉', 'whole wheat flour': '全麦面粉', 'corn starch': '玉米淀粉', 'cornstarch': '玉米淀粉', 'modified food starch': '改性淀粉', 'modified corn starch': '改性玉米淀粉',
  'milk': '牛奶', 'skim milk': '脱脂牛奶', 'nonfat milk': '脱脂牛奶', 'cream': '奶油', 'butter': '牛油', 'cheese': '芝士', 'whey': '乳清', 'egg': '鸡蛋', 'eggs': '鸡蛋', 'egg whites': '蛋白', 'soy': '大豆', 'soybean': '大豆', 'soybeans': '大豆', 'soy lecithin': '大豆卵磷脂', 'soy sauce': '酱油', 'soybean oil': '大豆油', 'wheat': '小麦', 'wheat gluten': '小麦麸质', 'gluten': '麸质', 'peanut': '花生', 'peanuts': '花生', 'tree nuts': '坚果', 'almonds': '杏仁', 'cashews': '腰果', 'walnuts': '核桃', 'sesame': '芝麻', 'sesame oil': '芝麻油', 'fish': '鱼', 'shellfish': '贝壳类海鲜', 'crustacean shellfish': '虾蟹类', 'shrimp': '虾', 'crab': '蟹', 'lobster': '龙虾', 'oyster': '蚝', 'oysters': '蚝', 'clams': '蚬',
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
// A nutrition panel and an ingredient list printed side by side are read one column at a time.
function columns(all) {
  var panel = all.filter(function (l) { return /nutrition facts|servings? size|^\W*calories|total fat|total carb|^\W*protein/i.test(l.t); }), head = all.filter(function (l) { return /^\W*ingred[il1]ents?\b/i.test(l.t); })[0];
  if (!panel.length || !head) return [all];
  var left = Math.min.apply(null, panel.map(function (l) { return l.x; })), bottom = Math.max.apply(null, panel.map(function (l) { return l.y + l.h; }));
  // a list printed under the panel is not beside it
  if (Math.abs(left - head.x) < 0.25 || head.y >= bottom) return [all];
  var edge = Math.max(left, head.x) - 0.04;
  return [all.filter(function (l) { return l.x < edge; }), all.filter(function (l) { return l.x >= edge; })];
}
// An aisle sign with two lists side by side is read one side, then the other. It must show an aisle letter or number;
// anything that could be a sentence, a form or a table stays as rows.
function signColumns(all) {
  var words = all.filter(function (l) { return /[A-Za-z]{2}/.test(l.t); }).sort(function (a, b) { return a.x - b.x; });
  var right = 0, gap = 0, edge = 0;
  words.forEach(function (l, i) {
    if (i && l.x - right > gap) { gap = l.x - right; edge = l.x; }
    right = Math.max(right, l.x + l.w);
  });
  var aisle = all.some(function (l) { return /^(?:aisle\b.*|[a-z]|\d{1,2})$/i.test(l.t); });
  var table = words.some(function (l) { return /^[a-z]|:$|\b(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|satur|sun)(?:day)?\b|\b(?:closed|open)\b/.test(l.t) || /\b(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day|closed)\b/i.test(l.t); });
  if (gap < 0.08 || !aisle || table) return [all];
  // back in top-to-bottom order within each side
  var sides = [false, true].map(function (second) { return all.filter(function (l) { return (l.x >= edge) === second; }); });
  var lists = sides.every(function (side) {
    var named = side.filter(function (l) { return /[A-Za-z]{2}/.test(l.t); });
    return named.length >= 3 && named.filter(function (l) { return /\d/.test(l.t); }).length * 3 < named.length;
  });
  return lists ? sides : [all];
}
function rowsOf(all) {
  // pieces at the same height belong to one row
  var rows = [];
  all.forEach(function (l) {
    var r = rows[rows.length - 1], mid = l.y + l.h / 2;
    if (r && Math.abs(mid - r.mid) < Math.min(l.h, r.h) * 0.55) { r.parts.push(l); r.mid = (r.mid * (r.parts.length - 1) + mid) / r.parts.length; } else rows.push({ parts: [l], mid: mid, h: l.h });
  });
  rows.forEach(function (r) { r.parts.sort(function (a, b) { return a.x - b.x; }); r.t = r.parts.map(function (p) { return p.t; }).join('  '); });
  return rows;
}
// lines: [{ t, x, y, w, h }] as the iPhone read them; 0 to 1, y counted from the top.
var DRUG = /\bdrug facts\b|\binactive ingredients?\b/i;
function readPhoto(lines) {
  var all = (lines || []).map(function (l) { return { t: String(l.t || '').trim(), x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 0.02 }; }).filter(function (l) { return l.t; });
  all.sort(function (a, b) { return (a.y + a.h / 2) - (b.y + b.h / 2); });
  var rows = [];
  columns(all).forEach(function (column) { rows = rows.concat(rowsOf(column)); });
  var full = rows.map(function (r) { return r.t; }).join('\n');
  // medicine is only translated, every line: no summary, no call-outs, never "too much text"
  if (DRUG.test(full) || (/\bactive ingredients?\b/i.test(full) && /\bpurposes?\b/i.test(full))) {
    var drug = readPlain(rows); drug.tooMuch = false;
    return drug;
  }
  var nutrition = readNutrition(rows), label = /\bingred[il1]ents?\b/i.test(full) ? readLabel(full) : null;
  if (nutrition || (label && label.items.length)) {
    label = label || { items: [], lists: 0 };
    var allergies = readAllergies(full);
    var words = labelWords(nutrition, label.items);
    return { kind: 'label', items: label.items, lists: label.lists, nutrition: nutrition ? nutrition.rows : [], words: words, contains: allergies.contains, may: allergies.may };
  }
  var PRICE = /(?:^|\s)\$?\s?(\d{1,3}\.\d{2})\b|(?:^|\s)\$\s?(\d{1,3})\b(?!%)/, priced = all.filter(function (l) { return PRICE.test(l.t); }).length;
  if (priced >= 2) return readMenu(rows, PRICE);
  var blocks = [];
  signColumns(all).forEach(function (column) { blocks = blocks.concat(rowsOf(column)); });
  return readPlain(blocks);
}
// ---------- ingredient lists ----------
var INGREDIENTS_HEAD = /\bingred[il1]ents?\b\s*[:;.]?\s*/ig;
var LIST_END = /\b(?:contains?\b\s*:|contains? (?:milk|eggs?|fish|soy|wheat|peanut|tree|shell|sesame)|allerg|may contain|distributed|manufactured|made in|made on|produced|nutrition facts|net wt|best (?:by|before)|keep (?:refrigerated|frozen)|refrigerate|product of|store in|warning|caution|directions|www\.|www )/i;
// What one thing on a list is, in one plain line. No health claims. Everyday words (water, sugar, salt) have none on purpose.
var ABOUT = {
  'wheat flour': ['用小麦磨成的面粉。', 'Flour ground from wheat.'], 'soybean oil': ['用大豆榨的食用油。', 'Cooking oil pressed from soybeans.'], 'palm oil': ['用棕榈果榨的油。', 'Oil pressed from palm fruit.'], 'canola oil': ['用油菜籽榨的油。', 'Oil pressed from canola seeds.'],
  'sorbitol': ['一种甜味剂，也帮食物保持湿润。', 'A sweetener that also keeps food moist.'], 'calcium propionate': ['用来防止面包等发霉。', 'Helps stop bread and baked food going mouldy.'], 'potassium sorbate': ['用来防止发霉，让食物放得久一点。', 'Stops mould so food keeps longer.'], 'sodium benzoate': ['用来让食物和饮料放得久一点。', 'Helps food and drinks keep longer.'], 'sodium nitrite': ['腌肉用的，保持颜色和防止变坏。', 'Used in cured meat to keep its colour and stop spoiling.'],
  'citric acid': ['有酸味，也帮食物保鲜。', 'Adds sourness and helps keep food fresh.'], 'ascorbic acid': ['就是维生素 C，也帮食物保鲜。', 'Vitamin C, which also helps keep food fresh.'], 'soy lecithin': ['从大豆来的，帮油和水混合。', 'From soybeans. Helps oil and water mix.'], 'xanthan gum': ['让液体变稠一点。', 'Makes liquids thicker.'], 'guar gum': ['让食物变稠一点。', 'Makes food thicker.'], 'carrageenan': ['从海藻来的，让食物变稠。', 'From seaweed. Makes food thicker.'],
  'modified food starch': ['加工过的淀粉，让食物变稠。', 'Treated starch that makes food thicker.'], 'modified corn starch': ['加工过的玉米淀粉，让食物变稠。', 'Treated corn starch that makes food thicker.'], 'maltodextrin': ['从淀粉做的粉，常用来增加份量和甜味。', 'A powder made from starch that adds bulk and some sweetness.'], 'dextrose': ['一种糖，通常用玉米做。', 'A kind of sugar, usually made from corn.'], 'high fructose corn syrup': ['用玉米做的甜糖浆。', 'A sweet syrup made from corn.'], 'corn syrup': ['用玉米做的糖浆。', 'Syrup made from corn.'],
  'monosodium glutamate': ['就是味精，增加鲜味。', 'MSG, which adds savoury taste.'], 'natural flavor': ['从植物或动物来的调味成分。', 'Flavouring that comes from plants or animals.'], 'natural flavors': ['从植物或动物来的调味成分。', 'Flavouring that comes from plants or animals.'], 'artificial flavor': ['人工做的调味成分。', 'Flavouring that is made artificially.'], 'artificial flavors': ['人工做的调味成分。', 'Flavouring that is made artificially.'], 'caramel color': ['让食物颜色变深。', 'Makes food a darker colour.'],
  'whey': ['做芝士时剩下的牛奶部分。', 'The part of milk left over from making cheese.'], 'gelatin': ['从动物来的，让食物结成啫喱。', 'From animals. Makes food set like jelly.'], 'yeast extract': ['从酵母来的，增加鲜味。', 'From yeast. Adds savoury taste.'], 'sucralose': ['一种代糖。', 'A sugar substitute.'], 'aspartame': ['一种代糖。', 'A sugar substitute.'],
  'red 40': ['人工的红色色素。', 'An artificial red colour.'], 'yellow 5': ['人工的黄色色素。', 'An artificial yellow colour.'], 'yellow 6': ['人工的黄色色素。', 'An artificial orange-yellow colour.'], 'blue 1': ['人工的蓝色色素。', 'An artificial blue colour.'],
  'glycerin': ['帮皮肤保持水分。', 'Helps skin hold water.'], 'butylene glycol': ['帮皮肤保湿，也让产品容易涂开。', 'Helps skin stay moist and the product spread.'], 'dipropylene glycol': ['让产品容易涂开。', 'Helps the product spread.'], '1,2-hexanediol': ['帮保湿，也帮产品保存。', 'Helps with moisture and keeps the product from spoiling.'], 'panthenol': ['维生素 B5，帮皮肤保湿。', 'Vitamin B5, which helps skin stay moist.'], 'sodium hyaluronate': ['玻尿酸的一种，帮皮肤保水。', 'A form of hyaluronic acid that holds water.'], 'hydrolyzed hyaluronic acid': ['玻尿酸的一种，帮皮肤保水。', 'A form of hyaluronic acid that holds water.'], 'allantoin': ['让皮肤感觉舒服柔软。', 'Leaves skin feeling soft and calm.'], 'centella asiatica extract': ['积雪草的提取物，常用来舒缓皮肤。', 'From the cica plant, often used to soothe skin.'], 'cetearyl alcohol': ['让面霜变滑的脂肪醇，不是会令皮肤干的酒精。', 'A fatty alcohol that smooths cream. Not the drying kind.'], 'xanthan': ['让液体变稠一点。', 'Makes liquids thicker.'], 'disodium edta': ['帮产品保持稳定。', 'Helps the product stay stable.'], 'fragrance': ['让产品有香味。', 'Gives the product a smell.'], 'parfum': ['让产品有香味。', 'Gives the product a smell.']
};
// Worth a second look. Preservatives are not called out (most food has them).
var WATCH = [
  [/high[- ]fructose corn syrup/i, '高果糖玉米糖浆', 'high fructose corn syrup'], [/partially hydrogenated/i, '部分氢化油', 'partially hydrogenated oil'], [/sodium nitrite/i, '亚硝酸钠', 'sodium nitrite'],
  [/\bred (?:no\.? ?)?40\b/i, '红色40号色素', 'Red 40'], [/\byellow (?:no\.? ?)?5\b/i, '黄色5号色素', 'Yellow 5'], [/\byellow (?:no\.? ?)?6\b/i, '黄色6号色素', 'Yellow 6'], [/\bblue (?:no\.? ?)?1\b(?!\d)/i, '蓝色1号色素', 'Blue 1'],
  [/\b(?:dextrose|maltodextrin|glucose syrup|cane syrup)\b/i, '别名的糖', 'sugar under another name'],
  // Drying alcohols only: fatty alcohols (cetearyl, cetyl, stearyl, C14-22) are not these.
  [/^(?:alcohol(?: denat\.?)?|sd alcohol(?: [\w-]+)?|denatured alcohol|ethanol|isopropyl alcohol)$/i, '酒精', 'alcohol'],
  [/^(?:fragrance|parfum|perfume)\b/i, '香料', 'fragrance']
];
function watchOf(name) { for (var i = 0; i < WATCH.length; i++) if (WATCH[i][0].test(name)) return { zh: WATCH[i][1], en: WATCH[i][2] }; return null; }
// Split at commas, but keep what is inside brackets with its own ingredient: "Chicken Floss (chicken, sugar)".
function splitList(body) {
  var out = [], word = '', depth = 0;
  for (var i = 0; i < body.length; i++) {
    var c = body[i], next = body[i + 1] || ' ';
    if (c === '(' || c === '[' || c === '{') depth++;
    if ((c === ')' || c === ']' || c === '}') && depth) depth--;
    var number = c === ',' && /\d/.test(body[i - 1] || '') && /\d/.test(next);      // "1,2-Hexanediol"
    if (!depth && !number && (/[,;:]/.test(c) || (c === '.' && /\s/.test(next)))) { out.push(word); word = ''; } else word += c;
  }
  out.push(word);
  return depth ? splitList(body.replace(/[()[\]{}]/g, ',')) : out;      // a bracket the camera missed must not swallow the rest
}
function ingredientItem(x) {
  var open = x.search(/[([{]/), name = tidyFood(open > 0 ? x.slice(0, open) : x).replace(/ and(?:\/or)?$/i, ''), inside = open > 0 ? x.slice(open).replace(/[\s.]+$/, '') : '';
  var key = name.toLowerCase().replace(/^organic /, ''), w = watchOf(name), about = ABOUT.hasOwnProperty(key) ? ABOUT[key] : null;
  // a watch-out inside the brackets counts too
  if (!w && inside) splitList(inside.replace(/[()[\]{}]/g, ',')).forEach(function (part) { w = w || watchOf(tidyFood(part)); });
  return { en: name + (inside ? ' ' + inside : ''), name: name, zh: foodWord(name), price: '', note: '', head: false, about: about ? about[0] : '', aboutEn: about ? about[1] : '', watch: w ? w.zh : '', watchEn: w ? w.en : '' };
}
// The product's name printed above a later list: the nearest line before the heading that has a size on it.
function productName(before) {
  var lines = before.split('\n').slice(-6);
  for (var i = lines.length - 1; i >= 0; i--) if (/\b\d+(?:\.\d+)? ?(?:ml|g|oz|fl)\b/i.test(lines[i]) && lines[i].length < 60) return lines[i].trim();
  return '';
}
// Every "contains" on the packet counts, not only the first. "Contains no nuts" doesn't. Found even if the list's heading was missed.
function readAllergies(full) {
  var flat = full.replace(/-\n(?=[a-z])/g, '').replace(/\s*\n\s*/g, ' ');
  var allergy = function (re) {
    var plain = flat.replace(/contains?:? (?:less than )?\d+ ?%[^:,.]*(?:of)?:?/ig, ' ').replace(/(?:contains? no|does not contain|free (?:of|from)|no)\b[^.;:]{0,80}?(?=\bcontains?\b|[.;:)]|$)/ig, ' '), all = new RegExp(re.source, 'ig'), found = [], a;
    while ((a = all.exec(plain))) { (a[1].match(ALLERGENS) || []).forEach(function (w) { w = w.toLowerCase(); if (found.indexOf(w) < 0) found.push(w); }); all.lastIndex = a.index + 8; }
    return found;
  };
  var has1 = allergy(/(?:(?<!may )\bcontains?\s*:?|\ballergens?(?: information)?\s*:)\s*([^.]{2,120})/i), may = allergy(/(?:may contain|facility that (?:also )?(?:processes|handles))(?: traces of)?\s*:?\s*([^.]{2,120})/i);
  return { contains: has1, may: may.filter(function (w) { return has1.indexOf(w) < 0; }) };
}
function readLabel(full) {
  var text = full.replace(/-\n(?=[a-z])/g, ''), flat = text.replace(/\s*\n\s*/g, ' ');
  var heads = [], m; INGREDIENTS_HEAD.lastIndex = 0;
  // "5 types of centella asiatica extract ingredients and panthenol" is a sentence, not a heading
  while ((m = INGREDIENTS_HEAD.exec(text))) {
    var atStart = /^[\s•*]*$/.test(text.slice(text.lastIndexOf('\n', m.index) + 1, m.index)), next = text.charAt(m.index + m[0].length);
    if (/[:;]/.test(m[0]) || (atStart && !/[a-z]/.test(next))) heads.push({ at: m.index, end: m.index + m[0].length });
  }
  var items = [];
  heads.forEach(function (h, n) {
    var body = text.slice(h.end, n + 1 < heads.length ? heads[n + 1].at : text.length).replace(/\s*\n\s*/g, ' ').replace(/\b(\d),(\d)- (?=[A-Z])/g, '$1,$2-');
    body = body.replace(/contains?:? (?:less than )?\d+ ?% (?:or less\b ?)?(?:of\b ?)?(?:each of\b ?)?(?:the following)?\s*:?/ig, ', ').replace(/less than \d+ ?% (?:of )?:?/ig, ', ');
    body = body.replace(/\b(red|yellow|blue|green)\s*(?:no\b\.?|#)\s*(?=\d)/ig, '$1 ');
    var stop = body.search(LIST_END);
    if (stop > 5) body = body.slice(0, stop);
    if (heads.length > 1) { var title = productName(text.slice(0, h.at)); if (title) items.push({ en: title, name: title, zh: '', price: '', note: '', head: true, about: '', aboutEn: '', watch: '', watchEn: '' }); }
    var seen = {};          // the same thing may be on two lists, but not twice on one
    splitList(body).forEach(function (x) {
      x = x.trim();
      var it = ingredientItem(x.replace(/\s*\bsku\b\s*#?\s*\d+/i, '')), k = it.name.toLowerCase();
      if (/^(?:sku|item)\b|^#\s*\d{4}/i.test(it.name) || it.name.length < 2 || !/[a-z]{2}/i.test(it.name) || seen[k] || it.name.length > 60) return;
      seen[k] = 1; items.push(it);
    });
  });
  return { items: items.slice(0, 250), lists: heads.length };
}
// ---------- nutrition facts ----------
// FDA daily values (2,000 calories): total fat 78 g, saturated fat 20 g, cholesterol 300 mg, sodium 2300 mg, added sugars 50 g. "High" is 20% or more.
var NUTRIENTS = [
  ['totalFat', /total fat/i, '总脂肪', 'Total fat'], ['satFat', /sat(?:urated|\.)? fat/i, '饱和脂肪', 'Saturated fat'], ['transFat', /trans\.? fat/i, '反式脂肪', 'Trans fat'],
  ['cholesterol', /cholest(?:erol|\.)?/i, '胆固醇', 'Cholesterol'], ['sodium', /sodium(?! (?:nitr|benz|citr|hyal|bicarb))/i, '钠', 'Sodium'],
  ['carbs', /total carb(?:ohydrates?|\.)?/i, '总碳水化合物', 'Total carbohydrate'], ['fiber', /(?:dietary )?fib(?:er|re)/i, '膳食纤维', 'Dietary fiber'],
  ['addedSugar', /(?:incl(?:udes|\.)?[^\n]{0,20}?added sugars?|added sugars?)/i, '添加糖', 'Added sugars'], ['sugar', /total sugars?|\bsugars\b/i, '总糖', 'Total sugars'],
  ['protein', /protein/i, '蛋白质', 'Protein'], ['vitaminD', /vit(?:amin|\.)?\s*d\b/i, '维生素 D', 'Vitamin D'], ['vitaminA', /vit(?:amin|\.)?\s*a\b/i, '维生素 A', 'Vitamin A'], ['vitaminC', /vit(?:amin|\.)?\s*c\b/i, '维生素 C', 'Vitamin C'],
  ['calcium', /calcium(?! propion)/i, '钙', 'Calcium'], ['iron', /\biron\b/i, '铁', 'Iron'], ['potassium', /potassium(?! sorb)/i, '钾', 'Potassium']
];
var GOOD = { fiber: 1, potassium: 1, vitaminD: 1, vitaminA: 1, vitaminC: 1, calcium: 1, iron: 1 };
var UNIT = { g: '克', mg: '毫克', mcg: '微克' };
// The footnote lists a whole day's amounts, not this food's.
var FOOTNOTE_STARTS = /based on a 2000 ?calorie|calories:?\s+2000\s+2500/i;
var FOOTNOTE_PIECE = /daily value ?\(dv\)|tells you how much|general nutrition|calories a day\b|2,?000 calories a\b|^\s*day is used/i;
var DAY_LIMITS = /less than\s*(?:\d[\d.]*\s*m?g\b.*\d\s*m?g\b|(?:65|80|20|25|300|2300|2400)\s*m?g\b)/i;
// Where the next nutrient's name starts, so one never takes another's number.
function upToNextName(text, key) {
  var end = text.length;
  NUTRIENTS.forEach(function (n) { if (n[0] !== key) { var i = text.search(n[1]); if (i >= 0 && i < end) end = i; } });
  return text.slice(0, end);
}
function readNutrition(rows) {
  var lines = rows.map(function (r) { return r.parts.map(function (p) { var at = p.t.search(FOOTNOTE_PIECE); return at < 0 ? p.t : p.t.slice(0, at); }).join('  ').replace(/[\u3400-\u9fff\uff00-\uffef【】]+/g, ' ').replace(/(\D) ?\/ ?|() ?\/ ?(?=\D)/g, '$1 ').replace(/  +/g, '  ').replace(/\bO ?(?=(?:m|mc)?g\b)/g, '0').replace(/(\d),(\d{3})/g, '$1$2'); }), all = lines.join('\n');
  if (!/nutrition facts/i.test(all) && !(/servings? size/i.test(all) && /calories/i.test(all))) return null;
  for (var f = 0; f < lines.length; f++) if (FOOTNOTE_STARTS.test(lines[f])) { lines = lines.slice(0, f); break; }
  lines = lines.filter(function (t) { return !DAY_LIMITS.test(t); });
  var out = [], calories = null, serving = '', per = '';
  lines.forEach(function (t, i) {
    var m, next = String(lines[i + 1] || '');
    if (!serving && (m = t.match(/servings? size\s*:?\s*(.*)/i))) { var both = m[1] + ' ' + (/^\s*[\d(]/.test(next) ? next : ''), g = both.match(/(\d+(?:\.\d+)?) ?(g|ml)\b/i); serving = g ? g[1] + (g[2].toLowerCase() === 'g' ? ' 克' : ' 毫升') : m[1].trim(); }
    if (!per && (m = t.match(/(\d+(?:\.\d+)?) servings? per (?:container|package|box)/i) || t.match(/servings? per (?:container|package|box)\s*:?\s*(?:about |approx\.? )?(\d+(?:\.\d+)?)/i))) per = m[1];
    var c = t.replace(/calories from fat\s*\d*/ig, '');
    if (calories === null && /calories/i.test(c) && !/calories (?:a day|per day)|2000|per gram|\$\s?\d|\d\.\d{2}\b/i.test(c)) {
      m = upToNextName(c.slice(c.search(/calories/i)), 'calories').match(/calories\D{0,10}?(\d{1,4})\b/i) || next.match(/^\s*(\d{1,4})\s*$/);
      if (m) calories = +m[1];
    }
  });
  NUTRIENTS.forEach(function (n) {
    for (var i = 0; i < lines.length; i++) {
      // "Added sugars" is not the total
      var line = n[0] === 'sugar' ? lines[i].replace(/(?:incl[^\n]{0,20}?)?added sugars?.*$/i, '') : lines[i];
      var at = line.search(n[1]);
      if (at < 0 || /ingred[il1]ents?/i.test(line)) continue;
      var found = line.match(n[1])[0], before = line.slice(0, at), after = upToNextName(line.slice(at + found.length), n[0]);
      if (/\b(?:no|zero|without)\s*$/i.test(before)) continue;      // "No added sugars" is a claim, not an amount
      if (n[0] !== 'addedSugar' && /^\s*\d+(?:\.\d+)?\s*m?g\s*$/i.test(before)) continue;      // "0g Trans Fat" on the front of the packet
      // "Includes 10g Added Sugars 20%": the amount sits inside the name
      var amount = (n[0] === 'addedSugar' && found.match(/(\d+(?:\.\d+)?) ?(mcg|mg|g)\b/i)) || after.match(/^[^\d%]{0,12}?(\d+(?:\.\d+)?) ?(mcg|mg|g)\b/i) || (n[0] === 'addedSugar' && before.match(/(\d+(?:\.\d+)?) ?(mcg|mg|g)\s*$/i));
      var pct = after.match(/^[^%A-Za-z]{0,6}?(?:\d+(?:\.\d+)? ?(?:mcg|mg|g)\b)?[^%A-Za-z]{0,20}?(\d{1,3}) ?%/) || after.match(/^[^%]{0,8}?(\d{1,3}) ?%/);
      if (!amount && !pct) continue;
      out.push({ key: n[0], zh: n[2], en: n[3], under: !!amount && /<\s*\d+(?:\.\d+)?\s*(?:mcg|mg|g)\b/i.test(after.slice(0, 20)), amount: amount ? +amount[1] : null, unit: amount ? amount[2].toLowerCase() : '', dv: pct ? +pct[1] : null });
      break;
    }
  });
  // one stray word is not a panel: a menu that mentions nutrition stays a menu
  if (out.length + (calories !== null ? 1 : 0) < 2) return null;
  out.forEach(function (x) {
    var a = x.amount, d = x.dv, high = function (limit) { return (d !== null && d >= 20) || (a !== null && a >= limit); };
    x.flag = (x.key === 'addedSugar' && (a !== null ? a >= 7.5 : d >= 15)) || (x.key === 'transFat' && a > 0) || (x.key === 'totalFat' && high(15.6)) || (x.key === 'satFat' && high(4)) || (x.key === 'sodium' && high(460)) || (x.key === 'cholesterol' && high(60));
    x.good = !!GOOD[x.key] && d !== null && d >= 20;
    var amount = a !== null ? (x.under ? '不到 ' : '') + a + ' ' + UNIT[x.unit] : '';
    // the row shows the amount; the share of a day is said when she taps it
    x.value = amount || '占一天 ' + d + '%';
    x.spoken = [x.zh, amount, d !== null ? '占一天的 ' + d + '%' : ''].filter(Boolean).join('，');
  });
  var top = [];
  if (serving) top.push({ key: 'serving', zh: '每份', en: 'Serving size' + (per ? ' · ' + per + ' per container' : ''), value: serving, spoken: '每份，' + serving, flag: false, good: false });
  if (calories !== null) top.push({ key: 'calories', zh: '热量', en: 'Calories', value: String(calories), spoken: '热量，' + calories + ' 卡路里，占一天的 ' + Math.round(calories / 20) + '%', flag: calories >= 400, good: false });
  return { rows: top.concat(out), calories: calories, serving: serving };
}
// What Goo Goo says about a label: the short summary and what to watch. Only what was found; never that something is absent.
function labelWords(n, items) {
  var show = [], say = [], en = [], warn = [], warnSay = [], warnEn = [];
  if (n) {
    var head = [], headEn = [];
    if (n.serving) { head.push('一份 ' + n.serving); headEn.push('One serving is ' + n.serving.replace(' 克', ' g').replace(' 毫升', ' ml')); }
    if (n.calories !== null) { head.push(n.calories + ' 卡路里' + (n.calories >= 400 ? '，占一天的 ' + Math.round(n.calories / 20) + '%' : '')); headEn.push(n.calories + ' calories' + (n.calories >= 400 ? ', ' + Math.round(n.calories / 20) + '% of a day' : '')); }
    if (head.length) { show.push(head.join('，') + '。'); say.push(show[0]); en.push(headEn.join(', ') + '.'); }
    n.rows.forEach(function (x) {
      if (!x.flag || x.key === 'calories') return;
      // the share of a day is said here only when the label gives no amount
      var dv = x.amount === null && x.dv !== undefined ? x.dv : null;
      var much = (x.amount !== null ? '，' + x.value : ''), muchEn = x.amount !== null ? ': ' + x.amount + ' ' + x.unit : '';
      var day = dv !== null ? '，占一天的 ' + dv + '%' : '';
      if (x.key === 'transFat') { warn.push('有反式脂肪' + much); warnSay.push('有反式脂肪' + much); warnEn.push('Trans fat' + muchEn); return; }
      warn.push(x.zh + '很高' + much + day); warnSay.push(x.zh + '好高' + much + (dv !== null ? '，佔一日嘅 ' + dv + '%' : ''));
      warnEn.push('High ' + x.en.toLowerCase() + muchEn + (dv !== null ? ', ' + dv + '% of a day' : ''));
    });
  }
  var names = [], namesEn = [];
  items.forEach(function (x) { if (x.watch && names.indexOf(x.watch) < 0) { names.push(x.watch); namesEn.push(x.watchEn); } });
  if (names.length) { warn.push('成分有' + names.join('、')); warnSay.push('成分有' + names.join('、')); warnEn.push('Ingredients include ' + namesEn.join(', ')); }
  if (warn.length) { show.push('注意：' + warn.join('；') + '。'); say.push('注意，' + warnSay.join('；') + '。'); en.push(warnEn.join('. ') + '.'); }
  if (n) {
    var good = n.rows.filter(function (x) { return x.good; });
    if (good.length) { var g = good.map(function (x) { return x.zh; }).join('、'); show.push('含丰富' + g + '。'); say.push('有好多' + g + '。'); en.push('High in ' + good.map(function (x) { return x.en.toLowerCase(); }).join(', ') + '.'); }
  }
  // nothing to tell her: only how to hear a line, never what the photo is
  if (!show.length) { show.push('按一下，我读给你听。'); say.push('撳一下，我讀俾你聽。'); en.push('Tap a line to hear it.'); }
  return { show: show.join(''), say: say.join(''), en: en.join(' ') };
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
// A starting number, to be tuned on a real phone.
var TOO_MANY = 30;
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
  return { kind: 'text', items: items.slice(0, 200), contains: [], may: [], tooMuch: rows.length > TOO_MANY };
}
function photoJSON(json) {
  var r = readPhoto(JSON.parse(json).lines), zhOf = function (w) { return foodWord(w) || foodWord(w.replace(/s$/, '')) || w; };
  r.containsEn = r.contains.slice(); r.mayEn = r.may.slice(); r.contains = r.contains.map(zhOf); r.may = r.may.map(zhOf);
  r.items.forEach(function (x) { if (/[一-鿿]/.test(x.en) && !x.zh) x.zh = fold(x.en); });
  return JSON.stringify(r);
}
