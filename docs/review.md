# Agentic code review (T7)

- **Date:** 6 December 2026, before the final release.
- **Tool:** Claude Code (VS Code extension), model Claude Opus.
- **Scope:** `src/`, `public/contact.php`, `public/.htaccess`, `public/data/.htaccess`, `docs/`.
- **Checked against:** requirements (FR/NFR in `docs/TZ.md`), security, accessibility, maintainability.

**Prompt (summary).** Review the code against the requirements, security, accessibility and maintainability. For each
finding give the file, the risk and a fix. Do not change anything that is not a real defect.

The agent read the files, then listed its findings. I checked each important finding myself before acting on it.
Each section below gives the decision, its reason and the evidence. After the changes I ran `npm run check`,
`npm run build` and the end-to-end pass (`tests/e2e.cjs`). The result was **14/14 PASS**, including TC-09..TC-13 for the
form, CSRF, validation and rate limit.

## Accepted (3)

### A1. Dead layout props: `effects` and `diagrams` (maintainability)

`BaseLayout.astro` declared an `effects` prop that nothing read. `projects.astro` still passed it. The `diagrams` prop
loaded `diagram.css` and `mount.js`, but no page used it any more, since the Dium diagram was replaced by a screenshot.

- **Check:** a search over `src/` showed that no page passes `diagrams` and that the `effects` flag is never read. The
  kit's `system.js` mounts every `[data-fx]` element on its own.
- **Fix:** I removed both props and their two conditional tags. I also removed `effects` from `projects.astro`.
- **Evidence:** the build is unchanged in output, and the silk-folds panel on Projects still renders (TC-01, TC-02).

### A2. The rate limit counted only successful messages (security, NFR-05)

A script holding a valid CSRF token could post invalid data (HTTP 422) without limit. Every such attempt still costs a
session read and a read of the rate file.

- **Check:** in `contact.php` the timestamp was added to `rate.json` only after a row was written.
- **Fix:** a refused attempt (422) now counts toward the same limit: 3 per IP per 10 minutes. Honest visitors are not
  affected, because the browser runs the same field checks before sending (TC-09).
- **Evidence:** TC-12 (bad e-mail gives 422) and TC-13 (`200,429,429,429`) pass.

### A3. Documentation drift: the "before deploy" checklist (maintainability)

`docs/TO-FILL.md` still said to set the real subdomain and the public URL, but the site was already live.

- **Fix:** I replaced the section with the actual state: the live URL, the `v1.0` tag and what is left.

## Corrected (1)

### C1. Session cookie without the `Secure` flag behind the hosting proxy (security)

The agent pointed out that `session_set_cookie_params` sets `secure` only when `$_SERVER['HTTPS']` is on. InfinityFree
ends HTTPS at its proxy, so PHP can see plain HTTP. Then the session cookie, which carries the CSRF token, would go out
without `Secure`. `public/.htaccess` already handles the same proxy through `X-Forwarded-Proto`.

- **Agent's suggestion:** always set `'secure' => true`.
- **Why I corrected it:** a forced `Secure` cookie is never sent back over `http://127.0.0.1:8080`, where the local PHP
  test runs. The CSRF check would then fail locally, and TC-10..TC-13 would break.
- **What I did instead:** `secure` is now true when `HTTPS` is on **or** the proxy sends `X-Forwarded-Proto: https`.
  The cookie stays `HttpOnly` and `SameSite=Strict`.
- **Evidence:** TC-10..TC-13 pass locally over HTTP. On the public HTTPS site the form saved a test message to
  `htdocs/data/messages.csv`.

## Rejected (1)

### R1. "Refuse every POST that has no `Origin` header"

The agent suggested a stricter origin check. Today a request with no `Origin` and no `Referer` is let through to the
CSRF check.

- **Why I rejected it:**
  - Some privacy extensions and older browsers drop `Origin` or `Referer` on a same-site form post. The form also has
    a no-JavaScript fallback that posts the form directly. Both would be refused for no gain.
  - Forgery is already blocked by the per-session CSRF token, compared with `hash_equals`, and by the
    `SameSite=Strict` session cookie. A cross-site page cannot read or send that token.
  - A request whose `Origin` is present but foreign is still refused with 403.
- **Evidence:** TC-11 shows a post without the token answers 403, whatever its headers.

## Checked with no change needed

- **Escaping:** all output is escaped. Astro escapes text, and `contact.php` stores `htmlspecialchars` values with a
  leading `= + - @` neutralised, which protects against CSV formula injection.
- **Honeypot:** the honeypot field is `aria-hidden` and `tabindex="-1"`, so screen-reader and keyboard users never
  reach it.
- **Language switcher:** each link carries `lang`, `hreflang`, `aria-current` and a full-language `aria-label`.
- **Skip link and 404 page:** a skip link is present. The 404 page sets `<html lang>` and `<title>` for the language
  in the URL.
- **Private data folder:** `data/` is denied twice, by the root `.htaccess` rule and by `data/.htaccess`. The live site
  redirects `/data/` to the host's error page.
