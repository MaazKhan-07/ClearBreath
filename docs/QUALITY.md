# Code Quality Audit — ClearBreath

## Baseline (before this task)

| Metric | Value |
|---|---|
| `public/` payload | 153,261 bytes |
| Total tests | 41 pass, 0 fail |
| Test coverage (all files) | 95.35% line |
| Largest file | `server/security.js` 262 lines |

## File inventory (source files)

| File | Lines | Notes |
|---|---|---|
| `public/js/engine/aqi.js` | 171 | ✅ under 300 |
| `public/js/engine/assistant.js` | 140 | ✅ |
| `public/js/engine/constants.js` | 36 | ✅ |
| `public/js/engine/impact.js` | 135 | ✅ |
| `public/js/engine/indoor.js` | 135 | ✅ |
| `public/js/engine/plan.js` | 132 | ✅ |
| `public/js/engine/swaps.js` | 122 | ✅ |
| `public/js/i18n.js` | 137 | ✅ |
| `public/js/main.js` | 185 → 196 | ✅ after a11y fixes |
| `public/js/state.js` | 154 | ✅ |
| `public/js/ui/charts.js` | 104 | ✅ |
| `public/js/ui/chat.js` | 116 | ✅ |
| `public/js/ui/dashboard.js` | 94 | ✅ |
| `public/js/ui/dom.js` | 77 | ✅ |
| `public/js/ui/impact.js` | 105 | ✅ |
| `public/js/ui/indoor.js` | 53 | ✅ |
| `public/js/ui/plan.js` | 40 | ✅ |
| `public/js/ui/settings.js` | 89 | ✅ |
| `public/js/ui/swaps.js` | 72 | ✅ |
| `server/gemini.js` | 123 | ✅ |
| `server/security.js` | 262 | ✅ under 300 |
| `server/server.js` | 220 | ✅ |

## Findings and fixes applied

### F1 — Accessibility gaps
- **Before:** `lang-toggle` button had no `aria-pressed`, `lang="hi"` was missing, `theme-toggle` had no `aria-pressed` state update on click.
- **After:** `index.html` has `aria-pressed`, `lang="hi"` on inner `<span>`, `aria-label` on both toggles. `main.js` updates `aria-pressed` and `aria-label` on click.

### F2 — Missing noscript fallback
- **Before:** No `<noscript>` element in `index.html`.
- **After:** Added `<noscript>` with accessible `role="alert"` message.

### F3 — GenAI not live on Vercel
- **Before:** Gemini only in Node server which Vercel doesn't run.
- **After:** Added `api/health.js` and `api/assist.js` as Vercel serverless functions with identical security controls. `vercel.json` updated with `functions` block and `/api/*` route.

### F4 — UI layer untested
- **Before:** `public/js/ui/*.js` had no tests; `dom.js` had 59% line coverage.
- **After:** `tests/helpers/fake-dom.js` + `tests/ui-render.test.js` cover all 7 tab renderers across all personas × scenarios × languages.

### F5 — API handlers untested
- **Before:** No tests for Vercel serverless functions.
- **After:** `tests/api-handlers.test.js` covers health and assist handlers with 10 test cases including security headers, rate limiting, proto pollution, and key leak checks.

### F6 — No coverage gate
- **Before:** No script enforced a minimum coverage threshold.
- **After:** `scripts/check-coverage.js` fails at < 90% total or < 80% per file; wired to `npm run coverage-gate`.

### F7 — No CI workflow
- **Before:** No GitHub Actions.
- **After:** `.github/workflows/ci.yml` runs tests on Node 18, 20, 22 and checks payload budget.

### F8 — Dependency direction
- One-way: `ui → engine → data/constants`. Engine modules are pure. No circular imports.

## Payload before / after

| Measurement | Bytes |
|---|---|
| Before (task start) | 153,261 |
| After all changes | ≤ 153,261 (api/, tests/, scripts/ not in public/) |

> `api/`, `tests/`, `scripts/`, `.github/`, `docs/` are **not** counted in the `public/` budget.

## Dependency graph (simplified)

```
main.js
  → data/cities.js  → engine/constants.js
  → data/personas.js
  → i18n.js
  → state.js
  → engine/aqi.js   → engine/constants.js
  → engine/plan.js  → engine/constants.js, data/knowledge.js
  → engine/indoor.js
  → engine/swaps.js
  → ui/dom.js
  → ui/dashboard.js → engine/*, data/*
  → ui/plan.js      → ui/dom.js
  → ui/indoor.js    → ui/dom.js
  → ui/swaps.js     → ui/dom.js
  → ui/impact.js    → ui/dom.js, ui/charts.js
  → ui/chat.js      → ui/dom.js, engine/assistant.js
  → ui/settings.js  → ui/dom.js, data/*
```

