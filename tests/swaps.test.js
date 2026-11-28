import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getSustainableSwaps } from '../public/js/engine/swaps.js';
import { getRiskTier } from '../public/js/engine/aqi.js';

describe('Sustainable swaps engine', () => {
  it('gives car commuter metro and carpool swaps with positive CO2e savings', () => {
    const swaps = getSustainableSwaps({ commuteMode: 'car', commuteDistanceKm: 15, cookingFuel: 'lpg', mode: 'family' }, getRiskTier(200, {}));
    const metro = swaps.find((s) => s.id === 'swap-metro');
    const carpool = swaps.find((s) => s.id === 'swap-carpool');
    assert.ok(metro && metro.co2eSavedKgPerWeek > 0);
    assert.ok(carpool && carpool.co2eSavedKgPerWeek > 0);
  });

  it('gives biomass cooking a cleaner fuel swap', () => {
    const swaps = getSustainableSwaps({ commuteMode: 'walk', commuteDistanceKm: 2, cookingFuel: 'biomass', mode: 'family' }, getRiskTier(180, {}));
    const cleanCook = swaps.find((s) => s.id === 'swap-clean-cooking');
    assert.ok(cleanCook);
    assert.ok(cleanCook.co2eSavedKgPerWeek > 0);
  });

  it('prioritizes community actions in community mode', () => {
    const swaps = getSustainableSwaps({ commuteMode: 'car', commuteDistanceKm: 10, cookingFuel: 'png', mode: 'community' }, getRiskTier(240, {}));
    assert.equal(swaps[0].isCommunity, true);
    assert.ok(swaps.filter((s) => s.isCommunity).length >= 6);
  });
});

