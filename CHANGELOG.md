## Project banners (TODO)
Replace placeholder SVGs in /public/projects/ with real photos:
- bedo-academy.svg → online learning/education scene (1600×700, JPG/WebP under 250KB)
- shelema-smart-bot.svg → AI/chatbot/neural-network scene
- portfolio.svg → clean workspace/developer desk
- tech-electronics-ecommerce.svg → electronics product display
- shelema-bot.svg → automation/code/circuit board scene

# Changelog

All notable changes to Shelema Ageri's portfolio are documented here.

---

## [FEAT-002] Cookie Consent System

### New files

| File | Purpose |
|------|---------|
| `src/context/CookieConsentContext.jsx` | React context providing consent state, `updateConsent`, `openPreferences`, `closePreferences`, and `isPreferencesOpen`. Persists choices to `localStorage` key `cookie_consent_v1`. Dynamically imports Vercel Analytics only after Analytics consent. Cleans up `shelema_theme` and `zt_best_*` keys when Preferences consent is withdrawn. |
| `src/Components/CookieConsent/CookieConsent.jsx` | Fixed bottom banner (z-index 9999) shown on first visit. Three buttons: Accept All, Reject Non-Essential, Manage Preferences. Links to `/privacy`. |
| `src/Components/CookieConsent/CookieConsent.css` | Banner styles. Slide-up animation under `prefers-reduced-motion: no-preference`. Responsive to 320 px. |
| `src/Components/CookieConsent/CookiePreferencesModal.jsx` | Dialog (z-index 10000) with three toggle rows (Necessary always-on, Preferences, Analytics). Focus trap + Escape to close. `aria-modal="true"`. |
| `src/Components/CookieConsent/CookiePreferencesModal.css` | Modal styles, backdrop blur, brand-coloured toggle switches, animated entrance. |
| `src/Pages/Privacy/Privacy.jsx` | Privacy & Cookie Policy page with Navbar, Footer, and "Back to Home" link. Plain-language policy sections with `TODO` markers for user-specific content. |
| `src/Pages/Privacy/Privacy.css` | Prose page styles, brand palette, responsive. |
| `CHANGELOG.md` | This file. |

### Modified files

| File | Change |
|------|--------|
| `src/context/CookieConsentContext.jsx` | Replaced stub with full implementation. |
| `src/Components/CookieConsent/CookieConsent.jsx` | Replaced stub with full banner. |
| `src/Pages/Privacy/Privacy.jsx` | Replaced stub with full policy page. |
| `src/context/ThemeContext.jsx` | `localStorage.setItem('shelema_theme', ...)` now guarded by `window.__cookiePrefsAllowed()`. Reads on init are still unconditional. |
| `src/Components/Footer/Footer.jsx` | Added `useConsent` import, Cookie Settings button (opens preferences modal), Privacy Policy `<Link>` in `footer-bottom`, Privacy Policy `<Link>` in Quick Links section. |
| `src/Components/Footer/Footer.css` | Added `.footer-bottom-actions`, `.footer-cookie-btn`, `.footer-privacy-link` styles. |
| `src/App.jsx` | Added `<CookiePreferencesModal />` alongside `<CookieBanner />` so the modal mounts on every route. |

---

## [FEAT-001] Bootstrap

- Installed `vitest ^3.0.0`, `@vitest/ui ^3.0.0`, `@vercel/analytics ^1.5.0`.
- Added `test` block to `vite.config.js` (`passWithNoTests: true`).
- Added `BrowserRouter` to `src/main.jsx`.
- Added `Routes`/`Route` to `src/App.jsx`; `CookieConsentProvider` wraps the whole tree.
- Added i18n keys (`nav.games`, `cookie.*`, `privacy.*`, `footer.cookieSettings`, `footer.privacyPolicy`) to `src/locales/translations.js` (en/om/am).

---

## What you must supply

### 1. Vercel Analytics ID

The site loads Vercel Analytics via `import("@vercel/analytics").then(({ inject }) => inject())`.
No additional ID is needed in the source — Vercel injects the project ID automatically when
the app is deployed under your Vercel account. Confirm that the Vercel Analytics integration
is enabled in your Vercel project dashboard.

> **TODO in `src/Pages/Privacy/Privacy.jsx`:** once confirmed, remove the TODO comment in
> section 2.3 (Analytics) and optionally add your project name.

### 2. Privacy policy text

Every `{/* TODO: ... */}` comment in `src/Pages/Privacy/Privacy.jsx` marks a placeholder
you should fill in before publishing:

- **Last Updated date** (line ~21) — update whenever the policy changes.
- **Contact section** — confirm your legal name / business name and add a physical address
  if your jurisdiction requires it.
- **Retention period** — Vercel's default; specify if you configure a custom period.
- **Jurisdiction-specific rights** — add GDPR / CCPA language if applicable.
- **Third-party services list** — add any services you embed beyond those already listed.

### 3. Translations

`om` (Afaan Oromoo) and `am` (Amharic) values for `cookie.*`, `privacy.*`,
`footer.cookieSettings`, and `footer.privacyPolicy` in `src/locales/translations.js`
are prefixed `[OM]` / `[AM]`. Replace these placeholders with accurate translations.

---

## How to run tests

```bash
cd c:\Users\negie\OneDrive\Desktop\mywebsite\portfolio
npx vitest run
```

(The test runner is configured in `vite.config.js`. FEAT-003 adds unit tests for
the Zip Trail game logic.)

## How to verify cookie consent locally

1. Open the built app in a browser (`npm run dev`).
2. Open DevTools → Application → Local Storage → clear all keys.
3. Reload the page — the cookie banner appears at the bottom.
4. Click **Accept All** — banner disappears; `localStorage.getItem('cookie_consent_v1')` returns
   `{"version":1,"timestamp":"...","necessary":true,"preferences":true,"analytics":true}`.
5. Reload — banner does not reappear.
6. Click **Cookie Settings** in the footer — the preferences modal opens.
7. Toggle **Preferences** off, click **Save Preferences** — `shelema_theme` and all
   `zt_best_*` keys are removed from localStorage.
8. Clear `cookie_consent_v1` from localStorage and reload — banner reappears.
