/**
 * @module api/health test + api/assist handler tests
 * @description Unit tests for Vercel serverless functions api/health.js and api/assist.js.
 * Uses mock req/res objects – no network or actual Vercel runtime needed.
 */

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// ---------------------------------------------------------------------------
// Minimal req/res mock
// ---------------------------------------------------------------------------

/**
 * Create a mock Vercel VercelResponse.
 * @returns {{ headers: Record<string, string>, statusCode: number, body: unknown, status(n:number):object, json(b:unknown):void, setHeader(k:string,v:string):void, end():void }}
 */
function mockRes() {
  const r = {
    headers: {},
    statusCode: 200,
    body: undefined,
    setHeader(k, v) { r.headers[k.toLowerCase()] = v; },
    status(n) { r.statusCode = n; return r; },
    json(b) { r.body = b; },
    end() {}
  };
  return r;
}

/**
 * Create a mock Vercel VercelRequest.
 * @param {string} method
 * @param {object|null} body
 * @param {Record<string, string>} [extraHeaders]
 * @returns {object}
 */
function mockReq(method, body, extraHeaders = {}) {
  return {
    method,
    body,
    headers: { 'content-type': 'application/json', ...extraHeaders }
  };
}

const VALID_BODY = {
  question: 'Which mask fits best?',
  context: {
    city: 'delhi', aqi: 312, tier: 5, mode: 'family', language: 'en',
    asthmaOrCopd: true, heartCondition: false, pregnancy: false,
    commuteMode: 'two-wheeler', cookingFuel: 'lpg'
  }
};

// ---------------------------------------------------------------------------
// /api/health tests
// ---------------------------------------------------------------------------

describe('Vercel /api/health handler', async () => {
  let handler;
  before(async () => {
    const mod = await import('../api/health.js');
    handler = mod.default;
  });

  it('returns 200 { ai: false } when env vars absent', async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
    const req = mockReq('GET', null);
    const res = mockRes();
    handler(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body?.ai, false);
  });

  it('returns 200 { ai: true } when env vars set', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.GEMINI_MODEL   = 'gemini-1.5-flash';
    const req = mockReq('GET', null);
    const res = mockRes();
    handler(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body?.ai, true);
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
  });

  it('returns 405 for non-GET method', async () => {
    const req = mockReq('POST', null);
    const res = mockRes();
    handler(req, res);
    assert.equal(res.statusCode, 405);
  });

  it('applies all required security headers', async () => {
    const req = mockReq('GET', null);
    const res = mockRes();
    handler(req, res);
    assert.ok(res.headers['content-security-policy'], 'CSP missing');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.equal(res.headers['referrer-policy'], 'no-referrer');
    assert.ok(res.headers['permissions-policy'], 'Permissions-Policy missing');
    assert.equal(res.headers['cross-origin-opener-policy'], 'same-origin');
    assert.equal(res.headers['cross-origin-resource-policy'], 'same-origin');
  });

  it('handles HEAD method with 200', async () => {
    const req = mockReq('HEAD', null);
    const res = mockRes();
    handler(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body, undefined);
  });
});

// ---------------------------------------------------------------------------
// /api/assist tests
// ---------------------------------------------------------------------------

describe('Vercel /api/assist handler', async () => {
  let handler;
  before(async () => {
    const mod = await import('../api/assist.js');
    handler = mod.default;
  });

  it('returns 405 for non-POST method', async () => {
    const req = mockReq('GET', null);
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 405);
  });

  it('returns 415 for wrong Content-Type', async () => {
    const req = mockReq('POST', VALID_BODY, { 'content-type': 'text/plain' });
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 415);
  });

  it('returns 413 for oversized body', async () => {
    const bigBody = { question: 'x'.repeat(9000), context: VALID_BODY.context };
    const req = mockReq('POST', bigBody);
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 413);
  });

  it('returns 400 for prototype pollution attempt', async () => {
    const req = mockReq('POST', null);
    // Raw body with __proto__ — parsed as null; simulate it via body override
    req.body = JSON.parse('{"question":"hi","__proto__":{"x":1},"context":{"city":"delhi","aqi":100,"tier":1,"mode":"family","language":"en","asthmaOrCopd":false,"heartCondition":false,"pregnancy":false,"commuteMode":"car","cookingFuel":"lpg"}}');
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 400);
  });

  it('returns 400 for unknown context field', async () => {
    const badBody = { ...VALID_BODY, context: { ...VALID_BODY.context, evil: true } };
    const req = mockReq('POST', badBody);
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 400);
  });

  it('returns 400 for invalid city', async () => {
    const badBody = { ...VALID_BODY, context: { ...VALID_BODY.context, city: 'invalid-city' } };
    const req = mockReq('POST', badBody);
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 400);
  });

  it('returns ai:false fallback when GEMINI keys absent', async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
    const req = mockReq('POST', VALID_BODY);
    const res = mockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body?.ai, false);
    assert.equal(res.body?.fallback, true);
  });

  it('applies all required security headers on every response', async () => {
    const req = mockReq('GET', null);
    const res = mockRes();
    await handler(req, res);
    assert.ok(res.headers['content-security-policy'], 'CSP missing');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(res.headers['cache-control'], 'no-store');
  });

  it('never includes API key in response body', async () => {
    process.env.GEMINI_API_KEY = 'secret-key-12345';
    process.env.GEMINI_MODEL   = 'gemini-1.5-flash';
    const req = mockReq('POST', VALID_BODY);
    const res = mockRes();
    await handler(req, res);
    const bodyStr = JSON.stringify(res.body ?? '');
    assert.doesNotMatch(bodyStr, /secret-key-12345/, 'API key leaked in response');
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
  });
});

