# ClearBreath — Urban Air Quality Assistant

**A zero-dependency, offline-capable household and community air quality coach that helps families navigate severe winter smog with low-exposure routines, indoor air hacks, and low-emission alternatives.**

---

## Challenge & Chosen Vertical

- **Challenge**: *Urban Air Quality Assistant* — Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution, suggesting low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.
- **Chosen Vertical / Persona**: A household-and-community air quality coach for families living in smog-affected cities (defaulting on first load to the fictional **Sharma Family in Delhi NCR in late November**, with children and a 72-year-old grandparent with COPD).

---

## Problem & Who It Helps

During winter temperature inversions, urban AQI regularly spikes into Very Unhealthy and Hazardous ranges—especially overnight and during morning school commutes. Families and Resident Welfare Associations (RWAs) need:
- **Personalised risk clarity**: An elderly person with COPD or a young child faces higher risk at the same outdoor AQI than a healthy adult.
- **Actionable, budget-aware indoor protection**: Practical steps (like a low-cost DIY box-fan + MERV 13 filter or sealing draft gaps) instead of assuming everyone owns expensive HEPA purifiers.
- **Low-emission alternatives**: Sustainable commute, cooking, and neighbourhood actions that reduce both personal exposure and community emissions.

---

## Features

1. **Today (Dashboard)**: Simulated AQI gauge with category icon/shape + text, household effective AQI and Risk Tier (0–5), pollutant breakdown bars, 24-hour AQI chart highlighting the cleanest and worst 2-hour windows, 7-day outlook chart, accessible data tables, and top 3 immediate actions.
2. **My Day (Routine Timeline)**: 6 time-blocked recommendations (Early Morning, Commute, Midday, Afternoon Cleanest Window, Evening, Night) with impact tags (*Exposure down*, *Emissions down*, or *Both*) and data-backed explanations.
3. **Indoor Air Hacks**: Deterministic, ranked checklist filtered by budget and home setup (sealing drafts, DIY box-fan + MERV 13 cube, HEPA CADR sizing, clean room setup, kitchen exhaust, smoke-free indoors, damp mopping, N95 fit check, 40–60% humidity, ozone-purifier warning, and indoor-plants myth check) with locally saved completion state.
4. **Greener Choices & Community Actions**: Household commute and cooking swaps plus 8 RWA/community actions (school/office carpools, waste-burning reporting, cold-weather no-burn pledge, zero-firecracker pledge, shared clean-air room, bulk N95 purchase, green-buffer advocacy, elder check-in buddy list) with weekly kg CO2e savings.
5. **Impact Simulator & Clean Air Score**: Interactive "What-If" simulator comparing baseline vs. protective/low-emission choices (daily PM2.5 exposure index and weekly commute CO2e), pre-seeded 7-day Clean Air Score (0–100), and an expandable *"How is this calculated?"* formula breakdown.
6. **Ask ClearBreath (Bilingual Coach)**: Offline keyword-and-synonym intent matcher (17 intents) enriched with live city/AQI/tier/window context, plus optional server-side Gemini AI enhancement with automatic silent fallback.
7. **Profile, Personas & Accessibility Controls**: One-click demo personas (Sharma Family Delhi, Iyer Household Mumbai, Neighbourhood RWA Lucknow), full household/commute/cooking/home onboarding form, English & Hindi (`en` / `hi`) language toggle, Light / Dark / High-Contrast themes, 100% / 125% / 150% text sizing, and a **Delete my data** button.

---

## Approach & Decision Logic

### 1. Household Sensitivity Multiplier & Risk Tier
Each household group has a sensitivity multiplier, and the household multiplier is the **maximum** (not product) of the groups present:

| Household Group | Multiplier |
| :--- | :--- |
| General adult | `1.0x` |
| Child under 12 | `1.25x` |
| Elder 65+ | `1.25x` |
| Pregnancy | `1.3x` |
| Asthma, COPD, or heart condition | `1.5x` |

`Effective AQI = round(Outdoor AQI × Household Multiplier)`

| Effective AQI | Risk Tier | Label | Core Guidance |
| :--- | :--- | :--- | :--- |
| `0–50` | Tier 0 | Clean | Outdoor play, active commute, ventilate freely |
| `51–100` | Tier 1 | Mild | Normal outdoor activity, ventilate freely |
| `101–150` | Tier 2 | Caution | Sensitive members shorten outdoor time; shift exercise to cleanest window |
| `151–200` | Tier 3 | High | Move exercise indoors; N95 for >20 min commutes; ventilate only in cleanest window |
| `201–300` | Tier 4 | Very High | Avoid outdoor exercise; enclosed transit + N95; keep windows closed (max 10-min burst if needed) |
| `301+` | Tier 5 | Severe | Emergency-style day: stay indoors, WFH if possible, run a clean room, check on elders |

### 2. Cleanest & Worst 2-Hour Windows
`findBestAndWorstWindows()` scans the 24-hour simulated AQI curve to locate the contiguous 2-hour window with the lowest average AQI (typically `13:00–15:00` or `14:00–16:00`) and the highest average AQI (typically overnight/early morning inversion).

### 3. Indoor Hack Ranking
Each recommendation is scored deterministically as:
`score = (expectedEffect × applicability) / cost`, with alphabetical title tie-breaking. Low-budget households without a purifier automatically see the DIY box-fan + MERV 13 filter ranked above costly HEPA units.

### 4. Impact Formulas & Assumptions
- **Weekly Commute CO2e (kg)**: `emissionFactor × dailyKm × 2 (round trip) × 5 days`
  - Factors (kg CO2e/passenger-km): Car `0.17`, Auto/Cab `0.10`, Electric Car `0.08`, Two-wheeler `0.05`, Bus `0.05`, Metro/Train `0.03`, Walk/Cycle/WFH `0`. Carpool divides the car factor (`0.17`) by occupants.
- **Daily PM2.5 Exposure Index (ug/m3-hours)**:
  `(outdoorPM2.5 × outdoorHours × maskFactor) + (outdoorPM2.5 × infiltration × purifierFactor × indoorHours)`
  - Mask factors: None `1.0`, Cloth/Surgical `0.7`, Well-fitted N95 `0.2` (optimistic lab-style assumption).
  - Infiltration: Open/leaky `0.9`, Closed & sealed `0.6`.
  - Purifier: Running `0.4`, Off `1.0`.
- **Clean Air Score (0–100)**: Average of 7 daily habit logs weighted by closed windows (`20`), mask (`25`), clean room (`25`), low-emission commute (`15`), and smoke-free indoors (`15`).

---

## How It Works (Architecture & Optional AI Mode)

- **Zero-dependency full stack**: Node.js built-in `http`, `fs`, `path`, `zlib` server (`server/server.js`) serving static ES modules from `public/`.
- **Offline-first**: All decision logic (`public/js/engine/*`) and simulated datasets (`public/js/data/*`) run directly in the browser. Even if deployed as a static site without `/api`, the app operates with zero console errors.
- **Optional Gemini AI Mode**:
  - `GET /api/health` reports `{ "ai": true | false }` based on whether `GEMINI_API_KEY` and `GEMINI_MODEL` are set in the server environment.
  - `POST /api/assist` validates strict allowlisted JSON (`<= 8 KB`), constructs a server-side system prompt with prompt-injection boundaries, calls Gemini with an 8-second timeout and at most 1 retry, strips any HTML tags from the output, and returns `{ ai: false, fallback: true }` on any failure so the client seamlessly falls back to the offline coach.

---

## Screenshots

*(Placeholder — no binary image files included to keep the repository lightweight and under 1 MB.)*
- **Today Dashboard**: AQI hero card, pollutant bars, 24-hour inversion chart, 7-day outlook, and top 3 actions.
- **My Day & Indoor Air**: 6-block timeline and ranked indoor air checklist.
- **Impact & Ask**: What-If simulator and bilingual offline/AI coach.

---

## Getting Started

### Prerequisites
- Node.js **18 or newer** (tested on Node 24)
- No `npm install` needed (zero runtime dependencies)

### Run Locally
```bash
git clone <your-repo-url>
cd clearbreath
npm start
```
Open `http://127.0.0.1:3000` in your browser.

### Optional Gemini AI Mode
Copy `.env.example` to `.env` (or export variables in your shell):
```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3000
```
*(Never commit `.env` or real keys.)*

### Static Deployment
You can also serve the `public/` folder on any static host (GitHub Pages, Netlify, etc.). The local decision engine and offline coach work with zero server required.

---

## Project Structure

```text
clearbreath/
  README.md
  LICENSE
  package.json
  .gitignore
  .env.example
  server/
    server.js
    security.js
    gemini.js
  public/
    index.html
    css/styles.css
    js/
      main.js
      state.js
      i18n.js
      engine/ (aqi.js, plan.js, indoor.js, swaps.js, impact.js, assistant.js)
      data/   (cities.js, personas.js, knowledge.js)
      ui/     (dom.js, charts.js, dashboard.js, plan.js, indoor.js, swaps.js, impact.js, chat.js, settings.js)
  tests/
    aqi.test.js, plan.test.js, indoor.test.js, swaps.test.js, impact.test.js,
    assistant.test.js, security.test.js, state.test.js, a11y-static.test.js
  docs/
    TESTING.md
```

---

## Testing

Run the full automated suite (uses only `node:test` and `node:assert`):
```bash
npm test
```
For manual UI, accessibility, and browser verification, see [docs/TESTING.md](docs/TESTING.md).

---

## Accessibility Statement

ClearBreath targets **WCAG 2.2 AA**:
- Semantic landmarks (`header`, `nav`, `main`, `footer`), single `<h1>`, skip-to-content link, and dynamic `lang` switching (`en` / `hi`).
- Full keyboard operability, visible focus rings, no keyboard traps, and >= 36 px interactive target sizes.
- Light, Dark, and High-Contrast themes with >= 4.5:1 text contrast; AQI categories always pair color with geometric icons and text labels.
- SVG charts include `<title>`, `<desc>`, and expandable HTML data tables.
- Respects `prefers-reduced-motion` and supports 100% / 125% / 150% text scaling and 320 px / 200% zoom reflow.

---

## Security & Privacy

- **Security Headers**: Strict `Content-Security-Policy` (`default-src 'self'; script-src 'self'; style-src 'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, and `X-Frame-Options: DENY`.
- **Safe Static Serving**: Blocks directory traversal (`../`, encoded variants), null bytes, backslashes, and dotfiles; allows only `GET`/`HEAD` for static files and `POST` for `/api/assist`.
- **API & Prompt-Injection Defenses**: In-memory rate limiter (20 req/min/IP with `429` + `Retry-After`), 8 KB body cap, strict allowlist schema validation rejecting unknown keys, no raw input reflection in errors, no logging of request bodies/keys, and server-side HTML tag stripping on AI output.
- **Client-Side Safety & Privacy**: DOM built exclusively with `createElement` and `textContent` (no `innerHTML`, `eval`, or inline scripts/styles). Profile data stays in browser `localStorage` with schema validation and a one-click **Delete my data** button.
- **Responsible Use**: ClearBreath provides general wellness and sustainability guidance only—never medical diagnoses or dosing.

---

## Efficiency Notes

- Zero dependencies and zero build step; uncompressed front-end payload is well under 150 KB.
- Tab UI modules load lazily via dynamic `import()` on first visit.
- Pure engine functions (`getRiskTier`, `findBestAndWorstWindows`) are memoized; numeric profile inputs are debounced (150 ms); list rendering uses `DocumentFragment`.
- Server streams static files and applies `gzip` compression for text assets when accepted by the client.

---

## Assumptions & Limitations

- All air quality, weather, hourly, and 7-day data are **SIMULATED DEMO DATA** for late November (not live sensor readings).
- Uses the **US EPA AQI scale** (0–500+).
- Exposure and CO2e calculations are simplified educational estimates, not clinical or exact emissions audits.
- Not medical advice; users with severe symptoms are directed to seek emergency medical care.

---

## Future Work

- Connect to a documented open air quality API (e.g., OpenAQ) with explicit user consent and caching.
- Optional school and RWA multi-room sensor dashboards and push alerts for inversion spikes.

---

## License

MIT — see [LICENSE](LICENSE).

---

## Repository Rules Compliance Checklist

- [x] Public-safe: zero secrets, API keys, or real personal data/addresses
- [x] Single git branch only (`main`)
- [x] Total repository size well under 10 MB (under 1 MB), no `node_modules`, no binaries
- [x] Zero runtime dependencies; Node 18+ built-ins and plain HTML/CSS/ES modules only

