# Implementation Plan

Portfolio — Cookie Consent + Zip Trail Puzzle Game

Workspace root: `c:\Users\negie\OneDrive\Desktop\mywebsite\portfolio`

---

## FEAT-001 — Bootstrap (routing, Vitest, translations)

- [ ] 1. Install Vitest, @vitest/ui, and @vercel/analytics; add `test` script.
      In `package.json` add `"vitest": "^3.0.0"` and `"@vitest/ui": "^3.0.0"` to devDependencies,
      `"@vercel/analytics": "^1.5.0"` to dependencies, and `"test": "vitest run"` to scripts.
      Run `npm install` from the workspace root.
      Files: `package.json`
      Verify: `npm run build` — exits 0.

- [ ] 2. Add Vitest test block to vite.config.js.
      Inside `defineConfig({...})`, add `test: { environment: 'node', include: ['src/**/*.test.{js,jsx}'] }`.
      Files: `vite.config.js`
      Verify: `npx vitest run` — exits 0 (zero tests, zero failures).

- [ ] 3. Wrap App in BrowserRouter in main.jsx.
      Import `{ BrowserRouter }` from `'react-router-dom'`. Wrap `<App />` inside `<BrowserRouter>`,
      keeping `<React.StrictMode>` as the outermost element.
      Files: `src/main.jsx`
      Verify: `npm run build` — exits 0.

- [ ] 4. Add Routes to App.jsx and wire providers.
      Import `{ Routes, Route }` from `'react-router-dom'`. Import `CookieConsentProvider` from
      `'./context/CookieConsentContext'`. Import `CookieBanner` from
      `'./Components/CookieConsent/CookieConsent'`. Import `CookiePreferencesModal` from
      `'./Components/CookieConsent/CookiePreferencesModal'`. Import `ZipTrail` from
      `'./Pages/Games/ZipTrail/ZipTrail'`. Import `Privacy` from `'./Pages/Privacy/Privacy'`.
      Wrap the entire existing provider tree in `CookieConsentProvider` (outside ThemeProvider).
      Add `<CookieBanner />` and `<CookiePreferencesModal />` as siblings to `<div className="portfolio-app">`.
      Replace the existing JSX body with:
      ```jsx
      <Routes>
        <Route path="/" element={<PortfolioLayout />} />
        <Route path="/games/zip-trail" element={<ZipTrail />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>
      ```
      where `PortfolioLayout` is the existing full portfolio layout extracted to a local function (or inline
      element) — all existing imports (Home, About, Skills, Projects, Services, Experience, Contact, Footer,
      AIAssistant, ScrollProgress, SearchModal) remain intact under the `/` route.
      Note: ZipTrail and Privacy are stubs at this step — they just need to exist and export a component.
      Files: `src/App.jsx`
      Verify: `npm run build` — exits 0; visiting `/` still renders full portfolio.

- [ ] 5. Add new i18n keys to translations.js.
      Add these keys to `en`, `om`, and `am` blocks (om/am may use English text as placeholder):
      `nav.games`, `cookie.acceptAll`, `cookie.rejectNonEssential`, `cookie.managePreferences`,
      `cookie.necessary`, `cookie.preferences`, `cookie.analytics`, `cookie.settingsLink`,
      `cookie.policyLink`, `cookie.bannerText`, `privacy.title`, `privacy.lastUpdated`,
      `footer.cookieSettings`, `footer.privacyPolicy`.
      Do NOT remove or alter any existing key.
      Files: `src/locales/translations.js`
      Verify: `npm run build` — exits 0.

---

## FEAT-002 — Cookie Consent System

- [ ] 6. Create CookieConsentContext.jsx.
      localStorage key `cookie_consent_v1` shape: `{ version:1, timestamp:ISO, necessary:true, preferences:bool, analytics:bool }`.
      State: `consent` (null = undecided), `isPreferencesOpen` (bool).
      On mount: read and parse `cookie_consent_v1`; if present, restore consent; if `analytics:true`,
      dynamically import `@vercel/analytics` and call `inject()`.
      `updateConsent({ necessary, preferences, analytics })`: write to localStorage with timestamp,
      update state, close modal. If analytics is true, `import('@vercel/analytics').then(m => m.inject())`.
      If `preferences` is false: `localStorage.removeItem('shelema_theme')` and iterate all keys
      deleting those matching `/^zt_best_/`.
      Keep `window.__cookiePrefsAllowed` updated: set it to `() => consent?.preferences === true`
      in a useEffect on `consent` changes.
      Exports: `CookieConsentProvider`, `useConsent` hook, context value
      `{ consent, updateConsent, openPreferences, closePreferences, isPreferencesOpen }`.
      Files: `src/context/CookieConsentContext.jsx`
      Verify: `npm run build` — exits 0.

- [ ] 7. Create CookieBanner component.
      Renders only when `consent === null` (useConsent()). Fixed bottom, z-index 9999.
      Three buttons: Accept All → `updateConsent({necessary:true,preferences:true,analytics:true})`;
      Reject Non-Essential → `updateConsent({necessary:true,preferences:false,analytics:false})`;
      Manage Preferences → `openPreferences()`.
      Include a `<Link to="/privacy">` using react-router-dom for the policy link.
      All buttons have `aria-label`. Slide-up enter animation in
      `@media (prefers-reduced-motion: no-preference)` only.
      Files: `src/Components/CookieConsent/CookieConsent.jsx`,
             `src/Components/CookieConsent/CookieConsent.css`
      Verify: `npm run build` — exits 0.

- [ ] 8. Create CookiePreferencesModal component.
      Renders when `isPreferencesOpen` is true. Three toggle rows:
      Necessary (always on, `disabled` toggle), Preferences (default from current consent or true),
      Analytics (default from current consent or false).
      Save → `updateConsent({necessary:true, preferences, analytics})`.
      Close/Cancel → `closePreferences()`.
      Focus trap: when modal opens, focus first interactive element; Tab cycles within modal; Escape closes.
      `role="dialog"`, `aria-modal="true"`, `aria-label="Cookie Preferences"`.
      Files: `src/Components/CookieConsent/CookiePreferencesModal.jsx`,
             `src/Components/CookieConsent/CookiePreferencesModal.css`
      Verify: `npm run build` — exits 0.

- [ ] 9. Create Privacy page.
      A full page at `/privacy`. Import and render existing `Navbar` and `Footer` for consistent look.
      Manage `isSearchOpen` state locally and pass to Navbar/SearchModal.
      Content sections: What We Collect, Cookies (Necessary/Preferences/Analytics table), Third-Party
      Services (Vercel Analytics — `/* TODO: add your Vercel Analytics ID */`), Your Rights, Contact.
      Include a `<Link to="/">← Back to Home</Link>`. Use `t.privacy.title` for the page heading.
      Mark all placeholder text with `{/* TODO: ... */}` JSX comments.
      Files: `src/Pages/Privacy/Privacy.jsx`, `src/Pages/Privacy/Privacy.css`
      Verify: `npm run build` — exits 0; `/privacy` renders without crash.

- [ ] 10. Guard ThemeContext localStorage write behind consent.
       In the existing `useEffect` in `ThemeContext.jsx` that calls
       `localStorage.setItem('shelema_theme', theme)`, prepend:
       ```js
       const allowed = window.__cookiePrefsAllowed?.();
       const stored = localStorage.getItem('cookie_consent_v1');
       const hasDecided = stored !== null;
       if (hasDecided && allowed === false) return;
       ```
       Reading from localStorage on init remains unconditional.
       Do NOT change any other ThemeContext logic.
       Files: `src/context/ThemeContext.jsx`
       Verify: `npm run build` — exits 0.

- [ ] 11. Extend Footer with Cookie Settings and Privacy links.
       Import `useConsent` from `'../../context/CookieConsentContext'` and `{ Link }` from
       `'react-router-dom'`.
       In footer-bottom: add `<button onClick={openPreferences} className="footer-cookie-btn"
       aria-label="Open cookie settings">{t.footer.cookieSettings}</button>` and
       `<Link to="/privacy" className="footer-privacy-link">{t.footer.privacyPolicy}</Link>`.
       In the Quick Links `<ul>`: add `<li><Link to="/privacy">{t.footer.privacyPolicy}</Link></li>`.
       Do NOT remove or move any existing footer element.
       Files: `src/Components/Footer/Footer.jsx`
       Verify: `npm run build` — exits 0; footer renders with Cookie Settings button and Privacy link.

- [ ] 12. Create CHANGELOG.md.
       At workspace root. Lists: all new files, all modified files, everything the user must supply
       (Vercel Analytics measurement ID, real policy text for all TODO placeholders in Privacy.jsx),
       how to run tests (`npm run test` or `npx vitest run`), how to verify cookie consent locally
       (clear localStorage → reload → banner appears; accept → reload → no banner;
       check `localStorage.getItem('cookie_consent_v1')`).
       Files: `CHANGELOG.md`
       Verify: file exists and is readable.

---

## FEAT-003 — Zip Trail Puzzle Game

- [ ] 13. Create mulberry32 PRNG module.
       Export `function mulberry32(seed)` returning a `() => number` closure producing values in [0,1).
       Standard mulberry32 bit-manipulation algorithm. Seed is a uint32.
       Also export `getDailySeed()` → `(year * 10000 + month * 100 + day)` using UTC date.
       Export `getRandomSeed()` → `Date.now() & 0xFFFFFFFF`.
       Files: `src/lib/zipTrail/prng.js`
       Verify: `npx vitest run` — module loads without error (no tests yet at this step).

- [ ] 14. Create puzzle generator module.
       Export `generatePuzzle(size, seed, difficulty)` → `{ grid, solution, size, checkpoints, seed }`.
       Algorithm: randomized DFS Hamiltonian path with backtracking using `mulberry32(seed)` for
       neighbor shuffling. If DFS fails to cover all cells within backtrack budget (e.g. 500 backtracks),
       fall back to snake path (row i goes LTR if even, RTL if odd) then apply random segment reversals.
       `checkpoints`: 'easy' → 4, 'medium' → 6, 'hard' → 8 checkpoints (clamped to [3, size*size]).
       Checkpoint positions: evenly spaced indices in solution array; first=1, last=k.
       `grid`: 2D array `[row][col]` of objects `{ checkpoint: null | number }`.
       Files: `src/lib/zipTrail/generator.js`
       Verify: `npx vitest run` — still passes (generator tests not added yet).

- [ ] 15. Create win validator module.
       Export `validateWin(path, grid, size)` → boolean.
       Checks: (a) `path.length === size*size`, (b) every cell visited exactly once, (c) consecutive
       cells are adjacent (differ by 1 in exactly one coordinate), (d) first cell is checkpoint 1,
       last cell is last checkpoint, (e) all checkpoints appear in ascending order along path.
       Export `validatePartial(path, grid, size)` → `{ valid: boolean, reason: string }`.
       Checks: no repeated cells, all moves adjacent, checkpoints visited in order so far.
       Files: `src/lib/zipTrail/validator.js`
       Verify: `npx vitest run` — still passes.

- [ ] 16. Write generator tests.
       Five test cases using `describe`/`it` (Vitest):
       1. Path length equals N*N for sizes 4–7.
       2. Generated solution passes validateWin.
       3. Checkpoint positions are strictly increasing along solution.
       4. Same seed + same date = same getDailySeed() output.
       5. Same (size, seed, difficulty) produces identical grids across two calls.
       Files: `src/lib/zipTrail/generator.test.js`
       Verify: `npx vitest run` — all generator tests pass.

- [ ] 17. Write validator tests.
       Five test cases:
       1. validateWin returns true for the generated solution converted to path array.
       2. validateWin returns false for incomplete path (truncated solution).
       3. validateWin returns false when two cells are swapped (non-adjacent move introduced).
       4. validatePartial returns `{ valid: true }` for a correct path prefix.
       5. validatePartial returns `{ valid: false }` when path skips a checkpoint.
       Files: `src/lib/zipTrail/validator.test.js`
       Verify: `npx vitest run` — all 10 tests (generator + validator) pass.

- [ ] 18. Create ZipTrail page wrapper.
       A full-page route component. Manages its own `isSearchOpen` state.
       Renders `<Navbar onSearchOpen={...} />`, `<SearchModal isOpen={...} onClose={...} />`,
       and `<Footer />` for consistent site chrome.
       Main area: page title (t.nav.games or "Zip Trail"), short rules blurb, then `<ZipTrailGame />`.
       Import `useLanguage` for translations. `<Link to="/">← Home</Link>` breadcrumb.
       Files: `src/Pages/Games/ZipTrail/ZipTrail.jsx`, `src/Pages/Games/ZipTrail/ZipTrail.css`
       Verify: `npm run build` — exits 0; `/games/zip-trail` route renders page chrome and game area.

- [ ] 19. Create ZipTrailGame interactive component — board and state.
       State: `puzzle` (from generatePuzzle), `playerPath` ([r,c][] array), `gameStatus`
       ('idle'|'playing'|'won'), `timerMs`, `isDragging`, `mode` ('daily'|'random'),
       `gridSize` (4–7, default 5), `difficulty` ('easy'|'medium'|'hard'), `hintCell` ([r,c]|null).
       On mount and whenever (mode, gridSize, difficulty) changes: regenerate puzzle.
       Timer: `setInterval` every 100 ms on first path cell placed; cleared on win or reset.
       Win check: call `validateWin` after every path change; if won → `gameStatus = 'won'`,
       clear timer, write `zt_best_{size}` to localStorage if `useConsent().consent?.preferences`.
       Rendering: CSS Grid board, each cell a `<div>` with `data-row`/`data-col`. Checkpoint cells
       show number badge. Path cells get `in-path` class and directional connector classes
       (`connect-top`, `connect-right`, `connect-bottom`, `connect-left`) based on neighbors in path.
       Start cell gets `path-start`, end gets `path-end`. Invalid flash: a `invalid-flash` CSS class
       added for 300 ms then removed.
       Files: `src/Pages/Games/ZipTrail/ZipTrailGame.jsx` (initial render + state; interaction next step)
       Verify: `npm run build` — exits 0; board grid renders with checkpoints visible.

- [ ] 20. Add interaction — mouse, touch, keyboard — to ZipTrailGame.
       Mouse: `onMouseDown` on a cell: if cell is checkpoint 1 or current path tail's adjacent neighbor,
       begin extending path; set `isDragging = true`. `onMouseEnter` during drag: extend if adjacent to
       tail and not in path, or trim if cell is already in path (set path to slice up to and including
       that cell). `onMouseUp` / `onMouseLeave` on board: set `isDragging = false`.
       Touch: `onTouchStart` → same as mousedown using `touch.target`. `onTouchMove` → use
       `document.elementFromPoint(touch.clientX, touch.clientY)` to find cell under finger, same extend/trim logic.
       `onTouchEnd` → end drag.
       Keyboard: `tabIndex={0}` on board div. `onKeyDown`: Arrow keys extend path from tail toward
       the adjacent cell in that direction; Backspace removes last path cell; R calls reset.
       Focus management: when game page loads, focus the board.
       Controls bar below grid: Undo button (`onClick={() => setPlayerPath(p => p.slice(0,-1))}`),
       Reset button (clear path, reset timer), Hint button (find next correct cell from solution after
       current tail, flash `hintCell` for 1.5 s), New Puzzle button (new random seed → generatePuzzle),
       Daily/Random toggle, grid size buttons 4×4–7×7, difficulty buttons Easy/Medium/Hard.
       Win overlay: when `gameStatus === 'won'`, render an overlay div with time display, share button
       (`navigator.clipboard.writeText(buildShareText(puzzle, playerPath, timerMs))`), and Play Again.
       Share text format: `Zip Trail ${gridSize}×${gridSize} ${formatTime(timerMs)}\n{emoji grid}` where
       filled cells are 🟪, path are 🟣, checkpoints are 🔢.
       All buttons have `aria-label`.
       Files: `src/Pages/Games/ZipTrail/ZipTrailGame.jsx` (extend the existing file from step 19)
       Verify: `npm run build` — exits 0; drag and keyboard interaction work in browser.

- [ ] 21. Create ZipTrailGame.css.
       CSS Grid board layout: `grid-template-columns: repeat(var(--grid-size), 1fr)`.
       Cell styles: square aspect ratio via `aspect-ratio: 1`, border, hover highlight.
       `in-path` class: filled with `--clr-primary` at 60% opacity. `path-start`/`path-end`: solid fill.
       Connector lines: `connect-top/right/bottom/left` extend a pseudo-element to meet adjacent
       in-path cell (creates the visual path line).
       Checkpoint badge: centered number, branded color.
       `invalid-flash`: red border pulse keyframe animation.
       `hint-flash`: gold/yellow border pulse keyframe animation.
       Win overlay: full-board overlay with centered content, backdrop blur.
       Controls bar: flex wrap, gap, responsive.
       ALL keyframe animations and transitions inside `@media (prefers-reduced-motion: no-preference)`.
       CSS variables: `--grid-size` set via inline style from JS.
       Files: `src/Pages/Games/ZipTrail/ZipTrailGame.css`
       Verify: `npm run build` — exits 0; board looks correct at 320px and 1440px viewport.

- [ ] 22. Add Games link to Navbar.
       Import `{ Link }` from `'react-router-dom'` at top of Navbar.jsx.
       In the `<ul className="nav-links">`, insert a new `<li>` before the Contact `<li>`:
       ```jsx
       <li>
         <Link
           to="/games/zip-trail"
           className={activeSection === 'games' ? 'active' : ''}
           onClick={() => setMenuOpen(false)}
         >
           {t.nav.games || 'Games'}
         </Link>
       </li>
       ```
       Do NOT modify any other navLink item or the Works dropdown. Keep all anchor-link `<a>` elements
       as-is.
       Files: `src/Components/Navbar/Navbar.jsx`
       Verify: `npm run build` — exits 0; Games link appears in nav and navigates to /games/zip-trail.

- [ ] 23. Update SearchModal to use useNavigate for internal routes.
       Import `{ useNavigate }` from `'react-router-dom'`.
       Call `const navigate = useNavigate()` inside the component.
       In `handleItemClick`: change the existing `else` branch (window.open) to:
       if `href.startsWith('/')` → `navigate(href); onClose()` else `window.open(href, '_blank', 'noopener,noreferrer')`.
       In `handleKeyDown` Enter branch: same logic (if `href.startsWith('/')` → navigate + close; else window.open).
       No other changes to SearchModal.
       Also add `{ id: 'game', label: 'Games' }` to the `FILTERS` array in SearchModal.jsx, and
       update the filter logic to handle `activeFilter === 'game'` returning items where
       `item.tags?.includes('game')`.
       Files: `src/Components/SearchModal/SearchModal.jsx`
       Verify: `npm run build` — exits 0.

- [ ] 24. Add Zip Trail to searchableItems in projects.js.
       Append to the `searchableItems` array (not the `projects` array):
       ```js
       {
         id: 'zip-trail-game',
         title: 'Zip Trail — Puzzle Game',
         description: 'An original path-drawing puzzle game. Fill every cell by connecting numbered checkpoints in order.',
         tags: ['game', 'puzzle', 'zip trail', 'interactive'],
         type: 'section',
         category: null,
         href: '/games/zip-trail',
         liveUrl: null,
         repoUrl: null,
       }
       ```
       Files: `src/data/projects.js`
       Verify: `npm run build` — exits 0; Zip Trail appears in search results when typing "game" or "zip".

---

## Final verification (run after all items complete)

```
npm run build        # 0 errors
npx vitest run       # all tests pass (generator + validator suites)
```

Manual checks:
1. `/` — full portfolio renders, existing features intact.
2. `/games/zip-trail` — game loads with 5×5 grid, timer starts on first move, win screen appears.
3. `/privacy` — policy page renders with Navbar and Back to Home link.
4. First visit (after clearing localStorage) — cookie banner visible at bottom.
5. Accept All → `localStorage.getItem('cookie_consent_v1')` has `analytics:true`.
6. Reject Non-Essential → banner gone, `analytics:false`.
7. Footer → "Cookie Settings" button reopens preferences modal.
8. Footer Quick Links → "Privacy Policy" link navigates to /privacy.
9. Search "zip" → Zip Trail result; click navigates without full page reload.
10. Navbar "Games" link navigates to /games/zip-trail.
