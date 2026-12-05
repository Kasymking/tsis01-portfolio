# AGENTS.md: instructions for coding agents

Read `docs/TZ.md` (the requirements) and `docs/content.md` (the only source of facts) before changing anything.

## Scope

- **May change:** `src/**`, `public/contact.php`, `public/.htaccess`, `public/img/**`, `scripts/**`, `tests/**`, `docs/**`
  (except `docs/content.md`, which only the author edits), `README.md`, `astro.config.mjs`, `package.json`.
- **Do not change:** `public/assets/**` (the design kit is copied unchanged; override in `src/styles/global.css`),
  `LICENSE`, `docs/content.md`.
- **Never:** invent facts about the author; publish grades, UNT score, GPA, phone, address, personal e-mail, student ID
  or documents; commit secrets, `.env`, FTP data or `data/*.csv`; link the Dium team's GitHub repos without their consent;
  show photos of other people without their consent.

## Stack

Astro 5 (static output) + Tailwind CSS 4 + TypeScript. One PHP file (`public/contact.php`) for the form.
Hosting: InfinityFree, only `dist/` is uploaded; no Node.js on the server.

## Commands

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # dist/
npm run check     # i18n keys: identical in kk/ru/en/tr, none empty, no placeholders; must pass before every commit
php -l public/contact.php
```

## Folder structure (TZ 8.4)

```text
src/i18n/{kk,ru,en,tr}.json, utils.ts    texts and helpers: t(), getLangFromUrl(), localizedPath(), switchLangPath()
src/layouts/BaseLayout.astro             <html lang>, title, meta, canonical, hreflang, header, footer
src/components/                          Header, LangSwitcher, ThemeToggle, PageHero, PhotoSlot, Footer, Arrow
src/pages/[lang]/                        index, about, portfolio, projects, activities, plans, contact
src/pages/index.astro, 404.astro         root redirect, four-language 404
src/styles/global.css                    Tailwind + design tokens
public/contact.php, public/.htaccess     form handler, HTTPS / 404 / data protection
docs/                                    TZ.md, content.md, uml/*.puml, wireframes/, screenshots/, ai-log/
```

## Code conventions (TZ 9.3)

- Small components, one job each; every page uses `BaseLayout`.
- Semantic HTML: `header`, `nav`, `main`, `section`, `article`, `footer`; exactly one `h1` per page.
- All visible text lives in `src/i18n/*.json`, keys `page.section.item` (e.g. `home.hero.title`); the four files keep identical keys.
- Styles: tokens and classes in `global.css` and the kit; Tailwind utilities use the `tw:` prefix. No inline styles except CSS custom properties.
- JavaScript only for the switchers, animations and the form; with JS off every text is still visible.
- No passwords, tokens or FTP data in code or Git history.
- Small conventional commits: `feat: …`, `fix: …`, `docs: …`, `refactor: …`.
- Photos: put originals in `docs/photos/`, run `npm run images`, use the file names in `docs/PHOTOS.md`.

## Acceptance criteria (AC-01..AC-12)

- **AC-01** Home shows the name, a short intro and the navigation above the fold.
- **AC-02** On any English page, clicking ҚАЗ opens the same page in Kazakh with `<html lang="kk">` and a translated title/meta.
- **AC-03** After choosing Kazakh, other pages and later visits stay in Kazakh.
- **AC-04** Education shows KBTU, major, year and the previous school.
- **AC-05** Learning Portfolio: every subject has a name and a 1–2 sentence description.
- **AC-06** Projects: every project shows a title, description, stack and a link that opens a safe public page in a new tab.
- **AC-07** Activities and Future Plans are fully in the selected language, no untranslated text.
- **AC-08** Empty or invalid e-mail: a localized error appears next to the field and nothing is sent.
- **AC-09** Valid input: a localized success message.
- **AC-10** Input with `<script>` is escaped when saved or shown, never executed.
- **AC-11** At 360 px: no horizontal scroll; the menu opens with a button.
- **AC-12** Tab/Enter reach every link and button with visible focus; every image has alt text.
