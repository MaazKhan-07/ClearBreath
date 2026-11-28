# Contributing to ClearBreath

Thank you for your interest in contributing!

## Setup

No build step or package installation required:

```bash
git clone https://github.com/MaazKhan-07/ClearBreath.git
cd ClearBreath
node --version   # requires >= 18
npm test         # run all tests
```

## Principles

- **Zero dependencies.** No npm packages, no bundler, no CDN.
- **No build step.** Plain HTML, CSS and ES modules.
- **Payload budget.** `public/` must stay ≤ 150 KB uncompressed. Check with `npm test`.
- **One branch.** All work goes to `main`.
- **Conventional commits.** Use `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `ci:`, `chore:`.

## Code style

- ES modules (`import`/`export`), no CommonJS.
- No `var`, no `==`/`!=`, no `eval`, no `innerHTML`, no inline event handlers.
- Files ≤ 300 lines. Functions ≤ 40 lines.
- JSDoc on every exported function.
- One-way dependency: `ui → engine → data/constants`. Engine modules are pure (no DOM/storage/network).

## Testing

```bash
npm test               # run all tests
npm run test:coverage  # with coverage report
```

Add tests in `tests/` for any new logic. UI smoke tests live in `tests/ui-render.test.js`.

## Security

See [SECURITY.md](./SECURITY.md). Do not add any inline scripts, secrets, or external resources.
Env vars (`GEMINI_API_KEY`, `GEMINI_MODEL`) go in Vercel dashboard only — never in committed files.

## Accessibility

- WCAG 2.2 AA minimum.
- All interactive elements need visible focus, keyboard support, and appropriate ARIA labels.
- Run `npm test` — the a11y-static suite checks key accessibility invariants.

## Assumptions

See the README for a full list of design assumptions.

