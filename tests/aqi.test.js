import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getAqiCategory, getRiskTier, findBestAndWorstWindows } from '../public/js/engine/aqi.js';

describe('AQI categories and risk tiers', () => {
  it('maps every US EPA AQI category boundary accurately', () => {
    assert.equal(getAqiCategory(50).label, 'Good');
    assert.equal(getAqiCategory(51).label, 'Moderate');
    assert.equal(getAqiCategory(100).label, 'Moderate');
    assert.equal(getAqiCategory(101).label, 'Unhealthy for Sensitive Groups');
    assert.equal(getAqiCategory(150).label, 'Unhealthy for Sensitive Groups');
    assert.equal(getAqiCategory(151).label, 'Unhealthy');
    assert.equal(getAqiCategory(200).label, 'Unhealthy');
    assert.equal(getAqiCategory(201).label, 'Very Unhealthy');
    assert.equal(getAqiCategory(300).label, 'Very Unhealthy');
    assert.equal(getAqiCategory(301).label, 'Hazardous');
  });

  it('uses MAX of multipliers rather than product', () => {
    const res = getRiskTier(100, {
      childrenUnder12: 1,
      elders65Plus: 1,
      pregnancy: true,
      asthmaOrCopd: true,
      heartCondition: true
    });
    assert.equal(res.multiplier, 1.5);
    assert.equal(res.effectiveAqi, 150);
  });

  it('computes expected tiers for Delhi, Pune+asthma, and Mumbai+elder', () => {
    assert.equal(getRiskTier(312, { adults: 2 }).tier, 5);
    assert.equal(getRiskTier(96, { asthmaOrCopd: true }).tier, 2);
    assert.equal(getRiskTier(132, { elders65Plus: 1 }).tier, 3);
  });

  it('finds cleanest and worst 2-hour windows', () => {
    const arr = new Array(24).fill(200);
    arr[14] = 80;
    arr[15] = 90;
    arr[6] = 350;
    arr[7] = 360;
    const win = findBestAndWorstWindows(arr);
    assert.equal(win.best.startHour, 14);
    assert.equal(win.best.avgAqi, 85);
    assert.equal(win.worst.startHour, 6);
    assert.equal(win.worst.avgAqi, 355);
  });
});

