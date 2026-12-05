/**
 * The site's own small script (the kit's system.js runs the nav, forms and moments).
 * 1. Language switcher: remembers the choice (FR-03).
 * 2. Theme toggle: dark by default, light on request, remembered.
 * 3. Contact form: asks contact.php for a CSRF token before the first send.
 * Without JavaScript every page still shows all its content.
 */

import { ditherDevelop } from './fx';

const root = document.documentElement;

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice simply is not remembered */
  }
}

// 1. language
document.querySelectorAll<HTMLAnchorElement>('[data-lang-link]').forEach((link) => {
  link.addEventListener('click', () => store('lang', link.dataset.langLink || 'en'));
});

// 2. theme
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
function applyTheme(theme: 'light' | 'dark') {
  if (theme === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  themeColor?.setAttribute('content', theme === 'light' ? '#f3f5f8' : '#0a0d14');
  // the kit reads <html data-tone> once on load to keep its dark footer dark on a dark page; a switch at run time
  // must update it too, or the footer mixes the light ground with black (a grey band with dark text)
  root.dataset.tone = theme;
  document.querySelectorAll('.theme-switch').forEach((b) => b.setAttribute('aria-pressed', String(theme === 'light')));
}
applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
document.querySelectorAll<HTMLButtonElement>('.theme-switch').forEach((button) => {
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    store('theme', next);
  });
});

// 3. contact form: the CSRF token comes from the server session (contact.php?token)
const form = document.querySelector<HTMLFormElement>('form[data-contact]');
if (form) {
  const tokenField = form.querySelector<HTMLInputElement>('input[name="csrf"]');
  let asked = false;
  const fetchToken = async () => {
    if (asked || !tokenField) return;
    asked = true;
    try {
      const res = await fetch('/contact.php?token=1', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
      if (res.ok) {
        const data = (await res.json()) as { token?: string };
        if (data.token) tokenField.value = data.token;
      }
    } catch {
      asked = false; // try again on the next focus
    }
  };
  form.addEventListener('focusin', fetchToken, { once: false });
  form.addEventListener('pointerenter', fetchToken, { once: true });
}

// 4. lists that draw themselves once on screen (About commit log, Plans road): hidden only once this runs
const drawn = document.querySelectorAll<HTMLElement>('[data-draw]');
if (drawn.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('draw-ready');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -15% 0px' });
  drawn.forEach((el) => io.observe(el));
}

// 5. reveals: headings, cards as a wave, photographs developing from dither dots, the footer name letter by letter.
//    Nothing is hidden until this runs, and nothing at all with reduced motion.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const root = document.documentElement;
  const outside = (el: Element) => !el.closest('.hero, [data-draw], [data-moment]');
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      e.target.classList.add('is-in');
      // a hidden photo never reports itself, so its frame develops it: dots first, then the picture
      e.target.querySelectorAll<HTMLImageElement>(':scope > .rv-img').forEach((img) => ditherDevelop(e.target as HTMLElement, img));
      seen.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  const mark = (el: Element, cls: string) => { el.classList.add(cls); seen.observe(el); };

  document.querySelectorAll('main > section h2').forEach((h) => outside(h) && mark(h, 'rv-h'));

  const groups = new Map<Element, number>();
  document.querySelectorAll('main :is(.card, .facts-card, .tile, .contact-card, .stat, .chip, .t-card, .menu-card, .frame--photo)').forEach((el) => {
    if (!outside(el)) return;
    const parent = el.parentElement!;
    const i = groups.get(parent) ?? 0;
    groups.set(parent, i + 1);
    (el as HTMLElement).style.setProperty('--i', String(Math.min(i, 10)));
    mark(el, 'rv');
  });

  document.querySelectorAll('main :is(.frame__img, .tile__media > img, .slot)').forEach((img) => {
    if (!outside(img)) return;
    const box = img.parentElement!;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.classList.add('rv-scan');
    img.classList.add('rv-img');
    seen.observe(box);
  });

  document.querySelectorAll('[data-letters]').forEach((el) => seen.observe(el));
  root.classList.add('rv-ready');
}
