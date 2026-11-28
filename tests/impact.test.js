import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCleanAirScore,
  calculateExposureIndex,
  calculateWeeklyCommuteEmissions,
  simulateImpact
} from '../public/js/engine/impact.js';
import { getCityData } from '../public/js/data/cities.js';
import { DEFAULT_WEEK_LOG } from '../public/js/data/personas.js';

describe('Impact engine calculations', () => {
  it('matches hand-calculated weekly commute emissions and carpool halving', () => {
    // car: 0.17 * 10 km * 2 * 5 days = 17 kg
    assert.equal(calculateWeeklyCommuteEmissions('car', 10, 5), 17);
    // carpool with 2 occupants: 17 / 2 = 8.5 kg
    assert.equal(calculateWeeklyCommuteEmissions('carpool', 10, 5, 2), 8.5);
  });

  it('reduces exposure with purifier and N95 mask matching documented 0.2 factor', () => {
    const base = calculateExposureIndex({ pm25: 200, hoursOutdoors: 2, hoursIndoors: 22, windowsSealed: false, hasPurifier: false, maskType: 'none' });
    const withN95 = calculateExposureIndex({ pm25: 200, hoursOutdoors: 2, hoursIndoors: 22, windowsSealed: false, hasPurifier: false, maskType: 'n95' });
    const withBoth = calculateExposureIndex({ pm25: 200, hoursOutdoors: 2, hoursIndoors: 22, windowsSealed: true, hasPurifier: true, maskType: 'n95' });

    // Outdoor diff: 200*2*(1.0 - 0.2) = 320
    assert.equal(Number((base - withN95).toFixed(1)), 320);
    assert.ok(withBoth < withN95);
  });

  it('bounds Clean Air Score between 0 and 100 and simulates impact', () => {
    const score = calculateCleanAirScore(DEFAULT_WEEK_LOG);
    assert.ok(score >= 0 && score <= 100);
    assert.equal(calculateCleanAirScore([]), 0);

    const sim = simulateImpact(getCityData('delhi', 'severe'), { commuteMode: 'car', commuteDistanceKm: 12 }, { useN95: true, runPurifier: true, closeWindows: true, commuteSwap: 'metro-train' });
    assert.ok(sim.exposureReductionPct > 0);
    assert.ok(sim.co2eSavedKg > 0);
  });
});

