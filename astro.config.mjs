// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// The public HTTPS address on InfinityFree. Change it here once the subdomain is final:
// it feeds canonical links, hreflang and og:url.
const SITE = process.env.SITE_URL || 'https://qsportfolio.freedev.app';

export default defineConfig({
  site: SITE,
  output: 'static',
  devToolbar: { enabled: false },
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  i18n: {
    locales: ['kk', 'ru', 'en', 'tr'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
