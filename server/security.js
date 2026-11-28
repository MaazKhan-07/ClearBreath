import path from 'node:path';

export const ALLOWED_CITIES = new Set([
  'delhi',
  'ghaziabad',
  'lucknow',
  'kolkata',
  'mumbai',
  'pune',
  'bengaluru'
]);

export const ALLOWED_MODES = new Set(['family', 'community']);
export const ALLOWED_LANGUAGES = new Set(['en', 'hi']);
export const ALLOWED_COMMUTE_MODES = new Set([
  'walk',
  'cycle',
  'two-wheeler',
  'car',
  'auto-cab',
  'bus',
  'metro-train',
  'wfh'
]);
export const ALLOWED_COOKING_FUELS = new Set([
  'lpg',
  'induction',
  'biomass',
  'png'
]);

export const MAX_BODY_BYTES = 8192;
export const MAX_QUESTION_CHARS = 400;
export const MAX_OUTPUT_CHARS = 1500;

export const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

export const COMPRESSIBLE_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.svg',
  '.txt'
]);

/**
 * Return standard security headers applied to every HTTP response.
 * @returns {Record<string, string>}
 */
export function getSecurityHeaders() {
  return {
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'X-Frame-Options': 'DENY'
  };
}

/**
 * Apply security headers to a Node ServerResponse.
 * @param {import('node:http').ServerResponse} res
 */
export function applySecurityHeaders(res) {
  const headers = getSecurityHeaders();
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
}

/**
 * Safely resolve a request URL path inside publicRoot.
 * Blocks directory traversal, encoded traversal, null bytes, backslashes, and dotfiles.
 * @param {string} publicRoot
 * @param {string} urlPath
 * @returns {string | null} Resolved absolute path or null if unsafe.
 */
export function resolveSafePublicPath(publicRoot, urlPath) {
  if (typeof urlPath !== 'string' || urlPath.length === 0) {
    return null;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }

  if (decoded.includes('\0') || decoded.includes('\\')) {
    return null;
  }

  const normalizedUrl = decoded === '/' ? '/index.html' : decoded;
  const segments = normalizedUrl.split('/').filter(Boolean);

  for (const seg of segments) {
    if (seg === '.' || seg === '..' || seg.startsWith('.')) {
      return null;
    }
  }

  const rootResolved = path.resolve(publicRoot);
  const targetResolved = path.resolve(rootResolved, ...segments);

  if (
    targetResolved !== rootResolved &&
    !targetResolved.startsWith(rootResolved + path.sep)
  ) {
    return null;
  }

  return targetResolved;
}

/**
 * Create an in-memory fixed-window rate limiter.
 * @param {{ windowMs?: number, maxRequests?: number, now?: () => number }} [options]
 */
export function createRateLimiter(options = {}) {
  const windowMs = options.windowMs ?? 60_000;
  const maxRequests = options.maxRequests ?? 20;
  const now = options.now ?? (() => Date.now());
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const buckets = new Map();

  return {
    /**
     * Check if a client key (e.g., IP) is allowed.
     * @param {string} key
     * @returns {{ allowed: boolean, remaining: number, retryAfterSec: number }}
     */
    check(key) {
      const current = now();
      const id = typeof key === 'string' && key.length > 0 ? key : 'unknown';

      if (buckets.size > 5000) {
        for (const [k, entry] of buckets.entries()) {
          if (entry.resetAt <= current) {
            buckets.delete(k);
          }
        }
      }

      let entry = buckets.get(id);
      if (!entry || entry.resetAt <= current) {
        entry = { count: 0, resetAt: current + windowMs };
        buckets.set(id, entry);
      }

      entry.count += 1;
      if (entry.count > maxRequests) {
        const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - current) / 1000));
        return { allowed: false, remaining: 0, retryAfterSec };
      }

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - entry.count),
        retryAfterSec: 0
      };
    }
  };
}

const TOP_LEVEL_KEYS = new Set(['question', 'context']);
const CONTEXT_KEYS = new Set([
  'city',
  'aqi',
  'tier',
  'mode',
  'language',
  'asthmaOrCopd',
  'heartCondition',
  'pregnancy',
  'commuteMode',
  'cookingFuel'
]);

/**
 * Validate POST /api/assist payload strictly with allowlists and no unknown keys.
 * Never reflects raw input in error messages.
 * @param {unknown} payload
 * @returns {{ valid: true, data: object } | { valid: false, error: string }}
 */
export function validateAssistPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, error: 'Invalid request body.' };
  }

  for (const key of Object.keys(payload)) {
    if (!TOP_LEVEL_KEYS.has(key)) {
      return { valid: false, error: 'Unsupported request field.' };
    }
  }

  const rawQuestion = payload.question;
  if (typeof rawQuestion !== 'string') {
    return { valid: false, error: 'Question must be a string.' };
  }
  const question = rawQuestion.trim();
  if (question.length === 0 || question.length > MAX_QUESTION_CHARS) {
    return { valid: false, error: 'Question length is out of bounds.' };
  }

  const ctx = payload.context;
  if (!ctx || typeof ctx !== 'object' || Array.isArray(ctx)) {
    return { valid: false, error: 'Context must be an object.' };
  }

  for (const key of Object.keys(ctx)) {
    if (!CONTEXT_KEYS.has(key)) {
      return { valid: false, error: 'Unsupported context field.' };
    }
  }

  if (typeof ctx.city !== 'string' || !ALLOWED_CITIES.has(ctx.city)) {
    return { valid: false, error: 'Invalid city selection.' };
  }

  if (
    typeof ctx.aqi !== 'number' ||
    !Number.isFinite(ctx.aqi) ||
    ctx.aqi < 0 ||
    ctx.aqi > 1000
  ) {
    return { valid: false, error: 'Invalid AQI value.' };
  }

  if (
    typeof ctx.tier !== 'number' ||
    !Number.isInteger(ctx.tier) ||
    ctx.tier < 0 ||
    ctx.tier > 5
  ) {
    return { valid: false, error: 'Invalid risk tier.' };
  }

  if (typeof ctx.mode !== 'string' || !ALLOWED_MODES.has(ctx.mode)) {
    return { valid: false, error: 'Invalid mode.' };
  }

  if (typeof ctx.language !== 'string' || !ALLOWED_LANGUAGES.has(ctx.language)) {
    return { valid: false, error: 'Invalid language.' };
  }

  for (const flag of ['asthmaOrCopd', 'heartCondition', 'pregnancy']) {
    if (typeof ctx[flag] !== 'boolean') {
      return { valid: false, error: 'Health flags must be booleans.' };
    }
  }

  if (
    typeof ctx.commuteMode !== 'string' ||
    !ALLOWED_COMMUTE_MODES.has(ctx.commuteMode)
  ) {
    return { valid: false, error: 'Invalid commute mode.' };
  }

  if (
    typeof ctx.cookingFuel !== 'string' ||
    !ALLOWED_COOKING_FUELS.has(ctx.cookingFuel)
  ) {
    return { valid: false, error: 'Invalid cooking fuel.' };
  }

  return {
    valid: true,
    data: {
      question,
      context: {
        city: ctx.city,
        aqi: Math.round(ctx.aqi),
        tier: ctx.tier,
        mode: ctx.mode,
        language: ctx.language,
        asthmaOrCopd: ctx.asthmaOrCopd,
        heartCondition: ctx.heartCondition,
        pregnancy: ctx.pregnancy,
        commuteMode: ctx.commuteMode,
        cookingFuel: ctx.cookingFuel
      }
    }
  };
}

/**
 * Strip HTML tags and clamp model output length.
 * @param {unknown} text
 * @param {number} [maxLen]
 * @returns {string}
 */
export function sanitiseOutput(text, maxLen = MAX_OUTPUT_CHARS) {
  if (typeof text !== 'string') {
    return '';
  }
  const stripped = text
    .replace(/<[^>]*>/g, '')
    .replace(/\r\n/g, '\n')
    .trim();

  if (stripped.length <= maxLen) {
    return stripped;
  }
  return stripped.slice(0, maxLen).trimEnd() + '...';
}

