# Zip Trail puzzle game — FEAT-003

This commit adds a full path-drawing puzzle game to the portfolio site. A seeded Hamiltonian-path generator produces a grid with numbered checkpoints; the player draws a continuous path from checkpoint 1 to the last checkpoint, hitting every checkpoint in order and filling every cell exactly once. The implementation is split cleanly into a pure library (`src/lib/zipTrail/`), a game UI component, and a page shell. Cookie consent is integrated correctly for best-time persistence: writes happen only when `consent.preferences === true`, and the existing context already cleans up `zt_best_*` keys when preferences consent is withdrawn.

**Watch for:**
- **Stale-closure bug in `extendPath` (confirmed)** — the first version of the path-extension function captures `timerMs` from the closure and uses `timerMs + 100` as the recorded finish time. A second copy of the function (`extendPathSafe`) fixes this with a `timerMsRef`, but the original `extendPath` is never called; it is dead code that only clutters the component.
- **`validatePartial` imported but never called (confirmed)** — the validator is imported in `ZipTrailGame.jsx` but no partial validation runs during gameplay; the import is dead.
- **`perturbSnakePath` doesn't guarantee Hamiltonianness after reversal (likely)** — the internal-adjacency check on reversed segments only verifies that the reversed sub-array is internally connected, but doesn't verify that the original edges removed by the reversal (between `p[lo-1]`/`p[lo]` and between `p[hi]`/`p[hi+1]`) are actually broken; the seam check (`prevOk`, `nextOk`) does that for the outer seams but the reversal can still introduce jumps within the original path that the reversal reorders non-adjacently.
- **Win overlay is not focus-trapped (confirmed)** — focus is not moved into the win dialog when it appears, and keyboard focus can remain on the last cell under the overlay.
- **Keyboard handler scope (confirmed)** — `onKeyDown` is on the outer `div.zt-game` with `tabIndex={-1}`, meaning keyboard navigation only works if the user has explicitly focused that container.

**Verdict**: NEEDS_CHANGES

---

## High-level view

The partial validator is imported into the game component but never called, so the in-game feedback for bad moves relies solely on the adjacency check inside `extendPathSafe`. The richer checkpoint-ordering enforcement it provides is unused.

The game component contains two copies of the core path-extension logic: `extendPath` captures `timerMs` stalely from the closure; `extendPathSafe` corrects this with a ref. Only the latter is called. The original function was not removed.

Consent gating for best-time writes is correct: `localStorage.setItem` for `zt_best_*` is gated on `consent?.preferences === true`, and `updateConsent` already sweeps those keys when preferences consent is withdrawn. `bestTimes` is read unconditionally on mount, which is appropriate — reading locally stored data the user placed on their own device doesn't require consent.

Accessibility has solid grid semantics and aria-labels throughout, but focus management on the win overlay is missing: the `role="dialog" aria-modal="true"` card does not auto-focus or trap Tab, leaving keyboard users stranded on the now-hidden grid cell. Arrow-key navigation requires the game container to already have focus, which never happens programmatically.

All animations are inside `@media (prefers-reduced-motion: no-preference)`. The purely decorative connection-line visuals carry no motion and are correctly outside the guard.

The FEAT-001/002 surfaces (cookie consent system, existing routes, theme context) are untouched except for the deliberate additions. No existing tests or routes appear regressed.

---

<details>
<summary>Issues (6)</summary>

1. **Dead `extendPath` function** — `extendPath` is defined and captures `timerMs` stalely but is never called; `extendPathSafe` does the same job correctly via `timerMsRef`. Remove `extendPath` to eliminate confusion and dead code.

2. **Unused `validatePartial` import** — `validatePartial` is imported in `ZipTrailGame.jsx` but never invoked. Either wire it up for real-time invalid-checkpoint feedback or remove the import.

3. **Win overlay lacks focus trap and auto-focus** — the `role="dialog" aria-modal="true"` overlay has no `useEffect` that moves focus to a button inside it, and no `Tab` key trap. Screen-reader and keyboard-only users cannot interact with the "Share" or "Play Again" buttons without manually finding them. Add auto-focus on the first action button and a Tab-cycle trap inside the dialog.

4. **Keyboard navigation requires explicit container focus** — `onKeyDown` is on `div.zt-game[tabIndex=-1]`. The container is never programmatically focused (e.g. on puzzle load), so arrow-key navigation silently does nothing until the user clicks inside the game area. Auto-focus the container on mount or when a new puzzle generates.

5. **`perturbSnakePath` Hamiltonianness not fully guaranteed (likely)** — the reversal validation confirms seam adjacency but only checks that the reversed segment is internally adjacent as a reversed array. If the original snake path has a right-turn at position `lo` (not a straight line), the reversed segment may start with a cell not adjacent to `p[lo-1]`. The `prevOk` / `nextOk` guards should catch this in practice, but there is no test that exercises the perturbed fallback path's Hamiltonianness independently of the DFS path.

6. **No test for the snake-path fallback** — the generator tests all use sizes 4–7 with seeds that likely hit the DFS path. The correctness of `perturbSnakePath` as a Hamiltonian-path producer is not covered by any test case. Add a test that forces the fallback (e.g. by setting `BACKTRACK_LIMIT` to 0 via a parameter or by using a known failing seed) and asserts `solution.length === size * size` and adjacency of every consecutive pair.

</details>

---

<details>
<summary>Details</summary>

## Dead `extendPath` and stale-closure fix

`ZipTrailGame.jsx` defines two functions that do the same job. `extendPath` (around line 155) captures `timerMs` and `consent` from the closure and uses `timerMs + 100` as the recorded finish time — a known stale-closure problem in React, because `setPlayerPath`'s updater runs asynchronously and `timerMs` from the outer scope is a snapshot. `extendPathSafe` (around line 205) replaces the stale read with `timerMsRef.current`, which is kept current by a `useEffect`. Every call site uses `extendPathSafe`. `extendPath` is never called and can be deleted without any behavior change.

## `validatePartial` import without usage

```js
import { validateWin, validatePartial } from "../../../lib/zipTrail/validator.js";
```

`validatePartial` is imported but never called. The in-game feedback for bad moves is handled solely by the adjacency check inside `extendPathSafe`. The validator was clearly designed to catch out-of-order checkpoint visits; it is currently wasted capability and will produce a lint warning.

## Win overlay focus management

The overlay renders when `gameStatus === "won"`:

```jsx
<div className="zt-win-overlay" role="dialog" aria-modal="true" aria-label="Puzzle solved">
  <div className="zt-win-card">
    ...
    <button className="zt-btn zt-btn-share" ...>📋 Share Result</button>
    <button className="zt-btn zt-btn-new" ...>🎲 Play Again</button>
  </div>
</div>
```

There is no `useEffect` that calls `.focus()` on the first button when `gameStatus` transitions to `"won"`, and no keyboard trap that keeps Tab cycling inside the card. A screen reader user who completes the puzzle by keyboard will have focus stranded on the last grid cell, which is now hidden behind the overlay backdrop. WCAG 2.1 success criterion 2.1.2 (No Keyboard Trap) requires that focus be movable into and out of the dialog.

## Keyboard navigation discoverability

`div.zt-game` has `onKeyDown` and `tabIndex={-1}`. `tabIndex={-1}` makes the element programmatically focusable but excludes it from the tab order, so the user cannot Tab to it. The game rules in the page hero list arrow keys and Backspace, but those keys do nothing until the game container has focus. There is no `useEffect(() => { gridRef.current?.focus() }, [puzzle])` or similar. A new player who lands on the page and tries arrow keys without first clicking will get no response.

## Snake-path fallback coverage

All five generator test seeds likely succeed via DFS (backtrack limit 5000 is generous for ≤6×6), so `perturbSnakePath` is never exercised by the test suite. The seam guards (`prevOk`, `nextOk`) check outer adjacency after reversal, but the reversed segment's internal adjacency check only verifies the already-reversed array; it does not verify that the cells at the reversal boundaries were adjacent in the original direction of traversal. Because the input is always a valid snake path (all consecutive cells are adjacent), the reversal cannot produce internal non-adjacency — but the missing test means that any future change to the fallback has no coverage to catch regressions.

</details>

---

<details>
<summary>File map</summary>

| File | What changed |
|---|---|
| `src/lib/zipTrail/prng.js` | New — mulberry32 PRNG, daily seed, random seed |
| `src/lib/zipTrail/generator.js` | New — Hamiltonian-path generator, snake fallback, checkpoint placement |
| `src/lib/zipTrail/validator.js` | New — full win validator, partial validator |
| `src/lib/zipTrail/generator.test.js` | New — determinism, Hamiltonian property, checkpoint order, seed tests |
| `src/lib/zipTrail/validator.test.js` | New — win/partial validator unit tests |
| `src/Pages/Games/ZipTrail/ZipTrailGame.jsx` | New — interactive game board, timer, mouse/touch/keyboard, consent-gated best-time write |
| `src/Pages/Games/ZipTrail/ZipTrailGame.css` | New — game board styles, reduced-motion guards |
| `src/Pages/Games/ZipTrail/ZipTrail.jsx` | New — page shell with Navbar/Footer/SearchModal |
| `src/Pages/Games/ZipTrail/ZipTrail.css` | New — page wrapper and hero styles |
| `src/data/projects.js` | Added `zip-trail-game` searchable item |
| `src/Components/Navbar/Navbar.jsx` | Added Games nav link pointing to `/games/zip-trail` |
| `src/Components/SearchModal/SearchModal.jsx` | Minor — `page` type handling in filter/navigation (supports the new searchable item) |

Full diff: `git diff HEAD~1`

</details>
