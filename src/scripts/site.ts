/**
 * The site's own small script (the kit's system.js runs the nav, forms and moments).
 * 1. Language switcher: remembers the choice (FR-03).
 * 2. Theme toggle: dark by default, light on request, remembered.
 * 3. Contact form: asks contact.php for a CSRF token before the first send.
 * Without JavaScript every page still shows all its content.
 */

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
