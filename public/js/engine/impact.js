/**
 * Transparent, educational exposure and CO2e impact estimator.
 * All outputs are simplified estimates, not medical or exact measurements.
 */

export const EMISSION_FACTORS = {
  car: 0.17,
  'two-wheeler': 0.05,
  'auto-cab': 0.10,
  bus: 0.05,
  'metro-train': 0.03,
  'electric-car': 0.08,
  walk: 0,
  cycle: 0,
  wfh: 0
};

export const EXPOSURE_ASSUMPTIONS = {
  infiltrationOpenOrLeaky: 0.9,
  infiltrationSealed: 0.6,
  purifierRunning: 0.4,
  purifierOff: 1.0,
  maskNone: 1.0,
  maskClothOrSurgical: 0.7,
  maskN95: 0.2
};

/**
 * Calculate weekly commute CO2e emissions in kg.
 * Formula: factor * dailyKm * 2 (round trip) * workingDays
 * Carpool divides the car factor (0.17) by occupants.
 * @param {string} commuteMode
 * @param {number} dailyKm
 * @param {number} [workingDays]
 * @param {number} [carpoolOccupants]
 * @returns {number}
 */
export function calculateWeeklyCommuteEmissions(
  commuteMode,
  dailyKm,
  workingDays = 5,
  carpoolOccupants = 2
) {
  const safeKm = Math.max(0, Math.min(100, Number(dailyKm) || 0));
  const safeDays = Math.max(0, Math.min(7, Number(workingDays) || 5));
  let factor;

  if (commuteMode === 'carpool') {
    const occ = Math.max(2, Number(carpoolOccupants) || 2);
    factor = EMISSION_FACTORS.car / occ;
  } else {
    factor = EMISSION_FACTORS[commuteMode] ?? EMISSION_FACTORS['two-wheeler'];
  }

  return Number((factor * safeKm * 2 * safeDays).toFixed(2));
}

/**
 * Simplified 24-hour personal PM2.5 exposure index in ug/m3-hours.
 * @param {{ pm25: number, hoursOutdoors?: number, hoursIndoors?: number, windowsSealed?: boolean, hasPurifier?: boolean, maskType?: 'none'|'cloth'|'n95' }} params
 * @returns {number}
 */
export function calculateExposureIndex({
  pm25,
  hoursOutdoors = 2,
  hoursIndoors = 22,
  windowsSealed = false,
  hasPurifier = false,
  maskType = 'none'
}) {
  const safePm25 = Math.max(0, Number(pm25) || 0);
  const outHrs = Math.max(0, Math.min(24, Number(hoursOutdoors) || 0));
  const inHrs = Math.max(0, Math.min(24, Number(hoursIndoors) || 0));

  const infiltration = windowsSealed
    ? EXPOSURE_ASSUMPTIONS.infiltrationSealed
    : EXPOSURE_ASSUMPTIONS.infiltrationOpenOrLeaky;
  const purifierFactor = hasPurifier
    ? EXPOSURE_ASSUMPTIONS.purifierRunning
    : EXPOSURE_ASSUMPTIONS.purifierOff;

  let protectionFactor = EXPOSURE_ASSUMPTIONS.maskNone;
  if (maskType === 'n95') {
    protectionFactor = EXPOSURE_ASSUMPTIONS.maskN95;
  } else if (maskType === 'cloth') {
    protectionFactor = EXPOSURE_ASSUMPTIONS.maskClothOrSurgical;
  }

  const outdoorPart = safePm25 * outHrs * protectionFactor;
  const indoorPm25 = safePm25 * infiltration * purifierFactor;
  const indoorPart = indoorPm25 * inHrs;

  return Number((outdoorPart + indoorPart).toFixed(1));
}

/**
 * Compare baseline profile vs toggled protective/low-emission choices.
 * @param {object} cityData
 * @param {object} profile
 * @param {{ useN95?: boolean, runPurifier?: boolean, closeWindows?: boolean, shiftExercise?: boolean, commuteSwap?: string }} toggles
 * @param {'en'|'hi'} [lang]
 */
export function simulateImpact(cityData, profile, toggles = {}, lang = 'en') {
  const isHi = lang === 'hi';
  const basePm25 = Number(cityData?.pm25 ?? 100);
  const distance = Number(profile?.commuteDistanceKm ?? 10);
  const baseCommute = profile?.commuteMode || 'two-wheeler';

  const baseOutHrs = profile?.exerciseHabit === 'daily-run' ? 2.5 : profile?.exerciseHabit === 'light-walk' ? 2.0 : 1.5;
  const baseInHrs = 24 - baseOutHrs;

  const beforeExposure = calculateExposureIndex({
    pm25: basePm25,
    hoursOutdoors: baseOutHrs,
    hoursIndoors: baseInHrs,
    windowsSealed: !profile?.windowsLeak,
    hasPurifier: Boolean(profile?.hasPurifier),
    maskType: 'none'
  });

  const afterOutHrs = toggles.shiftExercise ? Math.max(0.5, baseOutHrs - 0.8) : baseOutHrs;
  const afterInHrs = 24 - afterOutHrs;

  const afterExposure = calculateExposureIndex({
    pm25: basePm25,
    hoursOutdoors: afterOutHrs,
    hoursIndoors: afterInHrs,
    windowsSealed: Boolean(toggles.closeWindows || !profile?.windowsLeak),
    hasPurifier: Boolean(toggles.runPurifier || profile?.hasPurifier),
    maskType: toggles.useN95 ? 'n95' : 'none'
  });

  const exposureReductionPct =
    beforeExposure > 0
      ? Math.max(0, Math.round(((beforeExposure - afterExposure) / beforeExposure) * 100))
      : 0;

  const beforeCo2eKg = calculateWeeklyCommuteEmissions(baseCommute, distance, 5);
  const targetCommute = toggles.commuteSwap && toggles.commuteSwap !== 'keep' ? toggles.commuteSwap : baseCommute;
  const afterCo2eKg = calculateWeeklyCommuteEmissions(targetCommute, distance, 5, 2);
  const co2eSavedKg = Number(Math.max(0, beforeCo2eKg - afterCo2eKg).toFixed(2));

  const summary = isHi
    ? `आज की सिम्युलेटेड स्थितियों में चुने गए बदलावों से आपका अनुमानित दैनिक PM2.5 जोखिम लगभग ${exposureReductionPct}% कम हो सकता है और साप्ताहिक उत्सर्जन ${co2eSavedKg} kg CO2e घट सकता है।`
    : `Under today’s simulated conditions, these choices could cut your estimated daily PM2.5 exposure by about ${exposureReductionPct}% and save ${co2eSavedKg} kg CO2e per week.`;

  return {
    beforeExposure,
    afterExposure,
    exposureReductionPct,
    beforeCo2eKg,
    afterCo2eKg,
    co2eSavedKg,
    summary
  };
}

/**
 * Compute a 0–100 Clean Air Score from a 7-day habits log.
 * Weights per day: closedWindows (20), maskUsed (25), cleanRoom (25),
 * lowEmissionCommute (15), noSmokeIndoors (15) -> max 100/day.
 * @param {Array<object>} weekLog
 * @returns {number}
 */
export function calculateCleanAirScore(weekLog) {
  if (!Array.isArray(weekLog) || weekLog.length === 0) {
    return 0;
  }

  let total = 0;
  for (const day of weekLog) {
    let dayScore = 0;
    if (day?.closedWindows) dayScore += 20;
    if (day?.maskUsed) dayScore += 25;
    if (day?.cleanRoom) dayScore += 25;
    if (day?.lowEmissionCommute) dayScore += 15;
    if (day?.noSmokeIndoors) dayScore += 15;
    total += dayScore;
  }

  const avg = Math.round(total / weekLog.length);
  return Math.max(0, Math.min(100, avg));
}

