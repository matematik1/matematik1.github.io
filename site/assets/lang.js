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
  const byBrowser = (ru) => navigator.languages.map((l) => l.slice(0, 2)).find((l) => LANGS.includes(l) && (ru || l !== 'ru')) ?? 'en';

  // Російську показуємо лише там, де її дозволяє сервер YourCards (за країною або тимчасово для всіх)
  const place = fetch('https://yourcards-api.yourcards-api.workers.dev/api/locale', { signal: AbortSignal.timeout(1200) })
    .then((r) => r.json()).catch(() => ({ lang: null, ru: false }));
  place.then(({ ru }) => root.classList.toggle('has-ru', ru === true));

  let lang = saved();
  if (LANGS.includes(lang) && lang !== 'ru') root.dataset.l = lang;
  else {
    const wanted = lang;
    root.classList.add('waits');
    lang = place.then((p) => (wanted === 'ru' && p.ru ? 'ru' : LANGS.includes(p.lang) ? p.lang : byBrowser(p.ru)));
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
