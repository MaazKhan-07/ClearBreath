import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  applySecurityHeaders,
  COMPRESSIBLE_EXTENSIONS,
  createRateLimiter,
  MAX_BODY_BYTES,
  MIME_TYPES,
  resolveSafePublicPath,
  validateAssistPayload
} from './security.js';
import { askGemini, isAiConfigured } from './gemini.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

/**
 * Send a JSON response with security headers.
 * @param {http.ServerResponse} res
 * @param {number} status
 * @param {object} payload
 */
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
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
        req.destroy();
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
 * Serve a static file from publicRoot using streaming and optional gzip.
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 * @param {string} publicRoot
 */
async function handleStaticFile(req, res, publicRoot) {
  const target = resolveSafePublicPath(publicRoot, req.url || '/');
  if (!target) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }

  let stat;
  try {
    stat = await fs.promises.stat(target);
  } catch {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }

  if (!stat.isFile()) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }

  const ext = path.extname(target).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = ext === '.html' ? 'no-cache' : 'public, max-age=3600';

  res.statusCode = 200;
  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', cacheControl);

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const shouldGzip =
    COMPRESSIBLE_EXTENSIONS.has(ext) && /\bgzip\b/i.test(acceptEncoding);

  if (req.method === 'HEAD') {
    if (shouldGzip) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
    } else {
      res.setHeader('Content-Length', String(stat.size));
    }
    res.end();
    return;
  }

  const fileStream = fs.createReadStream(target);
  fileStream.on('error', () => {
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'File read error.' });
    } else {
      res.destroy();
    }
  });

  if (shouldGzip) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    const gzip = zlib.createGzip();
    fileStream.pipe(gzip).pipe(res);
  } else {
    res.setHeader('Content-Length', String(stat.size));
    fileStream.pipe(res);
  }
}

/**
 * Create the ClearBreath HTTP server.
 * @param {{ publicDir?: string, rateLimiter?: ReturnType<typeof createRateLimiter> }} [options]
 * @returns {http.Server}
 */
export function createClearBreathServer(options = {}) {
  const publicDir = options.publicDir ?? DEFAULT_PUBLIC_DIR;
  const rateLimiter = options.rateLimiter ?? createRateLimiter({ windowMs: 60_000, maxRequests: 20 });

  return http.createServer(async (req, res) => {
    applySecurityHeaders(res);

    const method = req.method || 'GET';
    const rawUrl = req.url || '/';
    const pathname = rawUrl.split('?')[0];

    if (pathname === '/api/health') {
      if (method !== 'GET' && method !== 'HEAD') {
        sendJson(res, 405, { error: 'Method not allowed.' });
        return;
      }
      if (method === 'HEAD') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end();
        return;
      }
      sendJson(res, 200, { ai: isAiConfigured() });
      return;
    }

    if (pathname === '/api/assist') {
      if (method !== 'POST') {
        sendJson(res, 405, { error: 'Method not allowed.' });
        return;
      }

      const clientIp = req.socket?.remoteAddress || 'unknown';
      const limit = rateLimiter.check(clientIp);
      if (!limit.allowed) {
        res.setHeader('Retry-After', String(limit.retryAfterSec));
        sendJson(res, 429, { error: 'Too many requests.' });
        return;
      }

      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      if (!contentType.startsWith('application/json')) {
        sendJson(res, 415, { error: 'Content-Type must be application/json.' });
        return;
      }

      const bodyResult = await readLimitedJsonBody(req);
      if (!bodyResult.ok) {
        sendJson(res, bodyResult.status, { error: bodyResult.error });
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(bodyResult.raw);
      } catch {
        sendJson(res, 400, { error: 'Malformed JSON.' });
        return;
      }

      const validation = validateAssistPayload(parsed);
      if (!validation.valid) {
        sendJson(res, 400, { error: validation.error });
        return;
      }

      const result = await askGemini(validation.data);
      if (result.ok) {
        sendJson(res, 200, { ai: true, answer: result.answer });
      } else {
        sendJson(res, 200, { ai: false, fallback: true });
      }
      return;
    }

    if (method !== 'GET' && method !== 'HEAD') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }

    await handleStaticFile(req, res, publicDir);
  });
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const rawPort = Number(process.env.PORT || 3000);
  const port = Number.isInteger(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 3000;
  const server = createClearBreathServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`ClearBreath server listening on http://127.0.0.1:${port}`);
  });
}

