// Learning plan: what to ask today so that every question is learned before the exam. No DOM; tested by test.js.
// Days are whole calendar days (numbers), so a day's work doesn't shift with the hour.
// Progress of one question: { l: level, due: day, first: day it was first asked, ok, bad: number of answers }.
const SRS = (() => {
  'use strict';
  // Days until the next review at level 1, 2, … Reviews that fall after the exam simply don't happen.
  const INTERVALS = [1, 3, 7, 16, 35];
  // Right on two different days. One right answer proves little when a guess succeeds every third time.
  const LEARNED = 2;
  const NEW_WITHOUT_DATE = 20;

  const today = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  const parse = iso => (iso ? Date.parse(iso + 'T00:00:00Z') / 864e5 : null);
  const isLearned = p => !!p && p.l >= LEARNED;

  function answer(p, ok, day) {
    const next = p ? { ...p } : { l: 0, due: day, first: day, ok: 0, bad: 0 };
    if (!ok) return { ...next, l: 0, due: day, bad: next.bad + 1 };
    next.ok++;
    // A right answer before the review date doesn't count, so cramming can't push a question weeks away.
    if (next.due <= day) {
      next.l++;
      next.due = day + INTERVALS[Math.min(next.l, INTERVALS.length) - 1];
    }
    return next;
  }

  // New questions come in the proportions of the exam, so every block is started from the first day.
  function order(Q) {
    const seen = Q.blocks.map(() => 0);
    return Q.items
      .map(q => { const b = Q.block(q); return { id: q.id, at: (seen[b]++ + 0.5) / Q.blocks[b][1] }; })
      .sort((a, b) => a.at - b.at).map(x => x.id);
  }

  // Work left for today: reviews that are due and new questions. exam: day of the exam or null.
  function plan(ids, progress, day, exam) {
    const due = ids.filter(id => progress[id] && progress[id].due <= day)
      .sort((a, b) => progress[a].due - progress[b].due || progress[a].l - progress[b].l);
    const unseen = ids.filter(id => !progress[id]);
    const startedToday = ids.filter(id => progress[id]?.first === day).length;
    const daysLeft = exam === null || exam < day ? null : exam - day;
    let quota = NEW_WITHOUT_DATE;
    if (daysLeft === 0) quota = 0;
    else if (daysLeft !== null) {
      // The last fifth of the time, at least one day, is kept for reviews.
      const forNew = Math.max(1, daysLeft - Math.max(1, Math.round(daysLeft / 5)));
      quota = Math.ceil((unseen.length + startedToday) / forNew);
    }
    return { due, fresh: unseen.slice(0, Math.max(0, quota - startedToday)), daysLeft };
  }

  // One sitting: reviews and new questions evenly mixed, in the same ratio as in the whole day's work.
  function session({ due, fresh }, size) {
    const total = due.length + fresh.length;
    const out = [];
    let d = 0, f = 0;
    while (out.length < Math.min(size, total)) {
      if (f >= fresh.length || (d < due.length && d * fresh.length <= f * due.length)) out.push(due[d++]);
      else out.push(fresh[f++]);
    }
    return out;
  }

  return { today, parse, isLearned, answer, order, plan, session };
})();
if (typeof module !== 'undefined') module.exports = SRS;
