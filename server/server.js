/**
 * @module server
 * @description Zero-dependency Node.js HTTP server for ClearBreath.
 * Serves static files from public/ (streamed + gzipped) and /api/health + /api/assist.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  applySecurityHeaders,
  COMPRESSIBLE_EXTENSIONS,
  createRateLimiter,
  getClientIp,
  MAX_BODY_BYTES,
  MIME_TYPES,
  resolveSafePublicPath,
  validateAssistPayload
} from './security.js';
import { askGemini, isAiConfigured } from './gemini.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

/**
 * Send a JSON response with no-store caching.
 * @param {http.ServerResponse} res
 * @param {number} status
 * @param {object} payload
 */
function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

/**
 * Read request body up to MAX_BODY_BYTES without logging it.
 * @param {http.IncomingMessage} req
 * @returns {Promise<{ ok: true, raw: string } | { ok: false, status: number, error: string }>}
 */
function readLimitedJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        req.resume();
        resolve({ ok: false, status: 413, error: 'Request body too large.' });
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve({ ok: true, raw: Buffer.concat(chunks).toString('utf8') });
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, status: 400, error: 'Invalid request stream.' });
    });
  });
}

/**
 * Stream a static file from publicRoot with optional gzip compression.
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 * @param {string} publicRoot
 */
async function handleStaticFile(req, res, publicRoot) {
  const target = resolveSafePublicPath(publicRoot, req.url || '/');
  if (!target) { sendJson(res, 404, { error: 'Not found.' }); return; }

  let stat;
  try { stat = await fs.promises.stat(target); }
  catch { sendJson(res, 404, { error: 'Not found.' }); return; }

  if (!stat.isFile()) { sendJson(res, 404, { error: 'Not found.' }); return; }

  const ext  = path.extname(target).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.statusCode = 200;
  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', ext === '.html' ? 'no-cache' : 'public, max-age=3600');

  const shouldGzip = COMPRESSIBLE_EXTENSIONS.has(ext) && /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));

  if (req.method === 'HEAD') {
    if (shouldGzip) { res.setHeader('Content-Encoding', 'gzip'); res.setHeader('Vary', 'Accept-Encoding'); }
    else { res.setHeader('Content-Length', String(stat.size)); }
    res.end();
    return;
  }

  const stream = fs.createReadStream(target);
  stream.on('error', () => {
    if (!res.headersSent) sendJson(res, 500, { error: 'File read error.' });
    else res.destroy();
  });

  if (shouldGzip) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    stream.pipe(zlib.createGzip()).pipe(res);
  } else {
    res.setHeader('Content-Length', String(stat.size));
    stream.pipe(res);
  }
}

/**
 * Handle POST /api/assist with rate limiting, JSON size cap, and allowlist validation.
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 * @param {ReturnType<typeof createRateLimiter>} rateLimiter
 * @param {(v: object) => Promise<object>} assistFn
 */
async function handleAssist(req, res, rateLimiter, assistFn) {
  const limit = rateLimiter.check(getClientIp(req));
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    sendJson(res, 429, { error: 'Too many requests.' });
    return;
  }

  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    sendJson(res, 415, { error: 'Content-Type must be application/json.' });
    return;
  }

  const bodyResult = await readLimitedJsonBody(req);
  if (!bodyResult.ok) { sendJson(res, bodyResult.status, { error: bodyResult.error }); return; }

  let parsed;
  try { parsed = JSON.parse(bodyResult.raw); }
  catch { sendJson(res, 400, { error: 'Malformed JSON.' }); return; }

  const validation = validateAssistPayload(parsed);
  if (!validation.valid) { sendJson(res, 400, { error: validation.error }); return; }

  const result = await assistFn(validation.data);
  sendJson(res, 200, result.ok ? { ai: true, answer: result.answer } : { ai: false, fallback: true });
}

/**
 * Create the ClearBreath HTTP server with hardened timeouts and minimal logging.
 * @param {{ publicDir?: string, rateLimiter?: ReturnType<typeof createRateLimiter>, assistFn?: (v: object) => Promise<object>, log?: (line: string) => void }} [options]
 * @returns {http.Server}
 */
export function createClearBreathServer(options = {}) {
  const publicDir   = options.publicDir   ?? DEFAULT_PUBLIC_DIR;
  const rateLimiter = options.rateLimiter ?? createRateLimiter({ windowMs: 60_000, maxRequests: 20 });
  const assistFn    = options.assistFn    ?? askGemini;
  const log         = options.log         ?? null;

  const server = http.createServer({ maxHeaderSize: 8192 }, async (req, res) => {
    const started = Date.now();
    applySecurityHeaders(res);

    if (log) {
      res.on('finish', () => {
        const cleanPath = (req.url || '/').split('?')[0];
        log(`${req.method} ${cleanPath} ${res.statusCode} ${Date.now() - started}ms`);
      });
    }

    const method   = req.method || 'GET';
    const pathname = (req.url || '/').split('?')[0];

    if (pathname === '/api/health') {
      if (method !== 'GET' && method !== 'HEAD') { sendJson(res, 405, { error: 'Method not allowed.' }); return; }
      if (method === 'HEAD') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end();
        return;
      }
      sendJson(res, 200, { ai: isAiConfigured() });
      return;
    }

    if (pathname === '/api/assist') {
      if (method !== 'POST') { sendJson(res, 405, { error: 'Method not allowed.' }); return; }
      await handleAssist(req, res, rateLimiter, assistFn);
      return;
    }

    if (method !== 'GET' && method !== 'HEAD') { sendJson(res, 405, { error: 'Method not allowed.' }); return; }
    await handleStaticFile(req, res, publicDir);
  });

  server.headersTimeout   = 10_000;
  server.requestTimeout   = 15_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rawPort = Number(process.env.PORT || 3000);
  const port = Number.isInteger(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 3000;
  const server = createClearBreathServer();
  server.listen(port, '127.0.0.1', () => {
    process.stdout.write(`ClearBreath server listening on http://127.0.0.1:${port}\n`);
  });
}
