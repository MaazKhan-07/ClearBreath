# ClearBreath Manual Testing Checklist

Run `npm test` first for automated unit, security, state, and static accessibility checks. Then verify these 15 manual items in a browser:

1. **First Load & Default Persona**: Open `http://127.0.0.1:3000`. Verify the Sharma Family (Delhi, AQI 312, Tier 5) loads with populated charts and top 3 actions.
2. **Demo & Health Disclaimers**: Confirm the "Simulated demo data - not live readings" banner and the non-medical health disclaimer are visible.
3. **Scenario Switcher**: Switch between `Severe Smog`, `Moderate Day`, and `Clean Day` in the header and confirm Today, My Day, Indoor Air, and Impact update consistently.
4. **Keyboard-Only Navigation**: Using only `Tab`, `Shift+Tab`, `Enter`, and `Space`, use the skip link, move across all 7 tabs, toggle indoor hacks, and submit a chat question.
5. **Focus Visibility**: Confirm every interactive element shows a clear, high-contrast focus ring with no keyboard traps.
6. **Theme Toggles**: Cycle through System default, Light, Dark, and High Contrast themes; confirm readable contrast and non-color indicators (shapes + labels).
7. **200% Zoom & 320 px Reflow**: Zoom to 200% and test a 320 px wide viewport; confirm no horizontal scrolling or clipped controls.
8. **Text Size Control**: Switch between 100%, 125%, and 150% in Profile and confirm layout remains clean.
9. **Language Switch (English / Hindi)**: Toggle to हिन्दी in the header; verify `<html lang="hi">`, all tabs, charts, routine blocks, and assistant replies switch to Hindi.
10. **Persona Quick-Load**: Load Iyer Household (Mumbai) and Neighbourhood RWA (Lucknow) in Profile; confirm Community mode prioritizes RWA actions in Greener Choices.
11. **Impact Simulator**: Toggle N95 mask, purifier, closed windows, and commute swap; confirm before/after bars and summary sentence update live.
12. **Offline Local Assistant**: With no `GEMINI_API_KEY` set, verify the badge reads `Offline coach in use` and test a symptom query to confirm the emergency warning appears.
13. **Optional Gemini AI Mode**: Start the server with `GEMINI_API_KEY` and `GEMINI_MODEL` set; confirm `/api/health` returns `{ "ai": true }` and AI answers show `AI-generated, verify important decisions`.
14. **Static Hosting Fallback**: Serve `public/` with any static server (without `/api`); confirm the app works with zero console errors.
15. **Delete My Data & Screen Reader Spot Check**: Click `Delete my data` in Profile to reset localStorage; spot-check headings, `aria-live` announcements, and chart data tables with a screen reader.

