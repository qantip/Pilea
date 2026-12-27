// Interface: one view per route in the address (#/uceni, #/zkouska, …) and the data saved in this browser.
(() => {
  'use strict';
  const KEY = 'pilea-v1';
  const SESSION = 20;
  const RETRY_AFTER = 4; // a missed question returns after this many others
  const PERMITS = { obecne: 'Obecné', rozsirene: 'Rozšířené' };
  const IDS = SRS.order(QUESTIONS);
  const main = document.getElementById('main');
  const $ = s => main.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const question = id => QUESTIONS.items[id - 1];
  const plural = (n, one, few, many) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
  const questions = n => plural(n, 'otázka', 'otázky', 'otázek');
  const ICON = {
    ok: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 24L4 15l1.4-1.4L13 21.2 26.6 7.6 28 9z"/></svg>',
    bad: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17.4 16L24 9.4 22.6 8 16 14.6 9.4 8 8 9.4l6.6 6.6L8 22.6 9.4 24l6.6-6.6 6.6 6.6 1.4-1.4z"/></svg>',
    next: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M18 6l-1.4 1.4L24.2 15H4v2h20.2l-7.6 7.6L18 26l10-10z"/></svg>',
  };

  // ---------- Saved data ----------
  let store = load();
  let saveFailed = false;

  function load() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.profiles)) return s;
    } catch { /* unreadable data are kept below */ }
    try { if (raw) localStorage.setItem(KEY + '-poskozeno', raw); } catch { /* storage is blocked */ }
    return { active: null, profiles: [] };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); saveFailed = false; } catch { saveFailed = true; }
  }
  const me = () => store.profiles.find(p => p.id === store.active);
  // shortcut: the last tab to save wins, merge progress if people start using two tabs at once.
  addEventListener('storage', e => { if (e.key === KEY) { store = load(); render(); } });

  function record(id, ok) {
    const p = me();
    p.progress[id] = SRS.answer(p.progress[id], ok, SRS.today());
    save();
  }

  // ---------- Shared pieces ----------
  let cleanup = () => {};   // stops timers of the view being left
  let onKey = () => {};     // keyboard of the current view

  const head = (title, text = '') => `<div class="page-head"><h1>${title}</h1>${text && `<p>${text}</p>`}</div>`;
  const warning = () => (saveFailed ? '<div class="notice notice--error" role="alert"><div>Postup se nedaří uložit. Prohlížeč má plné nebo zakázané úložiště.</div></div>' : '');
  const picture = q => (q.img ? `<img class="q__img" src="images/${q.img}.webp" alt="Obrázek k otázce">` : '');
  const progressBar = (label, done, total) => `<div class="progress">
    <div class="progress__head"><span>${label}</span><span>${done} / ${total}</span></div>
    <div class="progress__track"><div class="progress__bar" style="width:${100 * done / total}%"></div></div></div>`;
  const options = (q, order, chosen = null) => `<div class="options options--text options--one">${order.map((a, i) =>
    `<button class="option${a === chosen ? ' is-chosen' : ''}" data-a="${a}" aria-pressed="${a === chosen}"><span class="option__key" aria-hidden="true">${i + 1}</span><span class="option__text">${q.a[a]}</span><span class="option__icon"></span></button>`).join('')}</div>`;
  const review = list => list.map(({ q, chosen }) => `<li class="review__item">${picture(q)}<p class="review__q">${q.q}</p>
    ${chosen === undefined ? '' : `<p class="review__a review__a--bad">${ICON.bad}<span>Tvoje odpověď: ${chosen === null ? 'nezodpovězeno' : q.a[chosen]}</span></p>`}
    <p class="review__a review__a--ok">${ICON.ok}<span>Správně: ${q.a[q.c]}</span></p></li>`).join('');

  function confirmBox(title, text, action, run) {
    const box = document.createElement('dialog');
    box.className = 'modal__box';
    box.setAttribute('aria-labelledby', 'dialog-title');
    box.innerHTML = `<div class="modal__body"><h2 id="dialog-title">${title}</h2><p>${text}</p></div>
      <div class="modal__foot"><button class="btn btn--secondary" data-no>Zpět</button><button class="btn btn--danger" data-yes>${action}</button></div>`;
    box.querySelector('[data-no]').onclick = () => box.close();
    box.querySelector('[data-yes]').onclick = () => { box.close(); run(); };
    box.onclose = () => box.remove();
    document.body.append(box);
    box.showModal();
  }

  // ---------- Learning ----------
  function learnView() {
    const p = me();
    const today = SRS.today();
    const plan = SRS.plan(IDS, p.progress, today, SRS.parse(p.exam));
    const all = Object.values(p.progress);
    const learned = all.filter(SRS.isLearned).length;
    const left = plan.due.length + plan.fresh.length;
    const count = Math.min(SESSION, left);
    const unseen = IDS.length - all.length;
    const when = plan.daysLeft === null ? '–' : plan.daysLeft;
    main.innerHTML = head('Učení') + warning() + `
      <div class="tiles">
        <div class="tile tile--new"><span>Nové</span><b>${unseen}</b></div>
        <div class="tile tile--learning"><span>Učím se</span><b>${all.length - learned}</b></div>
        <div class="tile tile--known"><span>Umím</span><b>${learned}</b></div>
        <div class="tile tile--familiar"><span>Dnů do zkoušky</span><b>${when}</b></div>
      </div>
      ${plan.daysLeft === null ? `<div class="notice"><div>${p.exam ? 'Datum zkoušky už minulo.' : 'Nemáš zadané datum zkoušky, nových otázek je proto 20 denně.'} <a href="#/profily/${p.id}">Zadat datum</a></div></div>` : ''}
      <section class="section"><h2>Dnes</h2>
      ${left ? `<p>Zbývá ${questions(left)}: ${plan.fresh.length} nových a ${plan.due.length} k zopakování.</p>
        <div class="practice__start"><button class="btn btn--primary" data-start>Začít, ${questions(count)}${ICON.next}</button></div>`
      : `<div class="empty"><h2>Pro dnešek hotovo</h2><p>${plan.daysLeft === 0 ? 'Zkouška je dnes. Hodně štěstí!' : 'Další otázky přijdou zítra. Mezitím si můžeš zkusit zkoušku.'}</p><a class="btn btn--tertiary" href="#/zkouska">Zkouška nanečisto${ICON.next}</a></div>`}
      <p class="helper">„Umím“ znamená správnou odpověď ve dvou různých dnech.</p></section>`;
    const start = $('[data-start]');
    if (start) {
      start.onclick = () => runSession(SRS.session(plan, SESSION));
      onKey = e => { if (e.key === 'Enter' && e.target === main) start.click(); };
    }
  }

  function runSession(batch) {
    const queue = [...batch];
    const missed = new Set();
    const total = batch.length;
    let timer;
    const leave = () => { clearTimeout(timer); onKey = () => {}; };
    cleanup = leave;

    function ask() {
      if (!queue.length) return done();
      const id = queue.shift();
      const q = question(id);
      const left = new Set([...queue, id]).size;
      main.innerHTML = `<div class="quiz">${warning()}${progressBar('Učení', total - left, total)}
        <div class="q">${picture(q)}<h1 class="q__text" tabindex="-1">${q.q}</h1></div>
        ${options(q, EXAM.shuffle([0, 1, 2]))}
        <div class="feedback" aria-live="polite"></div>
        <div class="quiz__actions"><span class="kbd-hint">Klávesy <kbd>1</kbd> až <kbd>3</kbd> odpovídají, <kbd>Enter</kbd> pokračuje</span>
          <button class="btn btn--primary" data-next disabled>Další${ICON.next}</button></div></div>`;
      const buttons = [...main.querySelectorAll('.option')];
      const next = $('[data-next]');
      let answered = false;
      next.onclick = () => { clearTimeout(timer); ask(); };
      const pick = b => {
        if (answered) return;
        answered = true;
        const a = Number(b.dataset.a);
        const ok = a === q.c;
        record(id, ok);
        if (!ok) { missed.add(id); queue.splice(RETRY_AFTER, 0, id); }
        for (const x of buttons) {
          x.disabled = true;
          const right = Number(x.dataset.a) === q.c;
          x.classList.add(right ? 'is-correct' : x === b ? 'is-wrong' : 'is-dim');
          if (right || x === b) x.querySelector('.option__icon').innerHTML = right ? ICON.ok : ICON.bad;
        }
        $('.feedback').innerHTML = ok
          ? `<span class="feedback__msg feedback__msg--ok">${ICON.ok}Správně</span>`
          : `<span class="feedback__msg feedback__msg--bad">${ICON.bad}<span>Správná odpověď: ${q.a[q.c]}</span></span>`;
        next.disabled = false;
        next.focus();
        if (ok) timer = setTimeout(ask, 800);
      };
      buttons.forEach(b => { b.onclick = () => pick(b); });
      onKey = e => { if (/^[1-3]$/.test(e.key)) pick(buttons[e.key - 1]); };
      $('.q__text').focus();
      scrollTo(0, 0);
    }

    function done() {
      leave();
      const right = total - missed.size;
      main.innerHTML = head('Hotovo') + warning() + `
        <div class="result"><div><div class="result__pct">${Math.round(100 * right / total)} %</div></div>
          <div class="result__facts"><div><span class="label">Napoprvé správně</span><b>${right}</b></div><div><span class="label">K zopakování</span><b>${missed.size}</b></div></div></div>
        <button class="btn btn--primary" data-back>Pokračovat${ICON.next}</button>
        ${missed.size ? `<section class="section"><h2>Tyhle se vrátí</h2><ul class="review">${review([...missed].map(id => ({ q: question(id) })))}</ul></section>` : ''}`;
      $('[data-back]').onclick = render;
      $('[data-back]').focus();
      scrollTo(0, 0);
    }
    ask();
  }

  // ---------- Mock exam ----------
  function examView() {
    const p = me();
    if (p.run) return EXAM.msLeft(p.run, Date.now()) ? examRun() : examFinish();
    const need = EXAM.PASS[p.permit];
    main.innerHTML = head('Zkouška nanečisto', `30 otázek, ${EXAM.MINUTES} minut. Na ${PERMITS[p.permit].toLowerCase()} oprávnění potřebuješ aspoň ${need} správně.`) + warning() + `
      <ul class="facts">${QUESTIONS.blocks.map(([name, n]) => `<li><b>${n}</b> ${name}</li>`).join('')}</ul>
      <div class="notice"><div>Test vybírá ze všech ${IDS.length} otázek, i z těch, které ještě neznáš. Otázky na bezpečné zacházení jsme vybrali sami, ministerstvo je zvlášť neoznačuje.</div></div>
      <div class="practice__start"><button class="btn btn--primary" data-start>Začít zkoušku${ICON.next}</button></div>
      <p class="helper">Čas běží, i když aplikaci zavřeš. Výsledek uvidíš až na konci.</p>
      ${p.exams.length ? `<section class="section"><h2>Předchozí zkoušky</h2><div class="table-wrap"><table class="table table--mistakes"><thead><tr><th>Datum</th><th>Správně</th><th>Výsledek</th></tr></thead><tbody>${
        p.exams.slice(-10).reverse().map(x => `<tr><td>${new Date(x.t).toLocaleDateString('cs')}</td><td>${x.right} z 30</td><td>${x.passed ? 'Splněno' : 'Nesplněno'}</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
    $('[data-start]').onclick = () => { p.run = EXAM.draw(QUESTIONS, Date.now()); save(); examRun(); };
  }

  function examRun() {
    const { run } = me();
    const clock = () => {
      const ms = EXAM.msLeft(run, Date.now());
      if (!ms) return examFinish();
      const s = Math.ceil(ms / 1000);
      $('.exam__clock b').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    const timer = setInterval(clock, 1000);
    cleanup = () => { clearInterval(timer); onKey = () => {}; };

    function show(focus) {
      if (!EXAM.msLeft(run, Date.now())) return examFinish();
      const { id, order } = run.items[run.pos];
      const q = question(id);
      const last = run.items.length - 1;
      main.innerHTML = `<div class="quiz">${warning()}
        <div class="exam__top"><span>Otázka ${run.pos + 1} z 30</span><span class="exam__clock" role="timer">Zbývá <b></b></span></div>
        <div class="q">${picture(q)}<h1 class="q__text" tabindex="-1">${q.q}</h1></div>
        ${options(q, order, run.ans[run.pos])}
        <div class="quiz__actions exam__actions"><button class="btn btn--secondary" data-go="${run.pos - 1}" ${run.pos ? '' : 'disabled'}>Předchozí</button>
          ${run.pos < last ? `<button class="btn btn--primary" data-go="${run.pos + 1}">Další${ICON.next}</button>` : `<button class="btn btn--primary" data-end>Odevzdat${ICON.next}</button>`}</div>
        <nav class="exam__nav" aria-label="Otázky">${run.items.map((_, i) =>
          `<button data-go="${i}" class="${run.ans[i] === null ? '' : 'is-done'}" ${i === run.pos ? 'aria-current="true"' : ''} aria-label="Otázka ${i + 1}, ${run.ans[i] === null ? 'bez odpovědi' : 'zodpovězená'}">${i + 1}</button>`).join('')}</nav>
        ${run.pos < last ? '<button class="btn btn--ghost" data-end>Odevzdat test</button>' : ''}</div>`;
      clock();
      const go = i => { if (i >= 0 && i <= last) { run.pos = i; save(); show(true); } };
      const buttons = [...main.querySelectorAll('.option')];
      const pick = b => {
        if (!EXAM.msLeft(run, Date.now())) return examFinish();
        run.ans[run.pos] = Number(b.dataset.a);
        save();
        show(false);
        $('.option.is-chosen').focus();
      };
      buttons.forEach(b => { b.onclick = () => pick(b); });
      main.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => go(Number(b.dataset.go)); });
      $('[data-end]').onclick = () => {
        const open = run.ans.filter(a => a === null).length;
        confirmBox('Odevzdat test?', open ? `Bez odpovědi: ${questions(open)}. Počítá se jako chyba.` : 'Všechny otázky mají odpověď.', 'Odevzdat', examFinish);
      };
      onKey = e => {
        if (/^[1-3]$/.test(e.key)) pick(buttons[e.key - 1]);
        else if (e.key === 'ArrowRight') go(run.pos + 1);
        else if (e.key === 'ArrowLeft') go(run.pos - 1);
        else if (e.key === 'Enter' && !e.target.closest('button:not(.option), a')) { e.preventDefault(); go(run.pos + 1); }
      };
      if (focus) { $('.q__text').focus(); scrollTo(0, 0); }
    }
    show(true);
  }

  function examFinish() {
    cleanup();
    document.querySelector('dialog')?.close();
    const p = me();
    const { run } = p;
    const r = EXAM.result(QUESTIONS, run, p.permit);
    const wrong = run.items.map(({ id }, i) => ({ q: question(id), chosen: run.ans[i] })).filter(x => x.chosen !== x.q.c);
    // Answered questions also count as practice.
    run.items.forEach(({ id }, i) => { if (run.ans[i] !== null) p.progress[id] = SRS.answer(p.progress[id], run.ans[i] === question(id).c, SRS.today()); });
    p.exams.push({ t: run.start, right: r.right, blocks: r.blocks, need: r.need, passed: r.passed });
    p.run = null;
    save();
    main.innerHTML = head(r.passed ? 'Splněno' : 'Tentokrát to nevyšlo') + warning() + `
      <div class="result"><div><div class="result__pct">${r.right}<small> z 30</small></div><p>Potřeba aspoň ${r.need}</p></div>
        <div class="result__facts">${QUESTIONS.blocks.map(([name, n], b) => `<div><span class="label">${name}</span><b>${r.blocks[b]} / ${n}</b></div>`).join('')}</div></div>
      <button class="btn btn--primary" data-back>Zpět na zkoušku${ICON.next}</button>
      ${wrong.length ? `<section class="section"><h2>Chyby</h2><ul class="review">${review(wrong)}</ul></section>` : ''}`;
    $('[data-back]').onclick = render;
    $('[data-back]').focus();
    scrollTo(0, 0);
  }

  // ---------- Profiles ----------
  function profilesView(arg) {
    const editing = store.profiles.find(p => p.id === arg);
    if (editing || arg === 'novy' || !store.profiles.length) return profileForm(editing);
    main.innerHTML = head('Profily', 'Každý profil má vlastní postup. Data zůstávají v tomto zařízení.') + warning() + `
      <div class="profiles">${store.profiles.map(p => `<div class="profiles__row">
        <button class="profiles__item${p.id === store.active ? ' is-selected' : ''}" data-id="${p.id}" ${p.id === store.active ? 'aria-current="true"' : ''}><b>${esc(p.name)}</b><span class="helper">${PERMITS[p.permit]}</span></button>
        <a class="btn btn--ghost" href="#/profily/${p.id}" aria-label="Upravit profil ${esc(p.name)}">Upravit</a></div>`).join('')}</div>
      <div class="practice__start"><a class="btn btn--tertiary" href="#/profily/novy">Přidat profil${ICON.next}</a></div>`;
    main.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => { store.active = b.dataset.id; save(); location.hash = '#/uceni'; }; });
  }

  function profileForm(p) {
    const first = !store.profiles.length;
    const iso = new Date(SRS.today() * 864e5).toISOString().slice(0, 10);
    main.innerHTML = head(first ? 'Vítej v Pilee' : p ? 'Upravit profil' : 'Nový profil', first ? 'Příprava na teoretickou část zkoušky pro zbrojní oprávnění.' : '') + warning() + `
      <form class="form">
        <div><label class="label" for="f-name">Jméno</label><input class="text-input" id="f-name" name="name" maxlength="40" required autocomplete="off" value="${p ? esc(p.name) : ''}"></div>
        <fieldset><legend class="label">Oprávnění</legend><div class="radios">${Object.entries(PERMITS).map(([k, v]) =>
          `<label class="radio"><input type="radio" name="permit" value="${k}" ${k === (p?.permit ?? 'obecne') ? 'checked' : ''}><span>${v}<small>aspoň ${EXAM.PASS[k]} z 30</small></span></label>`).join('')}</div></fieldset>
        <div><label class="label" for="f-exam">Datum zkoušky</label><input class="text-input" type="date" id="f-exam" name="exam" ${p?.exam && p.exam < iso ? '' : `min="${iso}"`} value="${p?.exam ?? ''}">
          <p class="helper">Podle data se rozvrhnou nové otázky. Nemusíš ho zadat hned.</p></div>
        <div class="btn-row btn-row--spaced"><button class="btn btn--primary">${first ? 'Začít' : p ? 'Uložit' : 'Přidat a přepnout'}${ICON.next}</button>${first ? '' : '<a class="btn btn--ghost" href="#/profily">Zrušit</a>'}</div>
      </form>
      ${p ? '<section class="section"><button class="btn btn--danger-tertiary" data-delete>Smazat profil</button></section>' : ''}`;
    $('form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const values = { name: f.get('name').trim(), permit: f.get('permit'), exam: f.get('exam') };
      if (!values.name) return $('#f-name').focus();
      if (p) Object.assign(p, values);
      else {
        const id = Date.now().toString(36);
        store.profiles.push({ id, ...values, progress: {}, exams: [], run: null });
        store.active = id;
      }
      save();
      location.hash = p ? '#/profily' : '#/uceni';
      render();
    };
    if (p) $('[data-delete]').onclick = () => confirmBox('Smazat profil?', `Smaže se postup i výsledky zkoušek profilu ${esc(p.name)}. Ostatní profily zůstanou. Nejde to vrátit.`, 'Smazat', () => {
      store.profiles = store.profiles.filter(x => x !== p);
      if (store.active === p.id) store.active = store.profiles[0]?.id ?? null;
      save();
      location.hash = '#/profily';
      render();
    });
  }

  // ---------- Routes ----------
  const soon = (title, text) => () => { main.innerHTML = `${head(title)}<div class="empty"><p>${text}</p></div>`; };
  const VIEWS = {
    uceni: ['Učení', learnView],
    zkouska: ['Zkouška nanečisto', examView],
    otazky: ['Otázky', soon('Otázky', `Přehled všech ${IDS.length} otázek se připravuje.`)],
    statistiky: ['Statistiky', soon('Statistiky', 'Přehled podle bloků zkoušky se připravuje.')],
    nastaveni: ['Nastavení', soon('Nastavení', 'Vzhled a záloha postupu se připravují. Oprávnění a datum zkoušky změníš v <a href="#/profily">profilu</a>.')],
    profily: ['Profily', profilesView],
  };

  function render() {
    cleanup();
    cleanup = () => {};
    onKey = () => {};
    const [route, arg] = location.hash.slice(2).split('/');
    const name = !me() ? 'profily' : Object.hasOwn(VIEWS, route) ? route : 'uceni';
    VIEWS[name][1](arg);
    document.title = `${VIEWS[name][0]} – Pilea`;
    document.querySelector('[data-profile-name]').textContent = me()?.name ?? 'Profil';
    document.querySelectorAll('[data-route]').forEach(a => {
      const on = a.dataset.route === name;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.matches('input') || document.querySelector('dialog[open]')) return;
    onKey(e);
  });
  addEventListener('hashchange', () => { document.querySelector('dialog')?.close(); render(); if (!main.contains(document.activeElement)) main.focus(); });
  render();
})();
