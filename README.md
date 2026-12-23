# matematik1.github.io

Провідник по моїх сайтах і репозиторіях: https://matematik1.github.io

- `places.json`: описи трьома мовами, порядок сайтів і список `hide` (що не показувати).
- `page.html`: сторінка, `site/assets`: стилі, шрифт, картинки. Картинка сайту має називатися як репозиторій: `site/assets/<назва>.webp`, 888×480.
- `build.mjs`: бере з GitHub список публічних репозиторіїв і збирає `site/index.html`. Локально: `node build.mjs`.
- Щодня й після кожного push сторінку збирає і публікує `.github/workflows/publish.yml`.

Шрифт Overpass, ліцензія SIL OFL 1.1.
