import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { answerLocally, buildCoachSummary } from '../public/js/engine/assistant.js';

describe('Offline local assistant', () => {
  const ctx = { cityName: 'Delhi', aqi: 312, tier: 5, cleanestWindow: '13:00–15:00' };

  it('matches intents for 12+ sample questions and injects context', () => {
    const samples = [
      ['Which N95 mask should I wear?', 'mask'],
      ['What HEPA purifier CADR do I need?', 'purifier'],
      ['When should we open windows?', 'windows'],
      ['What about school playground for kids?', 'school'],
      ['Can I go for an outdoor run?', 'exercise'],
      ['How to reduce cooking smoke in kitchen?', 'cooking'],
      ['How to make a DIY box fan MERV 13 filter?', 'diy_filter'],
      ['Should I take metro or carpool to commute?', 'commute'],
      ['How to protect sleep at night?', 'sleep'],
      ['How to care for elderly grandparent with COPD?', 'elderly'],
      ['Are indoor plants enough to clean smog?', 'plants_myth'],
      ['Why is winter air pollution so bad?', 'winter_inversion'],
      ['What does AQI mean?', 'aqi_meaning']
    ];

    for (const [q, expectedIntent] of samples) {
      const res = answerLocally(q, ctx, 'en');
      assert.equal(res.matchedIntent, expectedIntent, `Failed for: ${q}`);
      assert.match(res.answer, /Delhi/);
      assert.match(res.answer, /312/);
    }
  });

  it('includes emergency warning on symptom questions', () => {
    const res = answerLocally('My grandfather has a cough and trouble breathing', ctx, 'en');
    assert.equal(res.matchedIntent, 'symptoms');
    assert.match(res.answer.toLowerCase(), /emergency medical help/);
  });

  it('returns fallback with 4 examples for unknown input and truncates long input', () => {
    const unknown = answerLocally('zzzzqwertyxyz123', ctx, 'en');
    assert.equal(unknown.matchedIntent, 'fallback');
    assert.equal(unknown.examples.length, 4);

    const longInput = 'mask '.repeat(200);
    const res = answerLocally(longInput, ctx, 'en');
    assert.equal(res.matchedIntent, 'mask');

    const emptyRes = answerLocally('   ', ctx, 'hi');
    assert.equal(emptyRes.matchedIntent, 'fallback');
    assert.equal(emptyRes.examples.length, 4);
  });

  it('builds deterministic Coach Summary in English and Hindi across tiers', () => {
    const city = { nameEn: 'Delhi', nameHi: 'दिल्ली', aqi: 312 };
    const win = { best: { label: '13:00–15:00' } };
    const s1 = buildCoachSummary(city, { mode: 'family' }, { tier: 5, effectiveAqi: 468 }, win, 'en');
    const s2 = buildCoachSummary(city, { mode: 'community' }, { tier: 2, effectiveAqi: 120 }, win, 'hi');
    const s3 = buildCoachSummary(city, { mode: 'family' }, { tier: 0, effectiveAqi: 40 }, win, 'en');
    assert.match(s1, /Delhi.*312.*Tier 5/);
    assert.match(s2, /दिल्ली.*312/);
    assert.match(s3, /mild/);
  });
});

