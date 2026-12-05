# Kasym Akhali: personal portfolio (TSIS #01)

A personal website in Kazakh, Russian, English and Turkish for the course *Software Engineering*, TSIS #01
"Vibe-Coded Personal Website". Author: Akhali Kasymzhomart, KBTU.

**Public URL:** https://24b031661.freedev.app *(replace with the real InfinityFree subdomain after deploy)*

## Stack

| Part | Choice |
|---|---|
| Site generator | Astro 5, static output (`dist/`) |
| Styles | Tailwind CSS 4 (prefixed `tw:` utilities) + design tokens in `src/styles/global.css` + the design kit in `public/assets/` |
| Language | TypeScript (strict) |
| i18n | Astro i18n routing, `/kk/`, `/ru/`, `/en/`, `/tr/`, texts in `src/i18n/{kk,ru,en,tr}.json` |
| Server code | one file, `public/contact.php` (PHP 8) |
| Hosting | InfinityFree (Apache, HTTPS) |

## Commands

```bash
npm install          # once
npm run dev          # local dev server at http://localhost:4321 (photo slots show their file names here)
npm run build        # static site into dist/
npm run preview      # serve dist/ (no PHP: the form will not send)
npm run check        # i18n check: same keys in kk/ru/en/tr, no empty strings, no placeholders
npm run images       # docs/photos/* -> public/img/*.webp (resized, EXIF stripped)
```

Testing the form locally needs PHP 8: `php -S 127.0.0.1:8080 -t dist`, then open http://127.0.0.1:8080/en/contact/.
The end-to-end pass (TC-01..TC-14 equivalents) is `tests/e2e.cjs`; see the comment at its top.

## Deploy to InfinityFree

1. In `astro.config.mjs` set `site` to the real subdomain (or build with `SITE_URL=https://<subdomain> npm run build`).
2. `npm run check && npm run build`.
3. In the InfinityFree File Manager open `htdocs/`, delete the default `index2.html`, upload **the contents** of `dist/`
   (zip + Upload & Unzip, or FTP with FileZilla). Check that `.htaccess`, `contact.php` and `data/.htaccess` arrived.
4. Open `https://<subdomain>/data/`: it must answer **403**. Send one test message: a row appears in `htdocs/data/messages.csv`
   (download it from the File Manager; it is never in Git).
5. Run the test cases on the public address, then tag the release: `git tag -a v1.0 -m "TSIS01 release" && git push --tags`.

The FTP password is kept only in a password manager: never in this repo, in `.env` files that are committed, or in `04_Demo.txt`.

## Project structure

```text
src/
  i18n/            kk.json ru.json en.json tr.json (identical keys, page.section.item), utils.ts
  layouts/         BaseLayout.astro: <html lang>, title, meta, canonical, hreflang, header, footer
  components/      Header, LangSwitcher, ThemeToggle, PageHero, PhotoSlot, Footer, Arrow
  pages/           index.astro (root redirect), 404.astro, [lang]/{index,about,portfolio,projects,activities,plans,contact}.astro
  scripts/site.ts  language memory, theme toggle, CSRF token for the form
  styles/          global.css: Tailwind, fonts, design tokens, site components
public/
  contact.php      form handler: same-origin, CSRF, honeypot, rate limit, validation, escaping, CSV
  .htaccess        HTTPS redirect, ErrorDocument 404, data/ closed, security headers, caching
  data/.htaccess   Require all denied
  assets/          design kit runtime (CSS/JS, grounds, motion, diagrams)
  img/             photos (*.webp) and icons
scripts/           check-i18n.mjs, optimize-images.mjs
tests/             e2e.cjs (Playwright)
docs/              TZ.md, content.md, PHOTOS.md, TO-FILL.md, uml/*.puml, wireframes/, screenshots/, ai-log/
```

## How the language switch works

Every page is built four times, once per language, so the HTML already carries the right `<html lang>`, title,
description and `hreflang` links. The switcher links to the same page under another prefix (`/en/projects/` ->
`/kk/projects/`) and saves the choice in `localStorage`. The root `/` redirects to the saved language, else the
browser's language, else English; without JavaScript it shows four links. See `docs/uml/language_switch.puml`.

## Privacy

The site publishes no phone, address, personal e-mail, grades, UNT score, GPA, student ID or documents. Messages
from the form are stored only in `data/messages.csv` on the host, closed to the web, and are not shared.
The privacy statement is on the Contact page (`/<lang>/contact/#privacy`).

## Third-party components and licences

| Component | Use | Licence |
|---|---|---|
| [Astro](https://astro.build) | site generator | MIT |
| [Tailwind CSS](https://tailwindcss.com) | utility CSS | MIT |
| [Onest](https://fonts.google.com/specimen/Onest) via @fontsource-variable | body and display font (has Kazakh letters) | SIL OFL 1.1 |
| [IBM Plex Mono](https://github.com/IBM/plex) via @fontsource | code and labels (has Kazakh and Turkish letters) | SIL OFL 1.1 |
| [gilbarbara/logos](https://github.com/gilbarbara/logos) | technology logos in `public/img/icons/` | CC0 1.0 (logos are trademarks of their owners) |
| [Lucide](https://lucide.dev) | line icons (navigation cards, diagram) | ISC |
| tasteskill design kit (`public/assets/`) | layout system, motion, grounds, diagram and terminal fragments | used under the skill's terms; files copied unchanged |
| [sharp](https://sharp.pixelplumbing.com) | image conversion (dev only) | Apache 2.0 |

`public/img/icons/icons-credits.json` lists every icon with its source and licence.

## AI use

The site was generated and refined with Claude Code (VS Code extension). The prompts and sessions are kept in
`docs/ai-log/`; the rules the agent follows are in `AGENTS.md`.

## Licence

Code: MIT (see `LICENSE`). Texts and photographs: all rights reserved.
