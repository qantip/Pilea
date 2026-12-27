// Progress saved to a file and read back. The file comes from outside, so everything in it is checked. No DOM; tested by test.js.
const BACKUP = (() => {
  'use strict';
  const count = n => Number.isInteger(n) && n >= 0 && n <= 1e6;
  const isDate = s => s === '' || (typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && new Date(s + 'T00:00:00Z').toJSON()?.startsWith(s));

  // A mock exam in progress is not exported: its time would run out anyway.
  const write = ({ name, permit, exam, progress, exams }) =>
    JSON.stringify({ app: 'pilea', version: 1, profile: { name, permit, exam, progress, exams } });

  // Returns a clean profile without an id, or throws an error with a message for the user.
  function read(text, Q, PASS) {
    let file;
    try { file = JSON.parse(text); } catch { throw new Error('Soubor se nedá přečíst. Vyber zálohu z Pilei.'); }
    if (file?.app !== 'pilea' || !file.profile) throw new Error('Tohle není záloha z Pilei.');
    if (file.version !== 1) throw new Error('Záloha je z novější verze Pilei. Nejdřív aplikaci aktualizuj.');
    const damaged = ok => { if (!ok) throw new Error('Záloha je poškozená, nic se nezměnilo.'); };
    const { name, permit, exam, progress, exams } = file.profile;
    damaged(typeof name === 'string' && name.trim() && name.length <= 60 && typeof permit === 'string' && Object.hasOwn(PASS, permit) && isDate(exam));
    damaged(progress && typeof progress === 'object' && !Array.isArray(progress) && Array.isArray(exams));
    const clean = {};
    for (const [id, p] of Object.entries(progress)) {
      damaged(/^[1-9]\d*$/.test(id) && Q.items[id - 1] && p && [p.l, p.due, p.first, p.ok, p.bad].every(count));
      clean[id] = { l: p.l, due: p.due, first: p.first, ok: p.ok, bad: p.bad };
    }
    return {
      name: name.trim(), permit, exam, progress: clean, run: null,
      exams: exams.map(x => {
        damaged(x && Number.isInteger(x.t) && Math.abs(x.t) < 8e15 && count(x.right) && count(x.need) && typeof x.passed === 'boolean'
          && Array.isArray(x.blocks) && x.blocks.length === Q.blocks.length && x.blocks.every(count));
        return { t: x.t, right: x.right, blocks: [...x.blocks], need: x.need, passed: x.passed };
      }),
    };
  }

  return { write, read };
})();
if (typeof module !== 'undefined') module.exports = BACKUP;
