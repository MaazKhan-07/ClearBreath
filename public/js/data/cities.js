/**
 * Simulated late-November winter smog city dataset (US EPA AQI scale).
 * All values are SIMULATED DEMO DATA - not live readings.
 */

/** @typedef {'delhi'|'ghaziabad'|'lucknow'|'kolkata'|'mumbai'|'pune'|'bengaluru'} CityId */
/** @typedef {'severe'|'moderate'|'clean'} ScenarioId */

export const DEMO_DATE_LABEL = 'Late November (Simulated Winter Smog Season)';

/** @type {Record<CityId, object>} */
export const CITIES = {
  delhi: {
    id: 'delhi',
    nameEn: 'Delhi',
    nameHi: 'दिल्ली',
    aqi: 312,
    pm25: 262,
    pm10: 348,
    no2: 68,
    o3: 34,
    tempC: 16,
    humidity: 64,
    windKmh: 5,
    dominantPollutant: 'PM2.5',
    hourlyAqi: [
      345, 352, 348, 340, 336, 342, 355, 360, 340, 310, 275, 245,
      218, 198, 192, 204, 228, 260, 292, 315, 328, 338, 344, 349
    ],
    outlook7Day: [312, 298, 325, 286, 264, 290, 305]
  },
  ghaziabad: {
    id: 'ghaziabad',
    nameEn: 'Ghaziabad',
    nameHi: 'गाजियाबाद',
    aqi: 287,
    pm25: 236,
    pm10: 318,
    no2: 62,
    o3: 31,
    tempC: 16,
    humidity: 66,
    windKmh: 4,
    dominantPollutant: 'PM2.5',
    hourlyAqi: [
      318, 322, 315, 308, 302, 310, 324, 328, 305, 278, 248, 222,
      196, 182, 178, 189, 212, 240, 268, 289, 302, 311, 316, 320
    ],
    outlook7Day: [287, 274, 296, 262, 248, 270, 282]
  },
  lucknow: {
    id: 'lucknow',
    nameEn: 'Lucknow',
    nameHi: 'लखनऊ',
    aqi: 241,
    pm25: 191,
    pm10: 254,
    no2: 49,
    o3: 29,
    tempC: 17,
    humidity: 68,
    windKmh: 6,
    dominantPollutant: 'PM2.5',
    hourlyAqi: [
      268, 272, 265, 258, 252, 260, 274, 278, 254, 232, 206, 184,
      165, 152, 148, 158, 178, 204, 228, 246, 256, 262, 266, 269
    ],
    outlook7Day: [241, 228, 215, 234, 248, 222, 210]
  },
  kolkata: {
    id: 'kolkata',
    nameEn: 'Kolkata',
    nameHi: 'कोलकाता',
    aqi: 168,
    pm25: 89,
    pm10: 142,
    no2: 46,
    o3: 38,
    tempC: 22,
    humidity: 72,
    windKmh: 8,
    dominantPollutant: 'PM2.5',
    hourlyAqi: [
      188, 192, 186, 180, 176, 182, 194, 196, 178, 162, 145, 132,
      118, 110, 108, 116, 130, 148, 164, 174, 180, 184, 187, 189
    ],
    outlook7Day: [168, 159, 174, 162, 151, 144, 156]
  },
  mumbai: {
    id: 'mumbai',
    nameEn: 'Mumbai',
    nameHi: 'मुंबई',
    aqi: 132,
    pm25: 48,
    pm10: 112,
    no2: 41,
    o3: 44,
    tempC: 27,
    humidity: 69,
    windKmh: 12,
    dominantPollutant: 'PM10',
    hourlyAqi: [
      146, 149, 144, 138, 134, 140, 151, 154, 140, 128, 116, 106,
      96, 89, 86, 92, 104, 118, 130, 138, 142, 145, 147, 148
    ],
    outlook7Day: [132, 126, 118, 124, 136, 129, 115]
  },
  pune: {
    id: 'pune',
    nameEn: 'Pune',
    nameHi: 'पुणे',
    aqi: 96,
    pm25: 34,
    pm10: 78,
    no2: 31,
    o3: 42,
    tempC: 24,
    humidity: 54,
    windKmh: 11,
    dominantPollutant: 'PM10',
    hourlyAqi: [
      108, 110, 106, 102, 99, 104, 112, 114, 102, 92, 84, 76,
      68, 63, 61, 66, 74, 85, 94, 101, 104, 106, 107, 109
    ],
    outlook7Day: [96, 91, 84, 88, 94, 89, 82]
  },
  bengaluru: {
    id: 'bengaluru',
    nameEn: 'Bengaluru',
    nameHi: 'बेंगलुरु',
    aqi: 48,
    pm25: 12,
    pm10: 36,
    no2: 22,
    o3: 35,
    tempC: 23,
    humidity: 58,
    windKmh: 14,
    dominantPollutant: 'PM10',
    hourlyAqi: [
      54, 56, 53, 51, 49, 52, 58, 60, 52, 46, 41, 37,
      34, 31, 30, 33, 38, 43, 47, 50, 52, 53, 54, 55
    ],
    outlook7Day: [48, 45, 42, 47, 51, 46, 43]
  }
};

export const CITY_IDS = /** @type {CityId[]} */ (Object.keys(CITIES));

const SCENARIO_FACTORS = {
  severe: 1.0,
  moderate: 0.28,
  clean: 0.12
};

/**
 * Return simulated city data scaled by scenario ('severe' | 'moderate' | 'clean').
 * @param {CityId} cityId
 * @param {ScenarioId} [scenario]
 * @returns {object}
 */
export function getCityData(cityId, scenario = 'severe') {
  const base = CITIES[cityId] || CITIES.delhi;
  const factor = SCENARIO_FACTORS[scenario] ?? 1.0;

  if (factor === 1.0) {
    return {
      ...base,
      hourlyAqi: [...base.hourlyAqi],
      outlook7Day: [...base.outlook7Day],
      scenario
    };
  }

  const scaleVal = (val, min = 5) => Math.max(min, Math.round(val * factor));
  return {
    ...base,
    aqi: scaleVal(base.aqi, 15),
    pm25: scaleVal(base.pm25, 4),
    pm10: scaleVal(base.pm10, 8),
    no2: scaleVal(base.no2, 6),
    o3: scaleVal(base.o3, 12),
    hourlyAqi: base.hourlyAqi.map((v) => scaleVal(v, 12)),
    outlook7Day: base.outlook7Day.map((v) => scaleVal(v, 15)),
    scenario
  };
}

