# Security Policy

## Reporting a Vulnerability

If you discover a security issue in ClearBreath, please report it by opening a GitHub issue at:
<https://github.com/MaazKhan-07/ClearBreath/issues>

Label the issue **"security"**. For sensitive disclosures, use the GitHub private security advisory feature.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| Latest (main) | ✅ |
| Older commits | ❌ |

## Security Design

### Headers
Every HTTP response (Node.js server and Vercel deployment) sets:
- `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self'` — no inline scripts or styles, no external resources.
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy`: camera, microphone, geolocation all denied.
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security` (Vercel deployment only)

### Static File Server
- Blocks directory traversal (`../`, URL-encoded variants), null bytes, backslashes, and dotfiles.
- Serves only from `public/`; no directory listings.
- Only `GET` and `HEAD` for files; `POST` only for `/api/assist`.

### API Endpoint
- 8 KB body cap; `Content-Type: application/json` required.
- Strict allowlist validation — unknown keys are rejected with 400.
- In-memory rate limiter: 20 requests/minute/IP with `429` + `Retry-After`.
- Prototype-pollution keys (`__proto__`, `constructor`, `prototype`) rejected.
- No raw input reflected in error messages.
- No request bodies, keys, or full IPs logged.

### Gemini AI Mode (Optional)
- API key read only from `process.env`; never sent to the browser or logged.
- Fixed system instruction with prompt-injection boundaries.
- 8-second timeout, one retry on transient failures.
- Server strips HTML tags and caps output length before returning to client.
- Client renders with `textContent` only — never `innerHTML`.

### Client Storage
- Profile stored in `localStorage` with schema version and allowlist validation.
- Corrupted or version-mismatched data is silently reset to defaults.
- One-click **Delete my data** button clears all stored data.

### No External Requests
- No third-party scripts, fonts, analytics, or tracking of any kind.
- All assets are self-hosted in `public/`.

## Responsible Use
ClearBreath provides general wellness and sustainability guidance only. It is **not medical advice**. The assistant explicitly refuses to diagnose conditions or give medication dosing. Users with severe symptoms are directed to seek emergency medical care.

