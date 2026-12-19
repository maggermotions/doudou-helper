// Keeps the Swift list of "what he is waiting to hear" (enum PendingKind in MieDouDuc/Conversation/Brain.swift)
// in step with the rules. Run:  node tests/pending.js
// It reads every Rules/*.js for  kind: 'something'  and fails if Swift does not know that kind, or if Swift lists one the rules never use.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../MieDouDuc');
// These kinds belong to photo pages (label, menu, sign), not to pending questions, so Swift does not list them.
const NOT_PENDING = new Set(['label', 'menu', 'text']);
const used = new Set();
for (const file of fs.readdirSync(path.join(root, 'Rules')).filter(f => /\.js$/.test(f))) {
  for (const m of fs.readFileSync(path.join(root, 'Rules', file), 'utf8').matchAll(/\bkind:\s*'([A-Za-z]+)'/g)) used.add(m[1]);
}
const swift = fs.readFileSync(path.join(root, 'Conversation/Brain.swift'), 'utf8');
const body = (swift.match(/enum PendingKind: String \{([\s\S]*?)\n\}/) || [])[1];
if (!body) { console.log('FAIL: enum PendingKind not found in Brain.swift'); process.exit(1); }
const known = new Set();
for (const line of body.split('\n')) {
  const m = line.match(/^\s*case\s+(.*)$/);
  if (!m) continue;
  for (const item of m[1].split(',')) {
    const [name, raw] = item.split('=').map(x => x.trim());
    if (name) known.add(raw ? raw.replace(/"/g, '') : name);
  }
}
const missing = [...used].filter(k => !NOT_PENDING.has(k) && !known.has(k));
const unused = [...known].filter(k => !used.has(k));
missing.forEach(k => console.log(`FAIL: the rules use kind '${k}' but enum PendingKind in Brain.swift has no case for it`));
unused.forEach(k => console.log(`FAIL: enum PendingKind lists '${k}' but no rule uses it (remove it, or fix the rules)`));
console.log(`${known.size} kinds in Swift, ${used.size} strings in the rules, ${missing.length + unused.length} problems`);
process.exit(missing.length + unused.length ? 1 : 0);
