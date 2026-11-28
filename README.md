# ClearBreath — Urban Air Quality Assistant

**A zero-dependency, offline-capable household and community air quality coach that helps families navigate severe winter smog with low-exposure routines, indoor air hacks, and low-emission alternatives.**

---

## Challenge & Chosen Vertical

- **Challenge**: *Urban Air Quality Assistant* — Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution, suggesting low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.
- **Chosen Vertical / Persona**: A household-and-community air quality coach for families in smog-affected cities (defaulting on first load to the fictional **Sharma Family in Delhi NCR in late November**, with children and a 72-year-old grandparent with COPD).

## Challenge Requirements to Features

| Challenge Phrase | Tab / Surface | Implementing Modules |
| :--- | :--- | :--- |
| Low-emission daily routines | **My Day** | `public/js/engine/plan.js`, `public/js/ui/plan.js` |
| Indoor air quality hacks | **Indoor Air** | `public/js/engine/indoor.js`, `public/js/ui/indoor.js` |
| Sustainable alternatives | **Greener Choices** | `public/js/engine/swaps.js`, `public/js/ui/swaps.js` |
| Tailored to location & lifestyle | **Today**, **Profile**, Header | `public/js/data/cities.js`, `public/js/data/personas.js`, `public/js/state.js` |
| Clearly explaining direct impact | **Today**, **My Day**, **Indoor Air**, **Greener Choices**, **Impact** | `public/js/engine/impact.js`, `public/js/ui/impact.js` |
| Families and communities | **Profile** (Family/RWA mode), **Greener Choices** (RWA tracker) | `public/js/ui/settings.js`, `public/js/ui/swaps.js` |
| Severe winter smog & GenAI coach | **Today** (Coach Summary), **Ask** (Offline + optional Gemini) | `public/js/engine/assistant.js`, `server/gemini.js`, `public/js/ui/chat.js` |

---

## Architecture

- **Dependency Direction**: `ui/*` → `engine/*` → `data/*` and `engine/constants.js` (strictly acyclic; engine modules are pure and never touch DOM, storage, or network).
- **Single Source of Truth**: `public/js/engine/constants.js` freezes all AQI breakpoints, tier thresholds, sensitivity multipliers, emission/exposure factors, and shared allowlists (`ALLOWED_CITIES`, `ALLOWED_COMMUTE_MODES`, `ALLOWED_COOKING_FUELS`, etc.) imported by both client `state.js` and server `security.js`.
- **State Store**: `public/js/state.js` exposes `createStore()` (`get`, `set`, `reset`, `subscribe`) backed by schema-validated `localStorage`.
- **How to Extend**:
  - **Add a city**: Add an entry to `RAW_CITIES` in `public/js/data/cities.js` and its ID to `ALLOWED_CITIES` in `public/js/engine/constants.js`.
  - **Add a rule/hack**: Append a declarative rule object to `HACKS` in `indoor.js`, `KNOWLEDGE_ENTRIES` in `knowledge.js`, or tier rules in `plan.js`.
  - **Add a language**: Add a locale object matching `STRINGS.en` keys in `public/js/i18n.js` and add the code to `ALLOWED_LANGUAGES` in `constants.js`.

---

## Approach & Decision Logic

1. **Household Sensitivity Multiplier & Risk Tier**:
   - Multipliers: general adult `1.0x`, child `<12` `1.25x`, elder `65+` `1.25x`, pregnancy `1.3x`, asthma/COPD/heart condition `1.5x`.
   - Household multiplier = **MAX** of groups present (not product). `Effective AQI = round(Outdoor AQI × Multiplier)`.
   - Risk Tiers: `0–50` Tier 0 (Clean), `51–100` Tier 1 (Mild), `101–150` Tier 2 (Caution), `151–200` Tier 3 (High), `201–300` Tier 4 (Very High), `301+` Tier 5 (Severe).
2. **Cleanest & Worst 2-Hour Windows**: `findBestAndWorstWindows()` locates the lowest- and highest-average contiguous 2-hour windows in the 24-hour curve.
3. **Indoor Hack Ranking**: `score = (expectedEffect × applicability) / cost`, with alphabetical tie-breaking.
4. **Impact Formulas & Assumptions**:
   - **Weekly Commute CO2e (kg)**: `factor × dailyKm × 2 × 5` (car `0.17`, auto/cab `0.10`, EV `0.08`, two-wheeler `0.05`, bus `0.05`, metro/train `0.03`, walk/cycle/WFH `0`; carpool divides car by occupants).
   - **Daily PM2.5 Exposure Index (ug/m3-hours)**: `(outdoorPM2.5 × outdoorHours × mask [none 1.0, cloth 0.7, N95 0.2]) + (outdoorPM2.5 × infiltration [0.9 open/leaky, 0.6 sealed] × purifier [0.4 on, 1.0 off] × indoorHours)`.
   - **Clean Air Score (0–100)**: 7-day average weighted by closed windows (`20`), mask (`25`), clean room (`25`), low-emission commute (`15`), smoke-free indoors (`15`).

---

## How It Works (Offline-First + Optional Gemini AI)

- **Offline-first**: All decision logic and simulated datasets run directly in the browser (`public/`). Static deployments (such as Vercel) work with zero API keys and zero console errors.
- **Optional Gemini AI Mode**: When `GEMINI_API_KEY` and `GEMINI_MODEL` are set on the Node.js server, `GET /api/health` returns `{ "ai": true }`, and `POST /api/assist` sends only anonymous categorical context + the user question (isolated inside `USER_QUESTION_DATA`) with an 8 s timeout, 1 retry, and automatic silent fallback to `answerLocally()`.

---

## Getting Started

```bash
git clone https://github.com/MaazKhan-07/ClearBreath.git
cd ClearBreath
npm start
```
Open `http://127.0.0.1:3000`. Optional AI env vars: `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT`, `TRUST_PROXY` (see `.env.example`).

---

## Testing & Coverage

Run the full automated suite and static quality/size checks:
```bash
npm test
npm run check
npm run test:coverage
```
**Latest Verified Results** (`41/41` tests passing across `13` suites, `0` warnings, `public/` payload `153,261` bytes / `149.67 KB`):
- Engine line coverage: `aqi.js` **97.08%**, `assistant.js` **100%**, `constants.js` **100%**, `impact.js` **100%**, `indoor.js` **100%**, `plan.js` **100%**, `swaps.js` **100%**, `state.js` **93.51%**.
- Server line coverage: `gemini.js` **96.75%**, `security.js` **91.22%**, `server.js` **90.45%**.
- Overall tested line coverage: **95.35%**.
- Manual browser checklist: see [docs/TESTING.md](docs/TESTING.md).

---

## Accessibility Statement

ClearBreath targets **WCAG 2.2 AA** (with AAA touches where practical):
- Focus moves to `#view-heading` (`tabindex="-1"`) on route changes and after **Delete my data**; `document.title` updates per view; `scroll-padding-top` and `scroll-margin-top` prevent sticky headers from obscuring focus.
- Interactive targets are `>= 44×44 px` (exceeding 24×24 px minimum); supports `prefers-reduced-motion`, `prefers-contrast: more`, Windows High Contrast (`@media (forced-colors: active)`), Light/Dark/High-Contrast themes, and 100%/125%/150% text scaling.
- Data tables include `<caption>` and `<th scope="col">`; SVGs include `<title>` and `<desc>`; categories pair color with geometric icons and text; dynamic `lang` switching (`en`/`hi`).
- Verified via `tests/a11y-static.test.js` and the manual checklist in `docs/TESTING.md`.

---

## Security Design

- **Headers & Vercel Parity**: `server/security.js` and `vercel.json` apply identical security headers (`CSP` with `object-src 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `COOP: same-origin`, `CORP: same-origin`, `X-Frame-Options: DENY`, plus `HSTS` on Vercel).
- **Hardening**: Rejects `__proto__`/`constructor`/`prototype` keys, caps JSON nesting depth (`<= 5`), caps request body (`8 KB`), enforces server timeouts (`headersTimeout`, `requestTimeout`, `keepAliveTimeout`), evicts stale rate-limit buckets (`20 req/min/IP`), reads `X-Forwarded-For` only when `TRUST_PROXY=true`, and never logs request bodies, keys, or full IPs.
- **Disclosure & Responsible Use**: See [SECURITY.md](SECURITY.md) and `public/.well-known/security.txt`. ClearBreath provides general wellness guidance only, not medical advice.

---

## Assumptions & Limitations

- All AQI, weather, hourly, and 7-day figures are **SIMULATED DEMO DATA** for late November (US EPA scale).
- Exposure and CO2e estimates are simplified educational models, not clinical predictions.

## License

MIT — see [LICENSE](LICENSE).
