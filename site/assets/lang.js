// Мова: вибрана раніше (спільна з YourCards), далі за країною, далі за мовою браузера.
(() => {
  const LANGS = ['uk', 'ru', 'en'], KEY = 'yc_ui', root = document.documentElement;
  const TITLES = { uk: 'matematik1: сайти й код', ru: 'matematik1: сайты и код', en: 'matematik1: sites and code' };
  const show = (lang) => {
    root.lang = root.dataset.l = lang;
    document.title = TITLES[lang];
    root.classList.remove('waits');
    for (const b of document.querySelectorAll('[data-to]')) b.setAttribute('aria-pressed', b.dataset.to === lang);
  };
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const ready = new Promise((go) => { document.addEventListener('DOMContentLoaded', go); });
  const byBrowser = () => navigator.languages.map((l) => l.slice(0, 2)).find((l) => LANGS.includes(l)) ?? 'en';

  let lang = saved();
  if (LANGS.includes(lang)) root.dataset.l = lang;
  else {
    root.classList.add('waits');
    lang = fetch('https://yourcards-api.yourcards-api.workers.dev/api/locale', { signal: AbortSignal.timeout(1200) })
      .then((r) => r.json()).then((r) => (LANGS.includes(r.lang) ? r.lang : byBrowser())).catch(byBrowser);
  }
  Promise.all([lang, ready]).then(([l]) => {
    show(l);
    for (const b of document.querySelectorAll('[data-to]')) {
      b.addEventListener('click', () => {
        show(b.dataset.to);
        try { localStorage.setItem(KEY, JSON.stringify(b.dataset.to)); } catch { /* приватний режим */ }
      });
    }
  });
})();
