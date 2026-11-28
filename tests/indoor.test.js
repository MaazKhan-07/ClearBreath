import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getIndoorRecommendations } from '../public/js/engine/indoor.js';
import { findBestAndWorstWindows, getRiskTier } from '../public/js/engine/aqi.js';
import { getCityData } from '../public/js/data/cities.js';

describe('Indoor air quality recommendations', () => {
  it('ranks DIY box-fan filter above HEPA purifier for low budget without purifier', () => {
    const city = getCityData('delhi', 'severe');
    const profile = { budget: 'low', hasPurifier: false, windowsLeak: true, cookingFuel: 'lpg' };
    const risk = getRiskTier(city.aqi, profile);
    const win = findBestAndWorstWindows(city.hourlyAqi);
    const list = getIndoorRecommendations(profile, risk, win, city, 'en');

    const diyIdx = list.findIndex((i) => i.id === 'diy-box-fan');
    const hepaIdx = list.findIndex((i) => i.id === 'hepa-purifier');
    assert.ok(diyIdx >= 0 && hepaIdx >= 0);
    assert.ok(diyIdx < hepaIdx);
  });

  it('prioritizes sealing leaky windows and includes plants myth entry', () => {
    const city = getCityData('delhi', 'severe');
    const profile = { budget: 'low', hasPurifier: false, windowsLeak: true };
    const risk = getRiskTier(city.aqi, profile);
    const win = findBestAndWorstWindows(city.hourlyAqi);

    const a = getIndoorRecommendations(profile, risk, win, city, 'en');
    const b = getIndoorRecommendations(profile, risk, win, city, 'en');

    assert.deepEqual(a.map((x) => x.id), b.map((x) => x.id));
    assert.ok(a.some((x) => x.id === 'seal-drafts' && x.expectedEffect === 'high'));
    const myth = a.find((x) => x.id === 'plants-myth');
    assert.ok(myth);
    assert.match(myth.steps.join(' ').toLowerCase(), /do not meaningfully remove pm2\.5/);
  });
});

