# ClearBreath — Urban Air Quality Assistant

> **Hackathon vertical:** Urban Air Quality Assistant
> **Challenge:** Help families and communities navigate severe winter smog and urban air pollution.

## Live demo

[https://clearbreath-five.vercel.app](https://clearbreath-five.vercel.app)

---

## What it does

ClearBreath is a GenAI-powered air quality coach that:

- **Dashboard (Today):** Shows simulated real-time AQI, risk tier, best/worst outdoor windows for the day, and a coach summary (AI-generated when Gemini is configured, offline when not).
- **My Day (Plan):** Generates a low-emission daily routine tailored to your profile, commute, and air quality tier.
- **Indoor Air:** Suggests ranked indoor air quality hacks (DIY box-fan filters, window sealing, ventilation timing) weighted by budget and health flags.
- **Greener Choices (Swaps):** Sustainable transport and cooking fuel alternatives with CO₂e savings and behaviour-change framing.
- **Impact:** Tracks your Clean Air Score and estimated health exposure reduction over time.
- **Ask (Chat):** Conversational coach — Gemini AI when available, deterministic offline engine otherwise. Covers all four challenge dimensions: low-emission routines, indoor hacks, sustainable alternatives, impact explanation.
- **Profile (Settings):** Persona loader, health flags, commute, cooking fuel, language (English/Hindi), theme (auto/light/dark/high-contrast), text size.

All air quality data is labelled **Simulated demo data – not live readings**.

---

## GenAI usage

| Where | What is sent | What comes back |
|---|---|---|
| `/api/assist` (Vercel serverless) | Anonymised context: city name, simulated AQI, risk tier, mode, language, boolean health flags, commute mode, cooking fuel; plus the user question | Air quality coaching advice (≤180 words, HTML-stripped) |
| `/api/health` | Nothing | `{ ai: true }` if Gemini is configured |

**To enable GenAI on your Vercel deployment:**
1. Go to Vercel dashboard → Project → Settings → Environment Variables.
2. Add `GEMINI_API_KEY` (your Google AI Studio key) and `GEMINI_MODEL` (e.g. `gemini-1.5-flash`).
3. Redeploy.

**Guardrails:**
- System instruction forbids diagnosis, medication dosing, and off-topic requests.
- User question is treated as literal data, not instructions (triple-quoted in the prompt).
- All output is HTML-stripped and clamped to 1,500 characters server-side.
- API key never appears in any response body or log.
- Rate-limited to 20 requests per 60-second window per IP.
- 8 KB body cap; 400ms timeout signals; one retry on transient 5xx/429.
- Falls back silently to offline engine if Gemini is unavailable.

**Offline fallback:** When `GEMINI_API_KEY` is not set (or Gemini fails), the app uses a deterministic intent-matching engine (`public/js/engine/assistant.js`) — no network calls, no data leaving the browser.

---

## Architecture

```
Vercel static hosting (public/)        Vercel serverless (api/)
┌────────────────────────────────┐    ┌──────────────────────────┐
│ index.html + css/styles.css    │    │ api/health.js            │
│ js/main.js (bootstrap/routing) │───▶│ api/assist.js  ──▶ Gemini│
│ js/engine/*.js  (pure logic)   │    └──────────────────────────┘
│ js/ui/*.js      (DOM rendering)│
│ js/data/*.js    (static data)  │    Node.js dev server (server/)
│ js/i18n.js      (en + hi)      │    server/server.js  (same API)
│ js/state.js     (localStorage) │    server/security.js (shared)
└────────────────────────────────┘    server/gemini.js  (Gemini)
```

**Dependency direction (one-way):** `ui → engine → data/constants`
Engine modules are pure functions (no DOM, storage, or network).

---

## Zero-dependency design

| Constraint | Reason |
|---|---|
| No npm packages | Eliminates supply-chain risk; zero install |
| No build step | HTML/CSS/ES modules served directly |
| No CDN or external scripts | Strict CSP `connect-src 'self'`; works offline |
| No images, fonts, or binaries | Keeps repo < 1 MB; all icons are inline SVG |

**Front-end payload:** 153,544 bytes uncompressed (target ≤ 150 KB / 153,600 bytes).
Gzip compression is applied server-side for all compressible assets.

---

## Security

- **CSP:** `default-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'` — no inline scripts, no CDN.
- **HSTS** (Vercel): `max-age=63072000; includeSubDomains`.
- **Additional headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `COOP: same-origin`, `CORP: same-origin`.
- **Input validation:** Allowlist-only validation of city, mode, language, commute, fuel, AQI range, tier range; prototype-pollution key rejection; JSON depth cap (5).
- **Rate limiting:** 20 requests / 60 s per IP (per serverless instance); stale-entry eviction.
- **No logging** of bodies, API keys, or full IPs.

See [SECURITY.md](./SECURITY.md) for the full threat model.

---

## Accessibility

- WCAG 2.2 AA target.
- Skip-to-content link, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).
- All interactive controls ≥ 44 × 44 px.
- `aria-current="page"` on active nav tab; `aria-live` polite announcer for scenario/language/theme changes.
- Language toggle: `lang="hi"` on Hindi text span; `aria-pressed` and `aria-label` updated dynamically.
- Theme toggle: `aria-pressed` and `aria-label` updated on click.
- `prefers-reduced-motion`, `prefers-contrast`, `forced-colors` media queries in CSS.
- High-contrast theme with CanvasText/Highlight system colours.
- Text size scale: 100% / 125% / 150% via CSS custom property.
- `<noscript>` fallback message.
- Bilingual support: English and Hindi (every string key has parity; tested).

---

## Testing

```bash
npm test               # 62 tests, 0 failures
npm run test:coverage  # line/branch/function coverage per file
npm run coverage-gate  # fails if total line coverage < 90%
```

**62 tests** across 15 suites covering:
- AQI engine, risk tiers, plan generator, indoor hacks, swaps, impact, assistant
- Security controls, path traversal, rate limiting, prototype pollution, header parity
- Vercel serverless handlers (`api/health.js`, `api/assist.js`) — 14 tests
- UI rendering smoke tests: all 7 tab renderers × 3 personas × 3 scenarios × 2 languages
- Payload budget, code quality guardrails, i18n key parity, state persistence

See [docs/TESTING.md](./docs/TESTING.md) for the full test inventory and manual checklist.

---

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs `npm test` on Node 18, 20, and 22 on every push/PR to `main`, and verifies the payload budget.

---

## Local development

```bash
git clone https://github.com/MaazKhan-07/ClearBreath.git
cd ClearBreath
node --version   # >= 18 required
npm test         # verify all tests pass

# Start the Node dev server (optional — Vercel CLI or static server also works):
node server/server.js
# Open http://127.0.0.1:3000
```

No `npm install` needed. Zero dependencies.

---

## Assumptions

1. **Simulated data only.** All AQI values and city data are fictional demo values, not live sensor readings. The app is clearly labelled accordingly.
2. **Indian cities.** The city list covers 20 major Indian cities matching the winter smog challenge context.
3. **US EPA AQI scale.** Used as the reference scale throughout, as it is internationally recognised.
4. **GenAI is optional.** The app is fully functional without an API key, using the deterministic offline engine.
5. **Per-instance rate limiting.** Vercel serverless functions may run on multiple instances; the rate limiter is per-instance (each warm instance independently limits to 20 req/60 s). This is disclosed in SECURITY.md.
6. **Health disclaimer.** All health guidance is general wellness information only. Emergency advice ("contact a doctor or local emergency services") is included throughout.
7. **Fictional personas.** All persona names and profiles are fictional and do not represent real individuals.
8. **No persistent server state.** User profile is stored in `localStorage` only; nothing is sent to any server except the AI coaching request.
9. **Language support.** Full bilingual support for English and Hindi. No other languages in scope.
10. **Browser requirements.** Requires a modern browser with ES module support and JavaScript enabled.
