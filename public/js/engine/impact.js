/**
 * @module impact
 * @description Transparent, educational CO2e and PM2.5 exposure estimator.
 * Pure functions only — no DOM, storage or network access.
 * All outputs are simplified estimates, not medical or exact measurements.
 */

import {
  EMISSION_FACTORS,
  EXPOSURE_FACTORS,
  DEFAULT_CARPOOL_OCCUPANTS,
  DEFAULT_WORKING_DAYS,
  SCORE_WEIGHTS
} from './constants.js';

/**
 * @typedef {Object} ImpactResult
 * @property {number} beforeExposure       - Baseline daily PM2.5 exposure index (ug/m3-h)
 * @property {number} afterExposure        - Exposure with selected protective habits
 * @property {number} exposureReductionPct - Estimated reduction as percentage
 * @property {number} beforeCo2eKg        - Baseline weekly commute CO2e (kg)
 * @property {number} afterCo2eKg         - CO2e with selected commute swap
 * @property {number} co2eSavedKg         - CO2e saved per week
 * @property {string} summary             - Plain-language sentence (localised)
 */

/**
 * Calculate weekly commute CO2e in kg.
 * Formula: factor × dailyKm × 2 (round trip) × workingDays.
 * Carpool divides the car factor by occupants.
 * @param {string} commuteMode
 * @param {number} dailyKm
 * @param {number} [workingDays]
 * @param {number} [carpoolOccupants]
 * @returns {number}
 */
export function calculateWeeklyCommuteEmissions(commuteMode, dailyKm, workingDays = DEFAULT_WORKING_DAYS, carpoolOccupants = DEFAULT_CARPOOL_OCCUPANTS) {
  const km   = Math.max(0, Math.min(100, Number(dailyKm) || 0));
  const days = Math.max(0, Math.min(7, Number(workingDays) || DEFAULT_WORKING_DAYS));
  const occ  = Math.max(2, Number(carpoolOccupants) || DEFAULT_CARPOOL_OCCUPANTS);
  const factor = commuteMode === 'carpool'
    ? (EMISSION_FACTORS.car / occ)
    : (EMISSION_FACTORS[commuteMode] ?? EMISSION_FACTORS['two-wheeler']);
  return Number((factor * km * 2 * days).toFixed(2));
}

/**
 * Simplified 24-hour personal PM2.5 exposure index in ug/m3-hours.
 * @param {object} params
 * @param {number} params.pm25           - Ambient outdoor PM2.5 (ug/m3)
 * @param {number} [params.hoursOutdoors]
 * @param {number} [params.hoursIndoors]
 * @param {boolean} [params.windowsSealed]
 * @param {boolean} [params.hasPurifier]
 * @param {'none'|'cloth'|'n95'} [params.maskType]
 * @returns {number}
 */
export function calculateExposureIndex({ pm25, hoursOutdoors = 2, hoursIndoors = 22, windowsSealed = false, hasPurifier = false, maskType = 'none' }) {
  const safe   = Math.max(0, Number(pm25) || 0);
  const outHrs = Math.max(0, Math.min(24, Number(hoursOutdoors) || 0));
  const inHrs  = Math.max(0, Math.min(24, Number(hoursIndoors) || 0));

  const infiltration   = windowsSealed ? EXPOSURE_FACTORS.infiltrationSealed : EXPOSURE_FACTORS.infiltrationOpenOrLeaky;
  const purifierFactor = hasPurifier   ? EXPOSURE_FACTORS.purifierRunning     : EXPOSURE_FACTORS.purifierOff;
  const maskFactor     = maskType === 'n95' ? EXPOSURE_FACTORS.maskN95
                       : maskType === 'cloth' ? EXPOSURE_FACTORS.maskClothOrSurgical
                       : EXPOSURE_FACTORS.maskNone;

  const outdoorPart = safe * outHrs * maskFactor;
  const indoorPart  = safe * infiltration * purifierFactor * inHrs;
  return Number((outdoorPart + indoorPart).toFixed(1));
}

/**
 * Compare baseline profile vs protective/low-emission toggles.
 * @param {object} cityData
 * @param {object} profile
 * @param {object} [toggles]
 * @param {boolean} [toggles.useN95]
 * @param {boolean} [toggles.runPurifier]
 * @param {boolean} [toggles.closeWindows]
 * @param {boolean} [toggles.shiftExercise]
 * @param {string}  [toggles.commuteSwap]
 * @param {'en'|'hi'} [lang]
 * @returns {ImpactResult}
 */
export function simulateImpact(cityData, profile, toggles = {}, lang = 'en') {
  const isHi     = lang === 'hi';
  const pm25     = Number(cityData?.pm25 ?? 100);
  const distance = Number(profile?.commuteDistanceKm ?? 10);
  const baseMode = profile?.commuteMode || 'two-wheeler';

  const baseOutHrs = profile?.exerciseHabit === 'daily-run' ? 2.5
                   : profile?.exerciseHabit === 'light-walk' ? 2.0 : 1.5;

  const beforeExposure = calculateExposureIndex({ pm25, hoursOutdoors: baseOutHrs, hoursIndoors: 24 - baseOutHrs, windowsSealed: !profile?.windowsLeak, hasPurifier: Boolean(profile?.hasPurifier), maskType: 'none' });

  const afterOutHrs = toggles.shiftExercise ? Math.max(0.5, baseOutHrs - 0.8) : baseOutHrs;
  const afterExposure = calculateExposureIndex({ pm25, hoursOutdoors: afterOutHrs, hoursIndoors: 24 - afterOutHrs, windowsSealed: Boolean(toggles.closeWindows || !profile?.windowsLeak), hasPurifier: Boolean(toggles.runPurifier || profile?.hasPurifier), maskType: toggles.useN95 ? 'n95' : 'none' });

  const exposureReductionPct = beforeExposure > 0 ? Math.max(0, Math.round(((beforeExposure - afterExposure) / beforeExposure) * 100)) : 0;

  const beforeCo2eKg = calculateWeeklyCommuteEmissions(baseMode, distance);
  const swapMode     = toggles.commuteSwap && toggles.commuteSwap !== 'keep' ? toggles.commuteSwap : baseMode;
  const afterCo2eKg  = calculateWeeklyCommuteEmissions(swapMode, distance, DEFAULT_WORKING_DAYS, 2);
  const co2eSavedKg  = Number(Math.max(0, beforeCo2eKg - afterCo2eKg).toFixed(2));

  const summary = isHi
    ? `आज की सिम्युलेटेड स्थितियों में चुने गए बदलावों से आपका अनुमानित दैनिक PM2.5 जोखिम लगभग ${exposureReductionPct}% कम हो सकता है और साप्ताहिक उत्सर्जन ${co2eSavedKg} kg CO2e घट सकता है।`
    : `Under today's simulated conditions, these choices could cut your estimated daily PM2.5 exposure by about ${exposureReductionPct}% and save ${co2eSavedKg} kg CO2e per week.`;

  return { beforeExposure, afterExposure, exposureReductionPct, beforeCo2eKg, afterCo2eKg, co2eSavedKg, summary };
}

/**
 * Compute a 0–100 Clean Air Score from a 7-day habits log.
 * Weights per day: closedWindows 20, maskUsed 25, cleanRoom 25,
 * lowEmissionCommute 15, noSmokeIndoors 15 (total 100).
 * @param {Array<object>} weekLog
 * @returns {number}
 */
export function calculateCleanAirScore(weekLog) {
  if (!Array.isArray(weekLog) || weekLog.length === 0) return 0;
  const total = weekLog.reduce((sum, day) => {
    let s = 0;
    for (const [key, weight] of Object.entries(SCORE_WEIGHTS)) {
      if (day?.[key]) s += weight;
    }
    return sum + s;
  }, 0);
  return Math.max(0, Math.min(100, Math.round(total / weekLog.length)));
}

// Re-export factors for downstream consumers (tests) without circular deps.
export { EMISSION_FACTORS, EXPOSURE_FACTORS };
