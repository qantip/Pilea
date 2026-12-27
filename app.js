// Interface: one view per route in the address (#/uceni, #/zkouska, …).
(() => {
  'use strict';
  const VIEWS = {
    uceni: ['Učení', 'Denní dávka otázek do data zkoušky se připravuje.'],
    zkouska: ['Zkouška nanečisto', 'Test s 30 otázkami na 40 minut se připravuje.'],
    otazky: ['Otázky', `Přehled všech ${QUESTIONS.items.length} otázek se připravuje.`],
    statistiky: ['Statistiky', 'Zatím tu nic není. Čísla se objeví, až začneš odpovídat.'],
    nastaveni: ['Nastavení', 'Volba oprávnění a data zkoušky se připravuje.'],
  };
  const main = document.getElementById('main');

  function render() {
    const route = location.hash.slice(2);
    const name = Object.hasOwn(VIEWS, route) ? route : 'uceni';
    const [title, text] = VIEWS[name];
    main.innerHTML = `<div class="page-head"><h1>${title}</h1></div><div class="empty"><p>${text}</p></div>`;
    document.title = `${title} – Pilea`;
    document.querySelectorAll('[data-route]').forEach(a => {
      const on = a.dataset.route === name;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  addEventListener('hashchange', () => { render(); main.focus(); });
  render();
})();
