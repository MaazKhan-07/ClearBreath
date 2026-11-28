import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateDailyPlan } from '../public/js/engine/plan.js';
import { findBestAndWorstWindows, getRiskTier } from '../public/js/engine/aqi.js';
import { getCityData } from '../public/js/data/cities.js';

describe('Daily routine generator', () => {
  it('gives stay-indoors guidance and no outdoor exercise at tier 5', () => {
    const city = getCityData('delhi', 'severe');
    const profile = { commuteMode: 'two-wheeler', childrenUnder12: 1, elders65Plus: 1, asthmaOrCopd: true };
    const risk = getRiskTier(city.aqi, profile);
    const win = findBestAndWorstWindows(city.hourlyAqi);
    const plan = generateDailyPlan(city, profile, risk, win, 'en');

    assert.equal(plan.length, 6);
    assert.match(plan[0].action.toLowerCase(), /stay indoors/);
    assert.doesNotMatch(plan[0].action.toLowerCase(), /morning walk/);
    for (const block of plan) {
      assert.ok(block.timeRange);
      assert.ok(block.action);
      assert.ok(block.why);
      assert.ok(['exposure', 'emissions', 'both'].includes(block.impactTag));
    }
  });

  it('encourages outdoor activity at tier 1', () => {
    const city = getCityData('pune', 'moderate');
    const profile = { commuteMode: 'walk' };
    const risk = getRiskTier(city.aqi, profile);
    const win = findBestAndWorstWindows(city.hourlyAqi);
    const plan = generateDailyPlan(city, profile, risk, win, 'en');

    assert.ok(risk.tier <= 1);
    assert.match(plan[0].action.toLowerCase(), /walk/);
  });

  it('replaces walking commute at tier 4 with enclosed transport plus mask', () => {
    const city = getCityData('lucknow', 'severe');
    const profile = { commuteMode: 'walk' };
    const risk = getRiskTier(city.aqi, profile);
    const win = findBestAndWorstWindows(city.hourlyAqi);
    const plan = generateDailyPlan(city, profile, risk, win, 'en');

    assert.equal(risk.tier, 4);
    assert.match(plan[1].action.toLowerCase(), /enclosed transit/);
    assert.match(plan[1].action.toLowerCase(), /n95/);
  });

  it('derives cleanest window from fixture array', () => {
    const fixture = [300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 120, 110, 300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 300];
    const win = findBestAndWorstWindows(fixture);
    assert.equal(win.best.label, '10:00–12:00');
  });
});

