import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  createRateLimiter,
  getSecurityHeaders,
  resolveSafePublicPath,
  sanitiseOutput,
  validateAssistPayload
} from '../server/security.js';

describe('Security controls', () => {
  const validPayload = {
    question: 'When should we open windows?',
    context: {
      city: 'delhi',
      aqi: 312,
      tier: 5,
      mode: 'family',
      language: 'en',
      asthmaOrCopd: true,
      heartCondition: false,
      pregnancy: false,
      commuteMode: 'two-wheeler',
      cookingFuel: 'lpg'
    }
  };

  it('validates clean payload and rejects unknown keys, wrong types, oversize, and bad cities', () => {
    assert.equal(validateAssistPayload(validPayload).valid, true);

    assert.equal(validateAssistPayload({ ...validPayload, extra: 1 }).valid, false);
    assert.equal(
      validateAssistPayload({ ...validPayload, context: { ...validPayload.context, extra: 'x' } }).valid,
      false
    );
    assert.equal(validateAssistPayload({ ...validPayload, question: 'a'.repeat(401) }).valid, false);
    assert.equal(validateAssistPayload({ ...validPayload, question: 123 }).valid, false);
    assert.equal(
      validateAssistPayload({ ...validPayload, context: { ...validPayload.context, city: 'atlantis' } }).valid,
      false
    );
  });

  it('blocks directory traversal, encoded traversal, and dotfiles', () => {
    const root = path.resolve('public');
    assert.ok(resolveSafePublicPath(root, '/index.html'));
    assert.equal(resolveSafePublicPath(root, '/../server/server.js'), null);
    assert.equal(resolveSafePublicPath(root, '/%2e%2e/package.json'), null);
    assert.equal(resolveSafePublicPath(root, '/.env'), null);
    assert.equal(resolveSafePublicPath(root, '/js/.hidden.js'), null);
  });

  it('enforces rate limiter after max requests', () => {
    let fakeNow = 1000;
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 3, now: () => fakeNow });
    assert.equal(limiter.check('1.2.3.4').allowed, true);
    assert.equal(limiter.check('1.2.3.4').allowed, true);
    assert.equal(limiter.check('1.2.3.4').allowed, true);
    const fourth = limiter.check('1.2.3.4');
    assert.equal(fourth.allowed, false);
    assert.ok(fourth.retryAfterSec >= 1);
  });

  it('strips HTML tags from output and provides strict security headers', () => {
    assert.equal(sanitiseOutput('<script>alert(1)</script>Hello <b>world</b>'), 'alert(1)Hello world');
    const headers = getSecurityHeaders();
    assert.match(headers['Content-Security-Policy'], /default-src 'self'/);
    assert.equal(headers['X-Content-Type-Options'], 'nosniff');
    assert.equal(headers['X-Frame-Options'], 'DENY');
  });
});

