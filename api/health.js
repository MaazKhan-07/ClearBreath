/**
 * @module api/health
 * @description Vercel serverless function – GET /api/health
 * Returns { ai: true } when GEMINI_API_KEY and GEMINI_MODEL are configured.
 * All other methods receive 405. Security headers match vercel.json.
 */

/** @returns {Record<string, string>} */
function securityHeaders() {
  return {
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
    'X-Content-Type-Options':       'nosniff',
    'Referrer-Policy':              'no-referrer',
    'Permissions-Policy':           'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Opener-Policy':   'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Frame-Options':              'DENY',
    'Cache-Control':                'no-store'
  };
}

/**
 * Check whether Gemini environment variables are configured.
 * @returns {boolean}
 */
function isAiConfigured() {
  const key   = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  return Boolean(key && key.trim() && model && model.trim());
}

/**
 * Vercel serverless handler for GET /api/health.
 * @param {import('@vercel/node').VercelRequest} req
 * @param {import('@vercel/node').VercelResponse} res
 */
export default function handler(req, res) {
  const headers = securityHeaders();
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  if (req.method === 'HEAD') {
    res.status(200).end();
    return;
  }

  res.status(200).json({ ai: isAiConfigured() });
}

