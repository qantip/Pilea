// Run: node test.js
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const Q = require('./questions.js');

// Questions
assert.deepStrictEqual(Q.items.map(q => q.id), Array.from({ length: 837 }, (_, i) => i + 1));
assert.deepStrictEqual(Q.topics.map((_, t) => Q.items.filter(q => q.t === t).length), [561, 48, 39, 151, 38]);
for (const q of Q.items) {
  assert(q.a.length === 3 && [0, 1, 2].includes(q.c), `${q.id}: options`);
  assert([q.q, ...q.a].every(s => s && s === s.trim() && !/[<>&\uFFFD]/.test(s)), `${q.id}: text`);
  // The official set repeats a wrong option in 211. The right one must always be unique.
  assert(q.a.filter(s => s === q.a[q.c]).length === 1, `${q.id}: right answer is not unique`);
}
assert.strictEqual(Q.items.filter(q => q.img).length, 71);
assert.deepStrictEqual(fs.readdirSync('images').sort(), [...new Set(Q.items.filter(q => q.img).map(q => `${q.img}.webp`))].sort());

// Service worker: caches everything the app uses and deletes only its own old caches
(async () => {
  const on = {}, deleted = [];
  let shell;
  const caches = {
    open: async () => ({ addAll: async list => { shell = list; } }),
    keys: async () => ['salix-v9', 'pilea-v0', 'pilea-v1'],
    delete: async k => deleted.push(k),
  };
  const ctx = vm.createContext({ caches, self: { addEventListener: (type, fn) => { on[type] = fn; } } });
  ctx.importScripts = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
  vm.runInContext(fs.readFileSync('sw.js', 'utf8'), ctx);
  const fire = type => { let p; on[type]({ waitUntil: x => { p = x; } }); return p; };
  await fire('install');
  await fire('activate');
  assert.deepStrictEqual(deleted, ['pilea-v0']);
  for (const f of shell) assert(fs.existsSync(f), `sw.js caches a missing file: ${f}`);
  const used = [...fs.readFileSync('index.html', 'utf8').matchAll(/(?:src|href)="([^"#]+)"/g), ...fs.readFileSync('styles.css', 'utf8').matchAll(/url\(([^)]+)\)/g)].map(m => m[1]);
  for (const f of used) assert(shell.includes(f), `not available offline: ${f}`);
  console.log('ok');
})();
