// Збирає site/index.html. Список репозиторіїв бере з GitHub, описи з places.json.
// Адреса /users/<нік>/repos віддає лише публічні репозиторії, приватні сюди не потрапляють.
import { readFile, writeFile, access } from 'node:fs/promises';

const USER = 'matematik1', LANGS = ['uk', 'ru', 'en'], ROOT = `https://${USER}.github.io/`;
const places = JSON.parse(await readFile('places.json', 'utf8'));

const headers = { 'User-Agent': 'hub-build', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const answer = await fetch(`https://api.github.com/users/${USER}/repos?type=owner&sort=pushed&per_page=100`, { headers });
if (!answer.ok) throw new Error(`GitHub: ${answer.status}`);
const all = (await answer.json()).filter((r) => !r.private && !r.fork && !places.hide.includes(r.name));
if (!all.length) throw new Error('GitHub повернув порожній список');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const say = (t) => (typeof t === 'object' && t ? LANGS.map((l) => `<span lang="${l}">${esc(t[l])}</span>`).join('') : esc(t));
const exists = (path) => access(path).then(() => true, () => false);
const arrow = '<svg class="arrow" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 19h22L16 8h12l16 16-16 16H16l11-11H5z"/></svg>';

const order = Object.keys(places.sites);
const rank = (r) => (order.includes(r.name) ? order.indexOf(r.name) : order.length);
const sites = all.filter((r) => r.has_pages).sort((a, b) => rank(a) - rank(b));
const repos = all.filter((r) => !r.has_pages);

const site = async (r) => {
  const info = places.sites[r.name], shot = `assets/${r.name}.webp`;
  return `<li class="way">
        <a class="way__go" href="/${esc(r.name)}/">${arrow}<span class="way__name">${say(info?.title ?? r.name)}</span></a>
        <p class="way__about">${say(info ?? r.description)}</p>
        <a class="way__code" href="${esc(r.html_url)}">${say({ uk: 'Код на GitHub', ru: 'Код на GitHub', en: 'Code on GitHub' })}</a>
        ${await exists(`site/${shot}`) ? `<img class="way__shot" src="${shot}" alt="" width="888" height="480">` : ''}
      </li>`;
};
const repo = (r) => `<li><a href="${esc(r.html_url)}">
          <span class="repo__name">${esc(r.name)}</span>
          <span class="repo__about">${say(places.repos[r.name] ?? r.description)}</span>
          <span class="repo__tech">${esc(r.language)}</span>
        </a></li>`;

const parts = { SITES: (await Promise.all(sites.map(site))).join('\n      '), REPOS: repos.map(repo).join('\n        ') };
const page = (await readFile('page.html', 'utf8'))
  .replace(/\[\[(.+?)\|(.+?)\|(.+?)\]\]/g, (_, uk, ru, en) => say({ uk, ru, en }))
  .replace(/%%(\w+)%%/g, (_, key) => parts[key]);
await writeFile('site/index.html', page);

// Одна карта на весь домен: головна, сайти й усі сторінки YourCards з їхньої власної карти.
const cards = await fetch(`${ROOT}yourcards/sitemap.xml`);
if (!cards.ok) throw new Error(`карта YourCards: ${cards.status}`);
const cardUrls = (await cards.text()).match(/<url>.*?<\/url>/gs) ?? [];
if (!cardUrls.length) throw new Error('карта YourCards порожня');
const own = ['', ...sites.filter((r) => r.name !== 'yourcards').map((r) => `${r.name}/`)].map((p) => `<url><loc>${ROOT}${p}</loc></url>`);
await writeFile('site/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ROOT}sitemap.xml\n`);
await writeFile('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...own, ...cardUrls].map((u) => `  ${u}`).join('\n')}
</urlset>
`);
console.log(`сайтів: ${sites.length}, репозиторіїв: ${repos.length}`);
