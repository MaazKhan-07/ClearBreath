# ClearBreath Automated & Manual Testing Guide

## Automated Test Map (`npm test` / `npm run test:coverage`)

All 13 suites use only Node.js built-ins (`node:test` and `node:assert`):

| Test File | What It Verifies |
| :--- | :--- |
| `tests/aqi.test.js` | US EPA AQI boundaries, MAX multiplier rule, risk tiers, 2-hr windows |
| `tests/plan.test.js` | Tier 1–5 daily routine rules, commute swaps, cleanest window extraction |
| `tests/indoor.test.js` | Deterministic hack ranking, DIY vs HEPA priority, plants myth entry |
| `tests/swaps.test.js` | Commute/cooking CO2e swaps, community mode prioritization |
| `tests/impact.test.js` | CO2e emissions formula, carpool halving, N95 0.2x factor, Clean Air Score |
| `tests/assistant.test.js` | 13+ intent matches, context injection, symptom emergency warning, Coach Summary |
| `tests/security.test.js` | Allowlist validation, traversal/dotfile blocking, rate limiter, tag stripping |
| `tests/state.test.js` | Corrupted JSON recovery, schema version reset, delete data |
| `tests/a11y-static.test.js` | Landmarks, single `h1`, unique IDs, label targets, `forced-colors`, `reduced-motion`, 44 px targets |
| `tests/quality.test.js` | Zero `console.log`/`TODO`/`innerHTML`/`eval`, <= 300 lines/file, JSDoc on all exports |
| `tests/budget.test.js` | Total `public/` payload <= 150 KB (`153,600` bytes) and <= 40 KB/file |
| `tests/properties.test.js` | Monotonicity invariants, persona × city × scenario matrix, 1:1 EN/HI i18n parity |
| `tests/server-integration.test.js` | Live HTTP checks, `vercel.json` header parity, 429/415/413/400/404, Gemini fallback, DOM XSS safety |

## 15-Item Manual Browser Checklist

1. **First Load & Default Persona**: Open `http://127.0.0.1:3000`. Verify Sharma Family (Delhi, AQI 312, Tier 5) loads with Coach Summary, city drivers, charts, and 3 best moves.
2. **Demo & Health Disclaimers**: Confirm "Simulated demo data - not live readings" and the non-medical health disclaimer are visible.
3. **Scenario Switcher**: Switch `Severe Smog`, `Moderate Day`, and `Clean Day` and confirm all tabs update consistently.
4. **Keyboard-Only Navigation**: Navigate with `Tab`/`Shift+Tab`/`Enter`/`Space`; verify focus moves to `#view-heading` on tab change.
5. **Focus Visibility & Sticky Header**: Confirm visible focus rings and that `scroll-padding-top` prevents headers from covering focused elements.
6. **Themes & Forced Colors**: Cycle System, Light, Dark, and High Contrast; verify Windows High Contrast (`forced-colors: active`).
7. **200% / 400% Zoom & 320 px Reflow**: Verify no horizontal scrolling or clipped controls.
8. **Text Size Control**: Switch 100%, 125%, and 150% in Profile.
9. **Language Switch (EN / HI)**: Toggle हिन्दी; verify `<html lang="hi">` and complete Hindi UI across all tabs.
10. **Persona Quick-Load**: Load Iyer Household (Mumbai) and Neighbourhood RWA (Lucknow).
11. **Community Action Tracker**: Toggle RWA pledges in Greener Choices and verify collective CO2e estimate updates.
12. **Impact Simulator**: Toggle N95, purifier, windows, exercise, and commute swap; verify live bars and summary.
13. **Offline & Optional Gemini AI Mode**: Verify `Offline coach in use` without keys, and `Gemini AI active` when `GEMINI_API_KEY` + `GEMINI_MODEL` are set.
14. **Static Hosting Fallback**: Serve `public/` statically (e.g. Vercel); verify zero console errors.
15. **Delete My Data & Screen Reader Spot Check**: Click `Delete my data` to reset localStorage and verify focus returns to `#view-heading`.
