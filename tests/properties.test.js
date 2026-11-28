import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getRiskTier, findBestAndWorstWindows } from '../public/js/engine/aqi.js';
import { generateDailyPlan } from '../public/js/engine/plan.js';
import { getIndoorRecommendations } from '../public/js/engine/indoor.js';
import { getSustainableSwaps } from '../public/js/engine/swaps.js';
import {
  calculateCleanAirScore,
  calculateExposureIndex,
  calculateWeeklyCommuteEmissions,
  simulateImpact
} from '../public/js/engine/impact.js';
import { CITY_IDS, getCityData } from '../public/js/data/cities.js';
import { PERSONAS } from '../public/js/data/personas.js';
import { STRINGS } from '../public/js/i18n.js';

describe('Property-style invariants, matrix coverage, and i18n parity', () => {
  it('maintains monotonicity and bounds across generated inputs', () => {
    const profile = { childrenUnder12: 1, elders65Plus: 1, asthmaOrCopd: true };
    let prevTier = 0;
    for (let aqi = 0; aqi <= 500; aqi += 25) {
      const r = getRiskTier(aqi, profile);
      assert.ok(r.tier >= prevTier, `Tier decreased at AQI ${aqi}`);
      prevTier = r.tier;
      const baseTier = getRiskTier(aqi, { adults: 1 }).tier;
      assert.ok(r.tier >= baseTier, 'Sensitivity multiplier lowered tier');
    }

    for (let pm25 = 10; pm25 <= 300; pm25 += 50) {
      const bare = calculateExposureIndex({ pm25, maskType: 'none', hasPurifier: false });
      const masked = calculateExposureIndex({ pm25, maskType: 'n95', hasPurifier: false });
      const purified = calculateExposureIndex({ pm25, maskType: 'n95', hasPurifier: true, windowsSealed: true });
      assert.ok(masked <= bare);
      assert.ok(purified <= masked);
    }

    for (const mode of ['car', 'two-wheeler', 'bus', 'metro-train', 'walk', 'wfh', 'carpool']) {
      for (const km of [0, 5, 25, 100]) {
        assert.ok(calculateWeeklyCommuteEmissions(mode, km) >= 0);
      }
    }

    const full = Array(7).fill({ closedWindows: true, maskUsed: true, cleanRoom: true, lowEmissionCommute: true, noSmokeIndoors: true });
    assert.equal(calculateCleanAirScore(full), 100);
    assert.equal(calculateCleanAirScore([]), 0);
  });

  it('produces valid non-empty outputs across every persona x city x scenario', () => {
    for (const persona of PERSONAS) {
      for (const cityId of CITY_IDS) {
        for (const scenario of ['severe', 'moderate', 'clean']) {
          const city = getCityData(cityId, scenario);
          const risk = getRiskTier(city.aqi, persona.profile);
          const win = findBestAndWorstWindows(city.hourlyAqi);
          const plan = generateDailyPlan(city, persona.profile, risk, win, 'en');
          const hacks = getIndoorRecommendations(persona.profile, risk, win, city, 'en');
          const swaps = getSustainableSwaps(persona.profile, risk, 'en');
          const impact = simulateImpact(city, persona.profile, { useN95: true }, 'en');

          assert.equal(plan.length, 6);
          assert.ok(hacks.length >= 10);
          assert.ok(swaps.length >= 8);
          assert.ok(!impact.summary.includes('undefined'));
          for (const b of plan) assert.ok(b.impactLine && !b.action.includes('undefined'));
        }
      }
    }
  });

  it('keeps 1:1 key parity and non-empty strings between English and Hindi', () => {
    function collectKeys(obj, prefix = '') {
      const keys = [];
      for (const [k, v] of Object.entries(obj)) {
        const pathKey = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object') keys.push(...collectKeys(v, pathKey));
        else {
          assert.ok(typeof v === 'string' && v.trim().length > 0, `Empty i18n string at ${pathKey}`);
          keys.push(pathKey);
        }
      }
      return keys.sort();
    }
    assert.deepEqual(collectKeys(STRINGS.en), collectKeys(STRINGS.hi));
  });
});

