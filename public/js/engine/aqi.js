/**
 * @module aqi
 * @description Pure AQI categorization, household sensitivity multiplier,
 * risk tier, and 24-hour best/worst window calculations.
 * No DOM, storage or network access.
 */

import {
  AQI_CATEGORIES,
  TIER_DEFINITIONS,
  SENSITIVITY_MULTIPLIERS,
  WINDOW_SIZE_HOURS
} from './constants.js';

/** @typedef {import('./constants.js').AQI_CATEGORIES[number]} AqiCategory */

/**
 * @typedef {Object} RiskTierResult
 * @property {number} tier          - 0–5 risk tier
 * @property {string} label         - English tier label
 * @property {string} labelHi       - Hindi tier label
 * @property {number} effectiveAqi  - AQI × multiplier (rounded)
 * @property {number} multiplier    - Household sensitivity multiplier
 * @property {string[]} reasons     - English explanations for the multiplier
 * @property {string[]} reasonsHi   - Hindi explanations for the multiplier
 */

/**
 * @typedef {Object} WindowResult
 * @property {number} startHour - Start hour (0–23)
 * @property {number} endHour   - End hour (startHour + WINDOW_SIZE_HOURS)
 * @property {number} avgAqi    - Average AQI over the window
 * @property {string} label     - Human-readable "HH:00–HH:00" label
 */

/** @type {Map<string, RiskTierResult | {best: WindowResult, worst: WindowResult}>} */
const memoCache = new Map();

/**
 * Retrieve a memoized result or compute and cache it.
 * Cache is bounded to 200 entries to avoid unbounded memory growth.
 * @template T
 * @param {string} key
 * @param {() => T} compute
 * @returns {T}
 */
function memoize(key, compute) {
  if (memoCache.has(key)) return /** @type {T} */ (memoCache.get(key));
  if (memoCache.size > 200) memoCache.clear();
  const result = compute();
  memoCache.set(key, result);
  return result;
}

/**
 * Format an hour number as "HH:00".
 * @param {number} hour
 * @returns {string}
 */
function formatHour(hour) {
  return `${String(((hour % 24) + 24) % 24).padStart(2, '0')}:00`;
}

/**
 * Map a numeric US EPA AQI value to its category metadata.
 * @param {number} aqi
 * @returns {AqiCategory & { aqi: number }}
 */
export function getAqiCategory(aqi) {
  const safe = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  const cat = AQI_CATEGORIES.find((c) => safe <= c.max) ?? AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
  return { ...cat, aqi: Math.round(safe) };
}

/**
 * Compute household sensitivity multiplier (MAX of present groups) and effective risk tier.
 * @param {number} aqi - Outdoor AQI
 * @param {object} [profile] - Household profile flags
 * @param {number} [profile.childrenUnder12]
 * @param {number} [profile.elders65Plus]
 * @param {boolean} [profile.pregnancy]
 * @param {boolean} [profile.asthmaOrCopd]
 * @param {boolean} [profile.heartCondition]
 * @returns {RiskTierResult}
 */
export function getRiskTier(aqi, profile = {}) {
  const safe = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  const sig = JSON.stringify([
    Math.round(safe),
    Number(profile.childrenUnder12 || 0) > 0,
    Number(profile.elders65Plus || 0) > 0,
    Boolean(profile.pregnancy),
    Boolean(profile.asthmaOrCopd),
    Boolean(profile.heartCondition)
  ]);

  return memoize(`tier:${sig}`, () => {
    let multiplier = SENSITIVITY_MULTIPLIERS.generalAdult;
    const reasons = [];
    const reasonsHi = [];

    if (profile.asthmaOrCopd || profile.heartCondition) {
      multiplier = Math.max(multiplier, SENSITIVITY_MULTIPLIERS.asthmaOrCopdOrHeart);
      if (profile.asthmaOrCopd) {
        reasons.push('Household member with asthma or COPD (1.5x sensitivity)');
        reasonsHi.push('परिवार में अस्थमा या COPD सदस्य (1.5x संवेदनशीलता)');
      }
      if (profile.heartCondition) {
        reasons.push('Household member with a heart condition (1.5x sensitivity)');
        reasonsHi.push('परिवार में हृदय रोगी सदस्य (1.5x संवेदनशीलता)');
      }
    }
    if (profile.pregnancy) {
      multiplier = Math.max(multiplier, SENSITIVITY_MULTIPLIERS.pregnancy);
      reasons.push('Pregnancy in household (1.3x sensitivity)');
      reasonsHi.push('परिवार में गर्भावस्था (1.3x संवेदनशीलता)');
    }
    if (Number(profile.childrenUnder12 || 0) > 0) {
      multiplier = Math.max(multiplier, SENSITIVITY_MULTIPLIERS.childUnder12);
      reasons.push('Children under 12 in household (1.25x sensitivity)');
      reasonsHi.push('12 वर्ष से कम उम्र के बच्चे (1.25x संवेदनशीलता)');
    }
    if (Number(profile.elders65Plus || 0) > 0) {
      multiplier = Math.max(multiplier, SENSITIVITY_MULTIPLIERS.elder65Plus);
      reasons.push('Elders 65+ in household (1.25x sensitivity)');
      reasonsHi.push('65+ बुज़ुर्ग सदस्य (1.25x संवेदनशीलता)');
    }
    if (reasons.length === 0) {
      reasons.push('General adult household baseline (1.0x sensitivity)');
      reasonsHi.push('सामान्य वयस्क आधार (1.0x संवेदनशीलता)');
    }

    const effectiveAqi = Math.round(safe * multiplier);
    const matched = TIER_DEFINITIONS.find((t) => effectiveAqi <= t.max) ?? TIER_DEFINITIONS[TIER_DEFINITIONS.length - 1];
    return { tier: matched.tier, label: matched.label, labelHi: matched.labelHi, effectiveAqi, multiplier, reasons, reasonsHi };
  });
}

/**
 * Find cleanest and worst contiguous 2-hour windows from a 24-hour AQI array.
 * @param {number[]} hourlyAqi - Array of 24 AQI values (index = hour of day)
 * @returns {{ best: WindowResult, worst: WindowResult }}
 */
export function findBestAndWorstWindows(hourlyAqi) {
  if (!Array.isArray(hourlyAqi) || hourlyAqi.length < WINDOW_SIZE_HOURS) {
    return {
      best:  { startHour: 13, endHour: 15, avgAqi: 0, label: '13:00–15:00' },
      worst: { startHour: 6,  endHour: 8,  avgAqi: 0, label: '06:00–08:00' }
    };
  }

  return memoize(`win:${hourlyAqi.join(',')}`, () => {
    let bestStart = 0, bestAvg = Infinity;
    let worstStart = 0, worstAvg = -Infinity;

    for (let i = 0; i <= hourlyAqi.length - WINDOW_SIZE_HOURS; i++) {
      const avg = hourlyAqi.slice(i, i + WINDOW_SIZE_HOURS).reduce((s, v) => s + Number(v), 0) / WINDOW_SIZE_HOURS;
      if (avg < bestAvg)  { bestAvg  = avg; bestStart  = i; }
      if (avg > worstAvg) { worstAvg = avg; worstStart = i; }
    }

    const makeWindow = (start, avg) => ({
      startHour: start,
      endHour:   start + WINDOW_SIZE_HOURS,
      avgAqi:    Math.round(avg),
      label:     `${formatHour(start)}–${formatHour(start + WINDOW_SIZE_HOURS)}`
    });

    return { best: makeWindow(bestStart, bestAvg), worst: makeWindow(worstStart, worstAvg) };
  });
}
