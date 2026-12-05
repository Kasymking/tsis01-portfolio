import en from './en.json';
import ru from './ru.json';
import kk from './kk.json';
import tr from './tr.json';

export const languages = ['kk', 'ru', 'en', 'tr'] as const;
export type Lang = (typeof languages)[number];
export const defaultLang: Lang = 'en';

const dictionaries: Record<Lang, unknown> = { kk, ru, en, tr };

/** Page slugs shared by all four languages ('' is Home). */
export const pages = ['', 'about', 'portfolio', 'projects', 'activities', 'plans', 'contact'] as const;
export type PageSlug = (typeof pages)[number];

export function isLang(value: string | undefined): value is Lang {
  return !!value && (languages as readonly string[]).includes(value);
}

/** The language is the first segment of the URL: /kk/projects/ -> kk. */
export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return isLang(first) ? first : defaultLang;
}

/** t('kk', 'home.hero.title'): looks up a dotted key; a missing key fails the build. */
export function t(lang: Lang, key: string): string {
  const value = key.split('.').reduce<unknown>(
    (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
    dictionaries[lang],
  );
  if (typeof value !== 'string') throw new Error(`i18n: missing key "${key}" for "${lang}"`);
  return value;
}

/** Bind t() to one language so templates can write tr('nav.about'). */
export function useTranslations(lang: Lang) {
  return (key: string) => t(lang, key);
}

/** /<lang>/<slug>/ with a trailing slash, the form InfinityFree serves as a folder index. */
export function localizedPath(lang: Lang, slug: PageSlug | string = ''): string {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return clean ? `/${lang}/${clean}/` : `/${lang}/`;
}

/** The same page in another language: /ru/projects/ -> /kk/projects/. */
export function switchLangPath(url: URL, target: Lang): string {
  const parts = url.pathname.split('/').filter(Boolean);
  if (isLang(parts[0])) parts.shift();
  return localizedPath(target, parts.join('/'));
}

/** BCP 47 tags for <html lang> and hreflang. */
export const htmlLang: Record<Lang, string> = { kk: 'kk', ru: 'ru', en: 'en', tr: 'tr' };
