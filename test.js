// Run: node test.js
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const Q = require('./questions.js');
const SRS = require('./srs.js');
const EXAM = require('./exam.js');
const BACKUP = require('./backup.js');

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

assert.deepStrictEqual(Q.blocks.map((_, b) => Q.items.filter(q => Q.block(q) === b).length), [613, 130, 56, 38]);

// Sources
assert.deepStrictEqual(Q.source({ s: '2024-90 p20-3-a' }), { text: '§ 20 odst. 3 písm. a) zákona č. 90/2024 Sb.', url: 'https://www.zakonyprolidi.cz/cs/2024-90#p20-3-a' });
assert.deepStrictEqual(Q.source({ s: '2024-90 p7-0-e-1' }), { text: '§ 7 písm. e) bod 1 zákona č. 90/2024 Sb.', url: 'https://www.zakonyprolidi.cz/cs/2024-90#p7-1-e-1' });
assert.strictEqual(Q.source({ s: '2025-238 P2:1.1' }).text, 'příloha č. 2 nařízení vlády č. 238/2025 Sb., bod 1.1');
assert.strictEqual(Q.source({}), null);
const sourced = Q.items.filter(q => q.s);
assert.strictEqual(sourced.length, 610);
for (const q of sourced) assert(/^(\d{4}-\d+) ((p\d+[a-z]*|cl\d+)(-\w+)*|P\d(:[\d.]+)?)$/.test(q.s) && Q.laws[q.s.split(' ')[0]], `${q.id}: source ${q.s}`);

// Learning plan
const ids = SRS.order(Q);
assert.strictEqual(new Set(ids).size, 837);
assert.deepStrictEqual(Q.blocks.map((_, b) => ids.slice(0, 30).filter(id => Q.block(Q.items[id - 1]) === b).length), [17, 5, 5, 3]);

// A learner who does all of each day's work and knows a question with the given chance. 0.75 is the worst case: it never improves.
function simulate(days, chance) {
  let seed = 1;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const progress = {}, load = [];
  for (let day = 100; day < 100 + days; day++) {
    let asked = 0, batch;
    while ((batch = SRS.session(SRS.plan(ids, progress, day, 100 + days), 20)).length) {
      for (const id of batch) { progress[id] = SRS.answer(progress[id], rand() < chance, day); asked++; }
      assert(asked < 5000, 'the day never ends');
    }
    load.push(asked);
  }
  return { progress, load, learned: ids.filter(id => SRS.isLearned(progress[id])).length };
}
for (const [days, chance, learned, busiest] of [[3, 1, 837, 840], [14, 1, 837, 260], [60, 1, 837, 90], [14, 0.75, 600, 450], [60, 0.75, 600, 200]]) {
  const r = simulate(days, chance);
  assert.strictEqual(Object.keys(r.progress).length, 837, `${days} days: some questions were never asked`);
  assert(r.learned >= learned, `${days} days: learned only ${r.learned}`);
  assert(Math.max(...r.load) <= busiest, `${days} days: load ${r.load}`);
  if (process.argv.includes('-v')) console.log(days, chance, 'learned', r.learned, 'load', r.load.join(' '));
}
assert.strictEqual(SRS.plan(ids, {}, 100, null).fresh.length, 20);
assert.strictEqual(SRS.plan(ids, {}, 100, 90).fresh.length, 20); // date in the past works like no date
assert.strictEqual(SRS.plan(ids, {}, 100, 90).daysLeft, null);
assert.strictEqual(SRS.plan(ids, {}, 100, 100).fresh.length, 0); // nothing new on the exam day
assert.strictEqual(SRS.plan(ids, {}, 100, 101).fresh.length, 837);
const once = SRS.answer(undefined, true, 100);
assert.deepStrictEqual(once, { l: 1, due: 101, first: 100, ok: 1, bad: 0 });
assert.strictEqual(SRS.answer(once, true, 100).l, 1); // the same day again doesn't count
assert.strictEqual(SRS.answer(SRS.answer(once, true, 101), false, 102).l, 0);
assert.strictEqual(SRS.today(new Date(2026, 2, 30)) - SRS.today(new Date(2026, 2, 28, 23, 59)), 2); // across the clock change
assert.strictEqual(SRS.parse('2026-03-30'), SRS.today(new Date(2026, 2, 30, 0, 5)));

// Mock exam
for (let i = 0; i < 50; i++) {
  const run = EXAM.draw(Q, 0);
  assert.strictEqual(new Set(run.items.map(x => x.id)).size, 30);
  assert.deepStrictEqual(Q.blocks.map((_, b) => run.items.filter(x => Q.block(Q.items[x.id - 1]) === b).length), [17, 5, 5, 3]);
  assert(run.items.every(x => [...x.order].sort().join() === '0,1,2'));
}
const run = EXAM.draw(Q, 1000);
const withRight = n => ({ ...run, ans: run.items.map(({ id }, i) => { const { c } = Q.items[id - 1]; return i < n ? c : i % 2 ? null : (c + 1) % 3; }) });
for (const [n, permit, passed] of [[25, 'obecne', false], [26, 'obecne', true], [27, 'rozsirene', false], [28, 'rozsirene', true]]) {
  const r = EXAM.result(Q, withRight(n), permit);
  assert.deepStrictEqual([r.right, r.passed], [n, passed]);
}
assert.strictEqual(EXAM.msLeft(run, 1000), 40 * 60 * 1000);
assert.strictEqual(EXAM.msLeft(run, 1000 + 40 * 60 * 1000), 0);
assert.strictEqual(EXAM.msLeft(run, 1e12), 0);

// Backup: what is written can be read back, anything else is refused
const profile = {
  id: 'x', name: 'Jana <b>', permit: 'rozsirene', exam: '2026-03-30', run,
  progress: { 1: once, 837: SRS.answer(undefined, false, 100) },
  exams: [{ t: 1000, right: 28, blocks: [16, 5, 5, 2], need: 28, passed: true }],
};
const { id: _, ...expected } = { ...profile, run: null };
const readBack = text => BACKUP.read(text, Q, EXAM.PASS);
assert.deepStrictEqual(readBack(BACKUP.write(profile)), expected);
const spoil = change => { const f = JSON.parse(BACKUP.write(profile)); change(f, f.profile); return JSON.stringify(f); };
const refused = [
  '', 'null', '[]', '{}', BACKUP.write(profile).slice(0, -5),
  spoil(f => { f.app = 'salix'; }), spoil(f => { f.version = 2; }), spoil(f => { f.profile = null; }),
  spoil((f, p) => { p.name = ' '; }), spoil((f, p) => { p.name = 5; }), spoil((f, p) => { p.permit = 'toString'; }),
  spoil((f, p) => { p.exam = '2026-02-30'; }), spoil((f, p) => { p.exam = null; }),
  spoil((f, p) => { p.progress = []; }), spoil((f, p) => { p.progress[838] = once; }), spoil((f, p) => { p.progress.abc = once; }),
  spoil((f, p) => { p.progress[1].due = '<img>'; }), spoil((f, p) => { p.progress[1] = null; }), spoil((f, p) => { p.progress[1].l = -1; }),
  spoil((f, p) => { p.exams = {}; }), spoil((f, p) => { p.exams[0].right = '<b>'; }), spoil((f, p) => { p.exams[0].blocks = [1]; }), spoil((f, p) => { p.exams[0].t = 1e300; }),
];
refused.forEach((text, i) => assert.throws(() => readBack(text), /Pilei|poškozená/, `bad backup ${i} was accepted`));

// Service worker: caches everything the app uses and deletes only its own old caches
(async () => {
  const on = {}, deleted = [];
  let shell;
  const caches = {
    open: async () => ({ addAll: async list => { shell = list.map(r => r.url); } }),
    keys: async () => ['salix-v9', 'pilea-v0', fs.readFileSync('sw.js', 'utf8').match(/PREFIX \+ '(.+)'/)[1].replace(/^/, 'pilea-')],
    delete: async k => deleted.push(k),
  };
  const ctx = vm.createContext({ caches, Request: function (url) { this.url = url; }, self: { skipWaiting() {}, addEventListener: (type, fn) => { on[type] = fn; } } });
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
