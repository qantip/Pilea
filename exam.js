// Mock exam: drawing questions, time and result. No DOM; tested by test.js.
// A run is { start: ms, items: [{ id, order: shuffled answer indexes }], ans: chosen original index or null, pos }.
const EXAM = (() => {
  'use strict';
  const MINUTES = 40;
  // Act 90/2024, § 20 (3): right answers needed for the general and the extended permit.
  const PASS = { obecne: 26, rozsirene: 28 };

  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function draw(Q, now) {
    const items = Q.blocks.flatMap(([, n], b) => shuffle(Q.items.filter(q => Q.block(q) === b)).slice(0, n))
      .map(q => ({ id: q.id, order: shuffle([0, 1, 2]) }));
    return { start: now, items, ans: items.map(() => null), pos: 0 };
  }

  const msLeft = (run, now) => Math.max(0, run.start + MINUTES * 6e4 - now);

  function result(Q, run, permit) {
    const blocks = Q.blocks.map(() => 0);
    run.items.forEach(({ id }, i) => { const q = Q.items[id - 1]; if (run.ans[i] === q.c) blocks[Q.block(q)]++; });
    const right = blocks.reduce((a, b) => a + b, 0);
    return { right, blocks, need: PASS[permit], passed: right >= PASS[permit] };
  }

  return { MINUTES, PASS, shuffle, draw, msLeft, result };
})();
if (typeof module !== 'undefined') module.exports = EXAM;
