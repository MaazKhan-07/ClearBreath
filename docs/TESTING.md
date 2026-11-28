# Testing — ClearBreath

## Running tests

```bash
node --version    # requires >= 18; no npm install needed
npm test          # 62 tests, should all pass
npm run test:coverage  # with coverage report
```

## Test suite inventory

| File | Suite | Tests |
|---|---|---|
| `tests/a11y-static.test.js` | Static accessibility & CSS hygiene | 8 |
| `tests/api-handlers.test.js` | Vercel `/api/health` + `/api/assist` handlers | 14 |
| `tests/aqi.test.js` | AQI categories and risk tiers | 4 |
| `tests/assistant.test.js` | Offline local coach | 4 |
| `tests/budget.test.js` | Front-end payload size budget | 1 |
| `tests/impact.test.js` | Impact engine calculations | 3 |
| `tests/indoor.test.js` | Indoor air quality recommendations | 2 |
| `tests/plan.test.js` | Daily routine generator | 4 |
| `tests/properties.test.js` | Property-style invariants, matrix coverage, i18n parity | 3 |
| `tests/quality.test.js` | Code quality static guardrails | 3 |
| `tests/security.test.js` | Security controls (payload validation, path traversal, rate limit) | 4 |
| `tests/server-integration.test.js` | Server integration, header parity, Gemini fallback, DOM safety | 4 |
| `tests/state.test.js` | Client state persistence and validation | 3 |
| `tests/swaps.test.js` | Sustainable swaps engine | 3 |
| `tests/ui-render.test.js` | UI rendering smoke tests (all tabs × personas × scenarios × languages) | 2 |

**Total: 62 tests across 15 suites.**

## Coverage

Run `npm run test:coverage` to see per-file line, branch, and function coverage.

Coverage gate: `npm run coverage-gate` fails if total line coverage < 90% or any file < 80%.

Tracked files include all `public/js/engine/*.js`, `public/js/data/*.js`, `public/js/i18n.js`, `public/js/state.js`, `public/js/ui/*.js`, `server/*.js`.

## What tests do NOT cover

- **Live Gemini network calls** — mocked in all tests. Real calls require `GEMINI_API_KEY` and `GEMINI_MODEL` env vars in Vercel dashboard.
- **Full browser UI** — `ui-render.test.js` uses a minimal Node.js fake-DOM stub; full visual/interaction testing requires a browser.
- **End-to-end deployment** — no Vercel/CDN test; test the live URL manually after `git push`.

## Manual checklist

Before submitting:
- [ ] `npm test` → 62/62 pass
- [ ] `public/` total < 153,600 bytes (checked by budget test)
- [ ] Load `index.html` in a browser — no console errors in English and Hindi modes
- [ ] Tab through every control with keyboard only — all reachable
- [ ] Check "Offline coach in use" badge, then set `GEMINI_API_KEY`+`GEMINI_MODEL` and verify "Gemini AI: on" badge
- [ ] Screen reader test: skip-link, landmark nav, live region announcements for scenario/language/theme changes
- [ ] Noscript: disable JS → page shows the noscript message

## Security

All tests that touch security controls: `security.test.js`, `server-integration.test.js`, `api-handlers.test.js`. See [SECURITY.md](../SECURITY.md) for the threat model.
