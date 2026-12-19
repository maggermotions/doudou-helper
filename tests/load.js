// Loads the rule files the way the iPhone does: one after another, in name order, into one shared space.
const fs = require('fs'), path = require('path'), vm = require('vm');
const folder = path.join(__dirname, '../MieDouDuc/Rules');
const space = { console, module: { exports: {} } };
// The iPhone gives the rules its own traditional-to-simplified converter. The tests may set one too.
Object.defineProperty(space, 'toSimplified', { get: () => global.toSimplified, enumerable: true });
vm.createContext(space);
for (const file of fs.readdirSync(folder).filter(f => /^rules-.*\.js$/.test(f)).sort()) vm.runInContext(fs.readFileSync(path.join(folder, file), 'utf8'), space, { filename: file });
module.exports = space.module.exports;
