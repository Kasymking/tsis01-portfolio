# TZ: TSIS #01 Vibe-Coded Personal Website

> Text extracted from the course PDF so the coding agent can read the requirements from a file (section 9.1, step 3). The PDF is the authority if the two differ.

```text
ТЗ  — TSIS #01 Vibe-Coded Personal Website
Dec 4, 2026  ·  Kasym
1. Общие  сведения
Нужно  сделать  и  опубликовать  личный  сайт - портфолио  на  трёх  языках  (KZ / RU
/ EN) на  InfinityFree, пройдя  полный  цикл : требования  → дизайн  → код  → тесты  →
ревью  → запуск , и  доказать  каждый  шаг  документами . Сайт  без  инженерных
доказательств  считается  незавершённым .
Важно : неправильный  формат  пакета  = отклонение  без  права  пересдачи .
Неполная  работа  тоже  не  пересдаётся .
Параметр Значение
Курс Software Engineering, TSIS #01 (Lesson 14)
Автор Akhali Kasymzhomart, ID 24B031661, KBTU
Формат  работы Строго  индивидуально ; похожие  сайты  у
двух  студентов  — провал  обоих
Дедлайн 6 декабря  2026, 23:59:59
Хостинг InfinityFree, бесплатный  поддомен  ( например
24b031661.freedev.app ), только  HTTPS- версия
Покупки Запрещено  покупать  хостинг , домен  или
подписку  на  vibe-coding платформу
Языки Казахский , русский , английский  —
обязательно ; другие  по  желанию
Сдача Письмо  на  kibo.kz.contact.01@gmail.com, тема :
Software Engineering - TSIS #01 - Akhali
Kasymzhomart  ( НЕ  на  z.aldamuratov@kbtu.kz,
даже  в  копии )
Page 1 of 25
2. Цель , аудитория , границы  проекта
Этот  раздел  — основа  задачи  T1 (Requirements baseline). Формальные
формулировки  даны  на  английском , чтобы  их  можно  было  сразу  перенести  в
01_Report.pdf.
Goal. Publish an original, truthful, trilingual personal website that presents Kasym as a
KBTU Software Engineering student, built through a documented and traceable vibe-
coding workflow.
Target audience:
Course teacher and TAs — evaluate the site and the engineering evidence.
Potential employers / internship recruiters in Kazakhstan — look for skills, projects
and contacts.
Classmates and university community — read about interests and activities.
Kazakh-, Russian- and English-speaking visitors on desktop and mobile.
User goals: quickly understand who the author is; read in their own language; see
education, skills and projects; contact the author safely.
In scope:
Pages: Home, About & Education, Learning Portfolio (completed subjects), Projects &
Skills, Activities & Achievements, Future Plans, Contact & Privacy.
Language switcher on every page (KZ / RU / EN), responsive layout, light animations.
Contact form with validation (or a safe contact link), privacy statement.
Out of scope (exclusions):
Authentication and private areas (optional by brief; skipped to reduce security risk —
a cosmetic login gives no credit anyway).
Paid domain, paid hosting, CMS, database, blog/comments, analytics trackers.
Grades, documents, phone number, home address, personal IDs.
Constraints:
InfinityFree free plan: PHP + static files, no paid features, possible ad/anti-bot JS
checks, mail()  limitations.
Free tokens only on the vibe-coding platform.
Individual work; every line of code must be explainable at the demo.
Deadline: 6 Dec 2026 23:59.
Page 2 of 25
Risks:
3. Функциональные  требования  (FR)
Минимум  по  заданию  — 8 FR; здесь  10, каждый  покрывает  обязательный
контент  со  слайдов  34–35.
ID Risk Mitigation
R-01 Deadline is 2 days away Minimal viable scope first, enhancements
only after deploy
R-
02
AI generates fabricated claims or
placeholder text
Manual content review, checklist in T4
R-
03
Poor Kazakh translation Self-review + ask a native speaker during
user testing
R-
04
InfinityFree downtime / slow activation Create hosting account on day 1; keep local
backup + Git
R-
05
Oversharing personal data Public/private/omitted classification
(section 7)
R-
06
Similar site to a classmate's Own design, own texts, own photos; keep
AI history as proof
ID Requirement Priority
FR-01 The Home page shall show the author's name,
photo (optional), a 2–3 sentence introduction and a
visible language selector.
Must
FR-02 The site shall provide a language switcher (KZ / RU
/ EN) in the header of every page that keeps the
visitor on the same page after switching.
Must
FR-03 The site shall remember the selected language for
the next visit (localStorage; the root URL redirects
to the saved language).
Should
Page 3 of 25
4. Нефункциональные  требования  (NFR)
Минимум  — 6 NFR, обязательно  покрыть : responsiveness, usability, accessibility,
privacy, security, performance, maintainability. Здесь  8, у  каждого  есть  измеримый
критерий  проверки .
ID Requirement Priority
FR-04 The Education page shall present KBTU, the major
(Software Engineering), year of study and the
previous high school.
Must
FR-05 The Learning Portfolio page shall list completed
subjects with a short accurate description of what
was learned.
Must
FR-06 The Projects & Skills page shall show projects with
short descriptions, tech stack and links only when
safe to publish.
Must
FR-07 The Activities page shall present hobbies,
achievements and extracurricular activities.
Must
FR-08 The Future Plans section shall describe study and
career plans.
Must
FR-09 The Contact page shall offer a contact form (name,
email, message) with client- and server-side
validation and localized error/success messages,
plus professional links (GitHub, LinkedIn/email
alias).
Must
FR-10 Every page shall include a navigation menu
(collapsible on mobile), a footer with a short
privacy statement link, and a custom 404 page in all
three languages.
Must
ID Category Requirement How verified
NFR-
01
Responsiveness Layout works without
horizontal scroll from 320 px
to 1920 px wide.
DevTools device mode: 360,
768, 1366 px + real phone
Page 4 of 25
ID Category Requirement How verified
NFR-
02
Usability Any main page is reachable in
≤ 2 clicks from Home;
language switch is visible
without scrolling.
Manual test + peer user test
NFR-
03
Accessibility WCAG 2.1 AA basics: alt text
on images, contrast ≥ 4.5:1,
keyboard navigation, visible
focus, correct lang  attribute.
Lighthouse Accessibility ≥
90, WAVE, keyboard-only
pass
NFR-
04
Privacy No phone, address, grades,
IDs or documents published;
contact does not expose the
personal email directly.
Content inventory review
(section 7)
NFR-
05
Security Site served only over HTTPS;
all form input validated and
escaped server-side; no
secrets in the repository.
HTTPS check, XSS input test,
repo secret scan
NFR-
06
Performance Home page loads in < 3 s on
simulated 4G; total page
weight < 1.5 MB; images
compressed (WebP).
Lighthouse Performance ≥
80 on deployed URL
NFR-
07
Maintainability Content separated from
layout (language files), shared
header/footer, consistent
naming, README +
AGENTS.md.
Code review, agentic review
NFR-
08
Compatibility &
i18n
Works in latest Chrome,
Firefox, Edge and mobile
Safari/Chrome; UTF-8
everywhere; Kazakh letters
( Ә , Ғ , Қ , Ң , Ө , Ұ , Ү , Һ , І ) render
correctly.
Cross-browser test on
deployed site
Page 5 of 25
5. User stories и  критерии  приёмки
Минимум  — 6 историй  в  формате  Given / When / Then со  стабильными  ID. Каждый
AC потом  попадает  в  traceability- таблицу  ( раздел  10).
Story Acceptance criteria Covers
US-01 As a visitor, I want to see a
short introduction on the Home page
so that I quickly understand who the
author is.
AC-01 Given I open the site URL,
When the Home page loads, Then I
see the name, a short intro and the
navigation menu above the fold.
FR-01
US-02 As a Kazakh-speaking visitor, I
want to switch the site to Kazakh so
that I can read it in my language.
AC-02 Given I am on any page in
English, When I click " ҚАЗ ", Then the
same page opens in Kazakh with
<html lang="kk">  and translated
title/meta. AC-03 Given I chose
Kazakh, When I open another page or
return later, Then Kazakh is still
selected.
FR-02, FR-
03
US-03 As a recruiter, I want to see
education and completed subjects so
that I can evaluate the author's
background.
AC-04 Given I open Education, When
the page loads, Then KBTU, major,
year and previous high school are
shown. AC-05 Given I open Learning
Portfolio, When the page loads, Then
each subject has a name and a 1–2
sentence description.
FR-04, FR-
05
US-04 As a recruiter, I want to see
projects and skills so that I can judge
practical experience.
AC-06 Given I open Projects, When
the page loads, Then each project
shows a title, description, stack, and
a link that opens a safe public page in
a new tab.
FR-06
US-05 As a classmate, I want to read
about hobbies, achievements and
plans so that I know the author
better.
AC-07 Given I open Activities or
Future Plans, When the page loads,
Then the content is shown in the
selected language with no
untranslated text.
FR-07, FR-
08
Page 6 of 25
6. Backlog и  итерации
Две  итерации  — минимум  по  заданию . Iteration 1 даёт  рабочий  задеплоенный
MVP, Iteration 2 — качество  и  доказательства . Checkpoints — это  этапы
самопроверки : промежуточно  ничего  не  отправляется , работа  сдаётся  один  раз
по  email ( подтвердил  преподаватель ). Но  после  каждого  этапа  нужно  записать
в  отчёт , что  изменилось .
Story Acceptance criteria Covers
US-06 As a visitor, I want to send a
message through a form so that I can
contact the author without seeing
personal data.
AC-08 Given the form has an empty
or invalid email, When I submit, Then
a localized error appears next to the
field and nothing is sent. AC-09
Given valid input, When I submit,
Then I see a localized success
message. AC-10 Given input with
<script> , When it is saved/shown,
Then it is escaped and not executed.
FR-09,
NFR-05
US-07 As a mobile user, I want a
readable layout and a collapsible
menu so that I can use the site on my
phone.
AC-11 Given a 360 px wide screen,
When I open any page, Then there is
no horizontal scroll and the menu
opens via a button.
FR-10, NFR-
01
US-08 As a keyboard or screen-
reader user, I want accessible
navigation so that I can use the site
without a mouse.
AC-12 Given I use only Tab/Enter,
When I navigate, Then every link and
button is reachable with visible focus
and every image has alt text.
NFR-03
# Backlog item Linked Priority
(MoSCoW)
Iteration
B-01 Page skeleton, shared header/footer,
navigation
FR-10 Must 1
B-
02
Trilingual mechanism + language
files KZ/RU/EN
FR-02, FR-03 Must 1
B-
03
Home, Education, Portfolio content FR-01, FR-04,
FR-05
Must 1
Page 7 of 25
Журнал  изменений  по  checkpoints ( самопроверка  по  этапам ; заполнить
реальными  изменениями  из  коммитов  и  логов  Claude Code):
# Backlog item Linked Priority
(MoSCoW)
Iteration
B-
04
Projects, Activities, Future plans
content
FR-06–FR-08 Must 1
B-
05
Responsive CSS + mobile menu NFR-01 Must 1
B-
06
First deploy to InfinityFree (HTTPS) T8 Must 1
B-
07
Contact form with validation FR-09, NFR-
05
Must 2
B-
08
Accessibility pass (alt, contrast,
focus, lang)
NFR-03 Must 2
B-
09
Image optimization, performance NFR-06 Should 2
B-10 Custom 404, privacy statement FR-10, NFR-04 Should 2
B-11 Agentic code review + fixes T7 Must 2
B-12 Animations (fade-in on scroll,
respecting prefers-reduced-
motion )
— Could 2
B-13 Extra language (e.g. Turkish) — Won't (this
release)
—
Checkpoint Что  показано Что  изменилось
после
#01 Requirements
approval
Scope, public/private, stories, AC,
backlog
#02 Design approval Sitemap, wireframes, UML, i18n plan
#03 Prototype review First deployed version, repo structure,
risks
Page 8 of 25
7. Контент , приватность  и  этика  (T2)
Три  артефакта : инвентаризация  контента  на  3 языках  с  источником  и
владельцем  каждого  элемента , классификация  личных  данных , короткая
оценка  рисков .
7.1 Content inventory ( шаблон  — дополнить  реальными  пунктами ):
7.2 Classification of personal details:
Checkpoint Что  показано Что  изменилось
после
#04 Quality review Traceability, tests, defects, agentic
review
#05 Launch review Public URL, evidence, reflection, demo
Item Page KZ RU EN Source Owner / license
Intro text Home ☐ ☐ ☐ Written by author (AI-
assisted, reviewed)
Author
Profile photo Home — — — Own photo Author
Subject
descriptions
Portfolio ☐ ☐ ☐ Author, based on KBTU
syllabi
Author
Project
screenshots
Projects — — — Own screenshots Author
Icons All — — — e.g. Lucide / Font Awesome
Free
ISC / CC BY 4.0 —
указать
Fonts All — — — e.g. Google Fonts (Inter /
Montserrat — с
кириллицей  и
казахскими  буквами )
SIL OFL 1.1
Certificate
images
Activities — — — Own Author; скрыть  ID/
баллы
Group photos
with others
— — — — — Только  с
разрешения  людей
на  фото
UI/meta strings All ☐ ☐ ☐ Language files Author
Page 9 of 25
7.3 Privacy & ethical risk assessment ( коротко , 5 рисков  из  задания ):
Oversharing — mitigated by the classification table above and a final content review
before each deploy.
Copyright — only own photos, licensed icons/fonts; every reused component listed
with its license in README.
False claims — no invented achievements, certificates or skill levels; every claim must
be verifiable by the author.
Bias in generated text — AI texts rewritten in own words; check for exaggerated self-
praise, stereotypes and wrong facts about KBTU/Kazakhstan.
Account security — strong unique passwords + 2FA on GitHub, InfinityFree and
email; no credentials in repo or in 04_Demo.txt.
7.4 Contact method: contact form (stores messages server-side, not shown publicly) +
GitHub/LinkedIn links. Personal email and phone are not shown.
Detail Class Reason
Name, university, major, year Public Required content
Previous high school (name + city) Public Required content
Hobbies, achievements, activities,
plans
Public Required content
GitHub, LinkedIn Public Professional links
Personal email Private Replaced by contact form /
separate public alias
Phone, home address, birth date Omitted Not needed, privacy risk
Grades, GPA, transcripts, student
ID card, documents
Omitted Explicitly forbidden by brief
Photos of other people Omitted unless
consent given
Brief requires permission
Page 10 of 25
8. Архитектура  и  дизайн  (T3)
Стек : Astro 5 + Tailwind CSS 4 + TypeScript, сайт  собирается  в  статические
страницы  ( отдельно  для  каждого  языка ). Единственный  серверный  файл  —
contact.php  для  формы . Такой  сайт  выглядит  как  современное  веб -
приложение  ( плавные  переходы , анимации , тёмная  тема ), но  на  InfinityFree это
обычные  HTML- файлы : они  быстро  грузятся , ничего  не  ломается  и  почти  нечего
взламывать .
Почему  не  просто  HTML/JS и  не  React: чистый  HTML на  трёх  языках  — это  24
почти  одинаковых  файла , которые  трудно  поддерживать . React-SPA рисует  всё
через  JS: страница  медленнее  открывается , и  lang /title в  HTML не  зависят  от
языка . Astro берёт  лучшее  от  обоих : компоненты  как  в  React, а  на  выходе
готовый  HTML.
8.1 Sitemap ( каждая  страница  существует  в  трёх  версиях : /kk/… , /ru/… , /en/… )
/  — определяет  язык  ( сохранённый  → язык  браузера  → EN) и
перенаправляет  на  /<lang>/
/<lang>/  Home
/<lang>/about/  About & Education ( таймлайн : школа  → KBTU)
/<lang>/portfolio/  Learning Portfolio ( пройденные  предметы )
/<lang>/projects/  Projects & Skills
/<lang>/activities/  Activities & Achievements
/<lang>/plans/  Future Plans
/<lang>/contact/  Contact & Privacy
/404.html  — страница  ошибки  на  трёх  языках
8.2 Визуальная  концепция  ( то , что  делает  сайт  « крутым »)
Тёмная  тема  по  умолчанию  + переключатель  светлой ; акцентный  цвет  —
свой  ( например  бирюза / золото  по  мотивам  флага  Казахстана , но  без
копирования  символики ).
Hero: крупная  типографика , анимированный  градиент  или  « сетка » на  фоне ,
короткая  фраза  с  эффектом  печати  на  текущем  языке .
Плавные  переходы  между  страницами  (View Transitions), появление  блоков
при  прокрутке , hover- эффекты  на  карточках  проектов .
Page 11 of 25
Education — вертикальный  анимированный  таймлайн ; Skills — бейджи
технологий  с  иконками ; Projects — карточки  со  скриншотом , стеком  и
ссылками .
Все  анимации  отключаются  при  prefers-reduced-motion  ( это  и  accessibility, и
требование  NFR-03).
Ориентиры  из  задания : лаконичность  Karpathy, группировка  тем  Lex Fridman,
« профессиональная  идентичность » Mihail Eric — но  дизайн  свой , чтобы  не
совпасть  с  однокурсниками .
8.3 Wireframes (low-fidelity) — нарисовать  в  Excalidraw/Figma, минимум  2:
Desktop: header ( имя  · меню  · KZ|RU|EN · тема ) → hero ( фото  + intro + CTA) →
карточки  разделов  сеткой  3 колонки  → footer ( ссылки  · privacy).
Mobile: header ( имя  · ☰  · KZ|RU|EN) → hero в  одну  колонку  → карточки  стопкой
→ footer.
8.4 Структура  проекта
Page 12 of 25
site/
├ ── astro.config.mjs        # i18n: locales [kk, ru, en], defaultLocale en, 
prefixDefaultLocale: true
├ ── src/
│   ├ ── i18n/
│   │   ├ ── kk.json  ru.json  en.json   # все  тексты  интерфейса  и  страниц , 
одинаковые  ключи
│   │   └── utils.ts                     # t(lang, key), getLangFromUrl(), 
localizedPath()
│   ├ ── layouts/BaseLayout.astro         # <html lang>, title, meta, 
hreflang, header, footer
│   ├ ── components/  Header, LangSwitcher, ThemeToggle, Hero, Timeline,
│   │                ProjectCard, SkillBadge, ContactForm, Footer
│   ├ ── pages/[lang]/  index, about, portfolio, projects, activities, plans, 
contact (.astro)
│   ├ ── pages/index.astro  404.astro
│   └── styles/global.css                 # Tailwind + дизайн - токены  ( цвета , 
шрифты )
├ ── public/
│   ├ ── contact.php                       # приём  формы  на  InfinityFree
│   ├ ── .htaccess                         # HTTPS- редирект , 404, кэш , запрет 
/data
│   └── img/*.webp
├ ── docs/  uml/*.puml, wireframes/, screenshots/
├ ── README.md  AGENTS.md  LICENSE  .gitignore
8.5 Переключение  языка : язык  задаётся  первым  сегментом  URL. Astro при
сборке  генерирует  каждую  страницу  три  раза , подставляя  тексты  из
kk/ru/en.json , поэтому  в  HTML уже  правильные  <html lang> , <title> , meta
description  и  hreflang . LangSwitcher  ведёт  на  ту  же  страницу  с  другим
префиксом  ( /ru/projects/  → /kk/projects/ ) и  сохраняет  выбор  в  localStorage .
Корень  /  читает  сохранённый  язык  и  делает  редирект ; без  JS показывает  три
ссылки .
8.6 Хранение  данных : тексты  — JSON- файлы  в  репозитории  ( БД  не  нужна );
язык  и  тема  — localStorage ; сообщения  формы  — contact.php  валидирует  и
дописывает  их  в  data/messages.csv , а  папка  data/  закрыта  для  браузера  через
.htaccess .
8.7 Design decisions и  trade-offs
Page 13 of 25
ID Decision Alternatives Trade-off
DD-
01
Astro static site generator Hand-written HTML; React
SPA (Vite)
+ component reuse,
static HTML output,
near-zero JS, top
Lighthouse scores.
− needs Node.js
build step; deploy =
upload dist/ .
DD-
02
Path-based i18n ( /kk/ /ru/
/en/ ) generated at build time
JS swaps text from JSON at
runtime; ?lang=  parameter
+ correct
lang /meta per
page, shareable
links, works without
JS. − 3× pages in
output (generated
automatically, no
manual copies).
DD-
03
One PHP endpoint for the
contact form on InfinityFree
Formspree/Web3Forms;
mailto:  link
+ server-side
validation, no third-
party storing visitor
data. − cannot be
tested with npm run
dev, only on the
hosted site.
DD-
04
Tailwind CSS with custom
design tokens
Bootstrap; hand-written
CSS
+ fast, consistent
spacing/colors,
small purged CSS. −
risk of a generic "AI
template" look →
own palette, fonts
and layout.
DD-
05
Native View Transitions +
CSS/IntersectionObserver
animations
GSAP, Framer Motion + no heavy
dependencies,
respects reduced
motion easily. −
fewer complex
effects.
Page 14 of 25
Reuse: Astro (MIT), Tailwind (MIT), иконки  ( напр . Lucide — ISC), шрифты  через
@fontsource  (SIL OFL). Шрифт  выбрать  с  поддержкой  казахских  букв  ( Ә , Ғ , Қ , Ң ,
Ө , Ұ , Ү , Һ , І ) — проверить  на  Inter, Manrope, Montserrat. Все  компоненты  с
лицензиями  — в  README.
8.8 UML (editable PlantUML, положить  в  docs/uml/ )
Sequence diagram — смена  языка :
@startuml language_switch
actor Visitor
participant "Browser" as B
participant "LangSwitcher (JS)" as LS
participant "InfinityFree\n(static files)" as Host
Visitor -> B : open /en/projects/
B -> Host : GET /en/projects/
Host --> B : prebuilt HTML (lang="en")
Visitor -> LS : click " ҚАЗ "
LS -> B : localStorage.lang = "kk"
LS -> B : navigate to /kk/projects/
B -> Host : GET /kk/projects/
Host --> B : prebuilt HTML (lang="kk")
B --> Visitor : same page in Kazakh (view transition)
@enduml
Component diagram:
@startuml components
node "Build time (Astro)" {
  [pages/[lang]/*.astro] as Pages
  [BaseLayout] as Layout
  [UI components] as UI
  [i18n utils] as I18n
  [kk.json / ru.json / en.json] as Dict
  Pages --> Layout
  Pages --> UI
  Layout --> I18n
  UI --> I18n
  I18n --> Dict
}
node "InfinityFree (htdocs)" {
  [Static HTML/CSS/JS\n/kk /ru /en] as Static
  [contact.php] as Api
Page 15 of 25
  database "data/messages.csv" as Store
  Api --> Store : append validated message
}
actor Visitor
Pages ..> Static : npm run build → dist/
Visitor --> Static : HTTPS GET
Visitor --> Api : HTTPS POST (form)
@enduml
9. Реализация  и  репозиторий  (T4)
Первую  версию  генерирует  AI по  требованиям  и  архитектуре  из  этого  ТЗ .
Точный  первый  промпт  и  первый  рабочий  результат  нужно  сохранить  для
отчёта .
9.1 Платформа : Claude Code в  VS Code
Claude Code — агент , который  сам  создаёт  файлы , запускает  npm , собирает  сайт
и  делает  коммиты . Он  работает  с  твоим  текущим  аккаунтом  Claude; отдельную
подписку  ради  задания  не  покупать  ( слайд  46). В  отчёте  указать : Claude Code
(VS Code extension), модель , даты.
Подготовка  ( один  раз ):
1. Установить  Node.js 20+ и  Git, в  VS Code — расширение  Claude Code (Anthropic),
войти  в  аккаунт .
2. Создать  папку  tsis01-website , открыть  её  в  VS Code, создать  пустой
публичный  репозиторий  на  GitHub.
3. Экспортировать  это  ТЗ  в  Markdown и  положить  как  docs/TZ.md  — агент
будет  читать  требования  из  файла  ( это  и  есть  context engineering).
4. Положить  в  корень  реальные  данные : docs/content.md  ( твои  тексты : школа ,
предметы , проекты , хобби , планы ) и  фото  в  docs/photos/ .
5. После  каждого  шага  ниже  сохранять  диалог  командой  /export  в  папку
docs/ai-log/  — из  неё  собирается  03_AI_Evidence.pdf.
9.2 Промпты  по  шагам ( шаги  = обмены  AI-01…AI-06 из  раздела  11)
Шаг  0 — инструкции  для  агента . Первым  делом  попроси  создать  AGENTS.md
( требует  задание ) и  CLAUDE.md  ( его  Claude Code читает  автоматически ):
Page 16 of 25
Read docs/TZ.md. Create AGENTS.md with: project scope, stack, commands (npm 
install / dev / build),
folder structure from section 8.4, code conventions from 9.3, acceptance 
criteria AC-01..AC-12,
and hard rules: never invent facts about me (use only docs/content.md), never 
commit secrets or data/*.csv.
Create CLAUDE.md that contains one line: "Follow AGENTS.md and docs/TZ.md." 
Commit: "docs: add agent instructions".
Шаг  1 (AI-01, Planning) — включи  Plan mode (Shift+Tab или  переключатель  в
панели ), чтобы  агент  сначала  только  планировал :
Read docs/TZ.md, docs/content.md and AGENTS.md. Propose an implementation 
plan for iteration 1
(backlog B-01..B-06): order of steps, files per step, and which FR/NFR each 
step covers.
List anything ambiguous or missing in the requirements. Do not write code 
yet.
Шаг  2 (AI-02, Implementation) — главный  промпт , его  точный  текст  и  первый
результат  сохранить  обязательно :
Implement the approved plan. Build my personal portfolio website.
STACK: Astro 5 (static output), Tailwind CSS 4, TypeScript. Scaffold with 
`npm create astro@latest` (minimal template) in the repo root.
No backend except one PHP file public/contact.php. HOSTING: InfinityFree — I 
upload dist/ only, no Node.js on the server.
I18N: locales kk, ru, en via Astro i18n routing (/kk/, /ru/, /en/, 
prefixDefaultLocale: true).
All visible text in src/i18n/{kk,ru,en}.json with identical keys; content 
comes ONLY from docs/content.md.
Each page: correct <html lang>, translated <title>, meta description, 
hreflang links.
Language switcher keeps the same page and saves the choice in localStorage; 
root / redirects to saved or browser language.
PAGES: Home, About & Education (timeline), Learning Portfolio, Projects & 
Skills, Activities & Achievements,
Future Plans, Contact & Privacy, 404. Meet FR-01..FR-10, NFR-01..NFR-08 and 
AC-01..AC-12 from docs/TZ.md.
Page 17 of 25
DESIGN: modern and original — dark theme by default with light toggle, own 
accent palette, large typography,
animated hero background, View Transitions between pages, scroll-reveal 
animations, hover effects on project cards.
Disable all motion under prefers-reduced-motion. WCAG 2.1 AA basics. Mobile-
first, no horizontal scroll from 320px.
Font must support Kazakh letters ( Ә  Ғ  Қ  Ң  Ө  Ұ  Ү  Һ  І ). Optimize photos from 
docs/photos to WebP.
CONTACT: form (name, email, message), client-side validation with localized 
messages, POST via fetch to /contact.php.
contact.php: validate and length-limit input, honeypot, simple rate limit, 
htmlspecialchars, append to data/messages.csv,
return JSON. Add public/.htaccess with HTTPS redirect and ErrorDocument 404.
WORKFLOW: work step by step, run `npm run build` after each step and fix 
errors,
make a small meaningful git commit after each step (conventional commit 
messages).
После  этого  запусти  npm run dev , открой  localhost:4321  и  пиши  правки
обычным  языком  (« сделай  hero ярче », « карточки  проектов  в  две  колонки »).
Можно  прикладывать  скриншоты  прямо  в  чат .
Шаг  3 (AI-03, Testing):
Using section 10 of docs/TZ.md, write a script scripts/check-i18n.mjs that 
verifies kk/ru/en.json have identical
non-empty keys, add it as `npm run check`, run `npx astro check` and `npm run 
build`, then go through TC-01..TC-14
and tell me which ones you can verify from code and which I must test 
manually in the browser. Fix what fails.
Шаг  4 (AI-04, Debugging) — на  реальной  ошибке , например  после  деплоя : « На
https://… форма  возвращает  ошибку  X / на  телефоне  ломается  меню . Вот
скриншот  и  текст  ошибки . Найди  причину , объясни  её  и  исправь ».
Шаг  5 (AI-05, Refactoring):
Page 18 of 25
Refactor for maintainability without changing behavior: remove duplicated 
markup into components,
unused code and dependencies, move magic values to design tokens. Run build 
and check after. Commit as "refactor: ...".
Шаг  6 (AI-06, Review) — промпт  agentic review из  раздела  11, запустить  в  новой
сессии ( чтобы  агент  не  проверял  свою  же  работу  с  тем  же  контекстом ). Затем
по  каждой  находке  решить : accept / correct / reject.
9.3 Правила  кода
Компоненты  маленькие , по  одной  задаче ; общий  BaseLayout  для  всех
страниц .
Семантика : header , nav , main , section , article , footer ; один  h1  на
страницу .
Тексты  — только  в  src/i18n/*.json , ключи  по  схеме  page.section.item
( например  home.hero.title ).
Стили  — Tailwind + токены  в  global.css , без  inline- стилей .
JS — только  для  переключателей , анимаций  и  формы ; без  JS контент  всё
равно  виден .
9.4 Репозиторий
README.md : цель , стек , npm install  → npm run dev  → npm run build , как
деплоить  dist/ , структура  проекта , Third-party components с  лицензиями ,
public URL.
AGENTS.md : scope ( что  можно  и  нельзя  менять ), команды , конвенции  из  9.3,
критерии  приёмки  AC-01..AC-12, запрет  выдумывать  факты , запрет
коммитить  секреты  и  data/messages.csv .
LICENSE  (MIT для  кода ; тексты  и  фото  — All rights reserved), .gitignore
( node_modules , dist , .env , data/*.csv ).
docs/ : исходники  UML, wireframes, скриншоты .
Коммиты  осмысленные  и  маленькие : feat: add i18n routing , feat: project
cards , fix: escape form input , docs: sequence diagram . Не  один  коммит
«upload».
9.5 Чек - лист  чистки  сгенерированного  кода
Удалены  неиспользуемые  компоненты , файлы  и  зависимости  из
package.json
Page 19 of 25
10. Тестирование , безопасность , traceability (T6)
Нужно  минимум  12 выполненных  тестов ; ниже  14. Таблица  одновременно
является  traceability- матрицей : каждый  AC связан  с  тестом . Колонки  Result и
Evidence заполняешь  после  прогона  (Pass/Fail + скриншот ).
Нет  «Lorem ipsum», TODO и  шаблонных  имён
Нет  выдуманных  достижений , сертификатов  и  « процентов  владения
навыками »
Нет  паролей , токенов  и  FTP- данных  в  коде  и  истории  Git
Во  всех  трёх  JSON одинаковый  набор  ключей , нет  пустых  строк
Test Area Steps Expected Traces to Result Evidence
TC-01 Navigation Click every menu item
on every page
Correct page opens,
active item
highlighted
AC-01,
FR-10
TC-
02
Language
switch
On Education (EN) click
ҚАЗ , then РУС
Same page in KZ, then
RU; lang  attr
changes
AC-02
TC-
03
Language
persistence
Choose KZ, open
another page, close and
reopen browser
KZ stays selected AC-03
TC-
04
Content
completeness
Open each page in 3
languages
No missing/English-
only strings; Kazakh
letters render
AC-04,
AC-05,
AC-07,
NFR-08
TC-
05
Links Click all
project/professional
links; run a link checker
No 404; external links
open in new tab with
rel="noopener"
AC-06
TC-
06
Responsive DevTools 360 / 768 / 1366
px + real phone
No horizontal scroll;
burger menu works
AC-11,
NFR-01
TC-
07
Form validation Submit empty form;
invalid email
Localized errors next
to fields; nothing
saved
AC-08
TC-
08
Form success Submit valid data Localized success
message; row in
messages.csv
AC-09
TC-
09
XSS / input
security
Enter <script>alert(1)
</script>  in all fields
Text escaped, no alert AC-10,
NFR-05
Page 20 of 25
Автоматические  проверки : Lighthouse, W3C HTML Validator (validator.w3.org),
WAVE, любой  link checker, php -l  для  синтаксиса .
Ручное  тестирование  с  другим  человеком : дать  однокурснику  3 задания
( найти  школу  автора  на  казахском ; открыть  проект  с  телефона ; отправить
сообщение ), записать  его  замечания .
Журнал  дефектов :
Security & dependability checklist:
Test Area Steps Expected Traces to Result Evidence
TC-10 Accessibility Keyboard-only pass;
Lighthouse + WAVE
All reachable, visible
focus, score ≥ 90, alt
on all images
AC-12,
NFR-03
TC-11 Browser
compatibility
Chrome, Firefox, Edge,
mobile Safari/Chrome
Same layout and
behavior
NFR-08
TC-12 Error handling Open /en/nope/ , /xx/ Custom 404 in
current language;
unknown language
prefix also shows 404
with links to
KZ/RU/EN
FR-10,
FR-02
TC-13 Deployed:
HTTPS
Open http://  URL;
check padlock
Redirect to HTTPS;
valid certificate; no
mixed content
NFR-05
TC-14 Deployed:
performance
Lighthouse on public
URL (mobile)
Performance ≥ 80;
page weight < 1.5 MB
NFR-06
Defect Found by (test) Severity Fix / commit Retested
D-01
HTTPS only, redirect from HTTP in .htaccess
Server-side validation + htmlspecialchars  on output, length limits, honeypot, CSRF
token
data/  closed by .htaccess , messages file not in Git
No secrets in repo (FTP password only in a local password manager)
Graceful failure: custom 404, friendly error if the form cannot save
Backup: GitHub repo + local copy + zip of the release
Page 21 of 25
11. AI workflow и  agentic review (T7)
Нужно  сохранить  минимум  6 осмысленных  обменов  с  AI — точный  промпт  +
полный  ответ  + твоя  оценка . Сохраняй  сразу  ( скриншот / экспорт  чата ), потом
восстановить  сложно .
Для  каждого  обмена  в  AI-use record: tool + date, prompt summary, output used,
problems found, changes made, verification sources.
Промпт  для  agentic review:
Review this repository as a strict code reviewer. Context: <README, 
AGENTS.md, FR/NFR list, AC list>.
Check against: (1) requirements and acceptance criteria, (2) security (XSS, 
CSRF, input validation,
secrets, HTTPS), (3) accessibility (WCAG 2.1 AA basics), (4) maintainability 
(duplication, naming,
content/presentation separation). For each finding give: file, line, 
severity, evidence, suggested fix.
Do not change code yet.
Оценка  находок ( каждую  проверить  самому ):
# Stage Exchange ( что  спросить ) Tool / model /
date
AI-01 Planning Уточнить  FR/NFR и  user stories, найти
пропущенные  требования
AI-
02
Implementation Первый  промпт  из  9.2 → первая  версия
сайта
AI-
03
Testing Сгенерировать  тест - кейсы  по  AC и
проверить  покрытие
AI-
04
Debugging Реальная  ошибка  ( напр . кракозябры  в
казахских  буквах , cookie не  сохраняется )
AI-
05
Refactoring Вынести  дублирующийся  код  в  include/
хелперы , привести  CSS к  переменным
AI-
06
Review Agentic code review ( ниже )
Page 22 of 25
Типичные  кандидаты  на  Rejected: « добавь  базу  данных  или  CMS» ( противоречит
scope и  ограничениям  хостинга ) или  « добавь  авторизацию » ( вынесено  из  scope).
12. Деплой  на  InfinityFree (T8)
Аккаунт  и  поддомен  лучше  создать  в  первый  же  день : активация  и  SSL-
сертификат  могут  занять  время .
1. Зарегистрироваться  на  dash.infinityfree.com → Hosting Accounts → Create
Account.
2. Выбрать  бесплатный  поддомен  ( например  24b031661.freedev.app ). Ничего
не  покупать , «Go Premium» игнорировать .
3. SSL Certificates → выпустить  бесплатный  сертификат  для  поддомена  ( если
он  не  включён  автоматически ).
4. В  astro.config.mjs  указать  site: 'https://<subdomain>' , затем  выполнить
npm run build . Готовый  сайт  появится  в  папке  dist/ .
5. Manage → File Manager → htdocs : удалить  стандартный  index2.html ,
загрузить  содержимое dist/  ( удобнее  всего  через  zip + Upload & Unzip или
FTP, например  FileZilla). Проверить , что  .htaccess  и  contact.php  тоже
загрузились .
6. Создать  htdocs/data/  с  .htaccess  ( Require all denied ): из  браузера  папка
должна  отдавать  403, а  форма  — сохранять  сообщения .
7. Открыть  https://<subdomain>  и  прогнать  TC-01…TC-14 именно  на  публичном
адресе : все  языки  и  страницы , картинки , форму , мобильный  вид , казахские
буквы .
Finding Decision Reason & evidence
R-1 Accepted
R-2 Accepted
R-3 Accepted
R-4 Corrected ( идея  верная , решение  другое )
R-5 Rejected
Page 23 of 25
8. Поставить  тег  релиза  ( git tag -a v1.0 -m "TSIS01 release"  → git push --
tags ) и  сохранить  zip с  dist/ .
9. Записать : public URL, final commit hash, дату  запуска , скриншоты  (desktop +
mobile, 3 языка ), ограничения  хостинга .
Известные  ограничения  InfinityFree ( для  отчёта  и  04_Demo.txt): реклама  в
панели , лимиты  на  нагрузку , anti-bot проверка  при  первом  заходе , ограничения
отправки  почты  из  PHP, возможная  задержка  обновления  DNS/SSL. Перед  тем
как  писать  их  в  отчёт , проверь , что  каждое  реально  встретилось  у  тебя .
13. Пакет  сдачи , Definition of Done, план
13.1 Пакет  сдачи ( имена  файлов  строго  такие  — иначе  отклонят ):
Не  прикладывать  пароли  от  личных  аккаунтов , хостинга , почты  и  приватных
репозиториев . Репозиторий  лучше  сделать  публичным .
Структура  рефлексии  (400–600 слов ): что  изменилось  от  первого  промпта  до
запуска  → что  и  как  ты  проверил  → оставшиеся  ограничения  → следующее
улучшение .
13.2 Definition of Done
File Содержание Из  разделов
ТЗ
01_Report.pdf Requirements, backlog, ethics, design
decisions, diagrams, traceability, test evidence,
launch evidence, reflection 400–600 words
2–8, 10, 12
02_Source  (link) GitHub repo: full source, README, AGENTS.md,
UML source, LICENSE
9
03_AI_Evidence.pdf ≥ 6 exchanges: exact prompts + complete
responses + your evaluation; platform name
11
04_Demo.txt Public HTTPS URL, final commit ID, known
limitations (no credentials — login not used)
12
Сайт  открывается  по  HTTPS, нет  битых  ссылок  и  потерянных  ресурсов
KZ / RU / EN контент  полный , согласованный , удобен  на  desktop и  mobile
Page 24 of 25
13.3 План  на  оставшиеся  2 дня
Что  подготовить  заранее : нужен  Node.js 20+ на  компьютере  для  `npm run
build`, Git и  Claude Code в  VS Code. Реальные  тексты  и  фото  для  сайта  готовишь
сам : AI не  должен  их  выдумывать .
Прослеживается  цепочка : требования  → дизайн  → код  → тесты  → ревью  →
деплой
Можешь  объяснить  код , архитектуру , AI- решения , безопасность  и
ограничения  на  демо
Письмо  отправлено  на  kibo.kz.contact.01@gmail.com с  правильной  темой  до  6
декабря  23:59
Когда Задачи
4 дек , вечер Зафиксировать  ТЗ  ( этот  документ ), собрать
реальные  тексты  и  фото , создать  InfinityFree-
аккаунт  и  GitHub- репо
5 дек , утро Wireframes + UML, первый  промпт  (AI-02),
чистка  кода , переводы  KZ/RU/EN — Iteration 1
5 дек , вечер Первый  деплой , тесты  TC-01…TC-14, user test с
однокурсником
6 дек , день Agentic review + исправления  (Iteration 2),
финальный  деплой , тег  v1.0, скриншоты
6 дек , вечер 01_Report.pdf, 03_AI_Evidence.pdf, 04_Demo.txt →
отправить  до  23:59 ( лучше  до  22:00 с  запасом )
Page 25 of 25
```
