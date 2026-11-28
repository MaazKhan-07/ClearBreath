/**
 * @module security
 * @description Server security headers, path traversal defense, rate limiter,
 * prototype-pollution-safe JSON validation, and output sanitisation.
 * Imports shared allowlists from public/js/engine/constants.js (single source of truth).
 */

import path from 'node:path';
import {
  ALLOWED_CITIES,
  ALLOWED_MODES,
  ALLOWED_LANGUAGES,
  ALLOWED_COMMUTE_MODES,
  ALLOWED_COOKING_FUELS,
  MAX_AQI_VALUE
} from '../public/js/engine/constants.js';

export {
  ALLOWED_CITIES,
  ALLOWED_MODES,
  ALLOWED_LANGUAGES,
  ALLOWED_COMMUTE_MODES,
  ALLOWED_COOKING_FUELS
};

export const MAX_BODY_BYTES    = 8192;
export const MAX_QUESTION_CHARS = 400;
export const MAX_OUTPUT_CHARS   = 1500;
export const MAX_JSON_DEPTH     = 5;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml; charset=utf-8',
  '.png':  'image/png',
  '.txt':  'text/plain; charset=utf-8',
  '.ico':  'image/x-icon'
});

export const COMPRESSIBLE_EXTENSIONS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.txt']);

/**
 * Return standard security headers applied to every HTTP response.
 * Kept in parity with vercel.json.
 * @returns {Record<string, string>}
 */
export function getSecurityHeaders() {
  return {
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
    'X-Content-Type-Options':      'nosniff',
    'Referrer-Policy':             'no-referrer',
    'Permissions-Policy':          'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Opener-Policy':  'same-origin',
    'Cross-Origin-Resource-Policy':'same-origin',
    'X-Frame-Options':             'DENY'
  };
}

/**
 * Apply security headers to a Node ServerResponse.
 * @param {import('node:http').ServerResponse} res
 */
export function applySecurityHeaders(res) {
  for (const [key, value] of Object.entries(getSecurityHeaders())) {
    res.setHeader(key, value);
  }
}

/**
 * Safely resolve a request URL path inside publicRoot.
 * Blocks directory traversal, encoded traversal, null bytes, backslashes, and dotfiles.
 * Allows /.well-known/security.txt specifically while blocking all other dotfiles.
 * @param {string} publicRoot
 * @param {string} urlPath
 * @returns {string | null}
 */
export function resolveSafePublicPath(publicRoot, urlPath) {
  if (typeof urlPath !== 'string' || urlPath.length === 0) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return null;

  const normalized = decoded === '/' ? '/index.html' : decoded;
  const segments = normalized.split('/').filter(Boolean);

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg === '.' || seg === '..') return null;
    if (seg.startsWith('.') && !(i === 0 && seg === '.well-known' && segments[1] === 'security.txt')) {
      return null;
    }
  }

  const rootResolved   = path.resolve(publicRoot);
  const targetResolved = path.resolve(rootResolved, ...segments);
  if (targetResolved !== rootResolved && !targetResolved.startsWith(rootResolved + path.sep)) {
    return null;
  }
  return targetResolved;
}

/**
 * Extract client IP safely. Reads X-Forwarded-For only when TRUST_PROXY=true.
 * @param {import('node:http').IncomingMessage} req
 * @returns {string}
 */
export function getClientIp(req) {
  if (process.env.TRUST_PROXY === 'true') {
    const xff = req.headers?.['x-forwarded-for'];
    if (typeof xff === 'string' && xff.length > 0) {
      return xff.split(',')[0].trim().slice(0, 64);
    }
  }
  return req.socket?.remoteAddress || 'unknown';
}

/**
 * Create an in-memory fixed-window rate limiter with automatic eviction.
 * @param {{ windowMs?: number, maxRequests?: number, now?: () => number }} [options]
 */
export function createRateLimiter(options = {}) {
  const windowMs    = options.windowMs ?? 60_000;
  const maxRequests = options.maxRequests ?? 20;
  const now         = options.now ?? (() => Date.now());
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const buckets     = new Map();

  return {
    /**
     * Check if a client key is within the rate limit.
     * @param {string} key
     * @returns {{ allowed: boolean, remaining: number, retryAfterSec: number }}
     */
    check(key) {
      const current = now();
      const id = typeof key === 'string' && key.length > 0 ? key : 'unknown';

      if (buckets.size > 1000) {
        for (const [k, entry] of buckets.entries()) {
          if (entry.resetAt <= current) buckets.delete(k);
        }
      }

      let entry = buckets.get(id);
      if (!entry || entry.resetAt <= current) {
        entry = { count: 0, resetAt: current + windowMs };
        buckets.set(id, entry);
      }
      entry.count += 1;
      if (entry.count > maxRequests) {
        return { allowed: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - current) / 1000)) };
      }
      return { allowed: true, remaining: Math.max(0, maxRequests - entry.count), retryAfterSec: 0 };
    }
  };
}

/**
 * Check JSON nesting depth and reject prototype-pollution keys.
 * @param {unknown} val
 * @param {number} [depth]
 * @returns {boolean}
 */
export function isSafeJsonStructure(val, depth = 0) {
  if (depth > MAX_JSON_DEPTH) return false;
  if (val === null || typeof val !== 'object') return true;
  if (Array.isArray(val)) return val.every((item) => isSafeJsonStructure(item, depth + 1));
  for (const key of Object.keys(val)) {
    if (FORBIDDEN_KEYS.has(key)) return false;
    if (!isSafeJsonStructure(val[key], depth + 1)) return false;
  }
  return true;
}

const TOP_LEVEL_KEYS = new Set(['question', 'context']);
const CONTEXT_KEYS   = new Set([
  'city', 'aqi', 'tier', 'mode', 'language',
  'asthmaOrCopd', 'heartCondition', 'pregnancy', 'commuteMode', 'cookingFuel'
]);

/**
 * Validate POST /api/assist payload strictly with allowlists and no unknown keys.
 * Never reflects raw input in error messages.
 * @param {unknown} payload
 * @returns {{ valid: true, data: object } | { valid: false, error: string }}
 */
export function validateAssistPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !isSafeJsonStructure(payload)) {
    return { valid: false, error: 'Invalid request body.' };
  }
  for (const key of Object.keys(payload)) {
    if (!TOP_LEVEL_KEYS.has(key)) return { valid: false, error: 'Unsupported request field.' };
  }

  if (typeof payload.question !== 'string') return { valid: false, error: 'Question must be a string.' };
  const question = payload.question.trim();
  if (question.length === 0 || question.length > MAX_QUESTION_CHARS) {
    return { valid: false, error: 'Question length is out of bounds.' };
  }

  const ctx = payload.context;
  if (!ctx || typeof ctx !== 'object' || Array.isArray(ctx)) {
    return { valid: false, error: 'Context must be an object.' };
  }
  for (const key of Object.keys(ctx)) {
    if (!CONTEXT_KEYS.has(key)) return { valid: false, error: 'Unsupported context field.' };
  }

  if (typeof ctx.city !== 'string' || !ALLOWED_CITIES.has(ctx.city)) return { valid: false, error: 'Invalid city selection.' };
  if (typeof ctx.aqi !== 'number' || !Number.isFinite(ctx.aqi) || ctx.aqi < 0 || ctx.aqi > MAX_AQI_VALUE) {
    return { valid: false, error: 'Invalid AQI value.' };
  }
  if (typeof ctx.tier !== 'number' || !Number.isInteger(ctx.tier) || ctx.tier < 0 || ctx.tier > 5) {
    return { valid: false, error: 'Invalid risk tier.' };
  }
  if (typeof ctx.mode !== 'string' || !ALLOWED_MODES.has(ctx.mode)) return { valid: false, error: 'Invalid mode.' };
  if (typeof ctx.language !== 'string' || !ALLOWED_LANGUAGES.has(ctx.language)) return { valid: false, error: 'Invalid language.' };

  for (const flag of ['asthmaOrCopd', 'heartCondition', 'pregnancy']) {
    if (typeof ctx[flag] !== 'boolean') return { valid: false, error: 'Health flags must be booleans.' };
  }
  if (typeof ctx.commuteMode !== 'string' || !ALLOWED_COMMUTE_MODES.has(ctx.commuteMode)) {
    return { valid: false, error: 'Invalid commute mode.' };
  }
  if (typeof ctx.cookingFuel !== 'string' || !ALLOWED_COOKING_FUELS.has(ctx.cookingFuel)) {
    return { valid: false, error: 'Invalid cooking fuel.' };
  }

  return {
    valid: true,
    data: {
      question,
      context: {
        city: ctx.city, aqi: Math.round(ctx.aqi), tier: ctx.tier, mode: ctx.mode, language: ctx.language,
        asthmaOrCopd: ctx.asthmaOrCopd, heartCondition: ctx.heartCondition, pregnancy: ctx.pregnancy,
        commuteMode: ctx.commuteMode, cookingFuel: ctx.cookingFuel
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
  if (typeof text !== 'string') return '';
  const stripped = text.replace(/<[^>]*>/g, '').replace(/\r\n/g, '\n').trim();
  return stripped.length <= maxLen ? stripped : `${stripped.slice(0, maxLen).trimEnd()}...`;
}
