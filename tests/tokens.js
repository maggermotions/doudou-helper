// The style guide is the source (design/tokens.json is a copy of its tokens.json).
// This fails when Theme.swift differs from it, when a screen types its own shadow,
// or when a bare style number appears that was not there before.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const guide = JSON.parse(read('design/tokens.json'));
const theme = read('MieDouDuc/Screens/Parts/Theme.swift');
const fails = [];
const same = (what, code, want) => { if (code !== want) fails.push(`${what}: Theme.swift has ${code}, the guide has ${want}`); };

// Colours
const colour = {};
for (const m of theme.matchAll(/static let (\w+) = Color\(hex: 0x([0-9A-Fa-f]{6})\)(?:\.opacity\(([\d.]+)\))?/g)) {
  const [r, g, b] = [0, 2, 4].map(i => parseInt(m[2].slice(i, i + 2), 16));
  colour[m[1]] = m[3] ? `rgba(${r},${g},${b},${Number(m[3])})` : '#' + m[2].toLowerCase();
}
const colourName = {
  'weather-card': 'weatherCardFill', 'quiet-ink': 'quietInk', 'deep-red': 'deepRed', 'soft-red': 'softRed', 'warn-yellow': 'warnYellow', 'jade-ink': 'jadeInk', 'pale-jade': 'paleJade', 'off-fill': 'offFill', 'off-words': 'offWords',
  'tile-bus-top': 'busTop', 'tile-bus': 'busBottom', 'tile-bus-edge': 'busBorder', 'tile-bus-ink': 'busInk',
  'tile-weather-top': 'weatherTop', 'tile-weather': 'weatherBottom', 'tile-weather-edge': 'weatherBorder', 'tile-weather-ink': 'weatherInk',
  'tile-todo-top': 'todoTop', 'tile-todo': 'todoBottom', 'tile-todo-edge': 'todoBorder', 'tile-todo-ink': 'todoInk',
};
for (const t of guide.color.tokens) {
  if (t.name === 'card') continue; // plain white
  const want = t.value.day.replace(/0\.(\d*?)0+\)$/, '0.$1)');
  same(`colour ${t.name}`, colour[colourName[t.name] || t.name], want);
}

// Sizes: every `name = number` inside Theme.swift
const num = {};
for (const line of theme.split('\n')) {
  const block = line.match(/enum (\w+) \{/);
  if (block) num.block = block[1];
  for (const m of line.split('//')[0].matchAll(/(\w+)(?:: CGFloat)? = (-?\d+(?:\.\d+)?)\b(?!x)/g)) num[`${num.block}.${m[1]}`] = Number(m[2]);
}
const px = v => parseFloat(v);
const value = name => num[name];
const t = 'DouDouTheme.';
const sizes = {
  'space-line': 'Space.line', 'space-inline': 'Space.inline', 'space-gap': 'Space.gap', 'space-inset': 'Space.inset',
  'space-edge': 'Space.edge', 'space-section': 'Space.section',
  'radius-box': t + 'cornerRadius', 'radius-tile': t + 'tileCornerRadius',
  'tap-min': t + 'minTapTarget', 'chip-height': t + 'chipHeight', 'button-height': t + 'buttonHeight', 'row-height': t + 'minRowHeight',
  'tap-emergency': t + 'emergencyHeight', 'tap-talk': t + 'talkButtonHeight', 'disc': t + 'discBaseSize', 'disc-max': t + 'discMaxSize', 'keyboard-button': t + 'keyboardButton',
  'tile-height': t + 'tileHeight', 'tile-value-foot': t + 'tileValueFoot', 'home-talk-gap': t + 'homeTalkGap',
  'hand-height': t + 'handHeight', 'hand-ring': t + 'handRing', 'hand-line': t + 'handLine',
  'tab-underline': t + 'tabUnderline', 'page-dot': t + 'pageDot', 'swipe-distance': t + 'swipeDistance',
};
for (const family of ['spacing', 'radius', 'size']) {
  for (const tok of guide[family].tokens) {
    if (tok.name === 'radius-pill') continue; // a capsule, not a number
    same(tok.name, value(sizes[tok.name]), px(tok.value));
  }
}
const textName = { 'screen-title': 'screenTitle', 'talk-button': 'talkButton', answer: 'body' };
for (const style of guide.type.groups[0].styles) {
  const name = textName[style.name] || style.name;
  const got = name === 'small' ? value(t + 'smallText') : value('Text.' + name);
  same(`text ${style.name}`, got, px(style.fontSize));
}

// The one box shadow (buttons are flat)
for (const [token, radius, y, colourKey] of [['shadow-card', 'cardRadius', 'cardY', 'cardShadow']]) {
  const want = guide.shadow.tokens.find(s => s.name === token).value;
  const got = `0 ${value('Shadow.' + y)}px ${value('Shadow.' + radius)}px ${(colour[colourKey] || '')}`;
  same(token, got, want);
}

// Screens: shadows and bare numbers
const swift = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${f.name}`;
    if (f.isDirectory()) walk(p); else if (f.name.endsWith('.swift') && !/(Theme|DouDouTheme)\.swift$/.test(p)) swift.push(p);
  }
})('MieDouDuc');
const bare = [
  /\.padding\((?:\.\w+, *)?-?[1-9][\d.]*\)/g, /spacing: *[1-9][\d.]*/g, /cornerRadius: *[1-9][\d.]*/g,
  /lineWidth: *[1-9][\d.]*/g, /\.shadow\([^\n]*?radius: *[1-9][\d.]*/g, /Color\(hex:|Color\(red:/g,
  /\.sized\([1-9][\d.]*/g, /\.system\(size: *[1-9][\d.]*/g, /\.opacity\(0?\.\d+\)/g,
  /\b(?:width|height|minWidth|minHeight|maxWidth|maxHeight): *[1-9][\d.]*/g,
];
const counts = {};
for (const f of swift.sort()) {
  let n = 0;
  for (const line of read(f).split('\n')) {
    if (line.includes('// one-off:')) continue;
    for (const re of bare) n += (line.match(re) || []).length;
  }
  if (n) counts[f] = n;
}
const listPath = path.join(root, 'design/allowed-numbers.json');
if (process.argv.includes('--update')) fs.writeFileSync(listPath, JSON.stringify(counts, null, 1) + '\n');
const allowed = JSON.parse(read('design/allowed-numbers.json'));
for (const f of new Set([...Object.keys(counts), ...Object.keys(allowed)])) {
  const got = counts[f] || 0, ok = allowed[f] || 0;
  if (got > ok) fails.push(`${f}: ${got - ok} new bare style number(s). Use a name from Theme.swift, or end the line with "// one-off: why".`);
  if (got < ok) fails.push(`${f}: ${ok - got} fewer bare numbers than listed. Good: run node tests/tokens.js --update`);
}
// A shadow that names neither D.Shadow nor a sanctioned special needs a reason.
for (const f of swift) {
  read(f).split('\n').forEach((line, i) => {
    if (/\.shadow\(color:/.test(line) && !line.includes('D.Shadow.') && !line.includes('// one-off:')) fails.push(`${f}:${i + 1}: its own shadow. Use D.Shadow.`);
  });
}

if (fails.length) { console.log(fails.join('\n')); console.log(`\n${fails.length} style check(s) failed`); process.exit(1); }
console.log('style tokens match the guide');
