/**
 * Pre-built fictional family and community personas + sample week log.
 * No real personal data or addresses.
 */

export const PERSONAS = [
  {
    id: 'sharma-delhi',
    nameEn: 'Sharma Family (Delhi)',
    nameHi: 'शर्मा परिवार (दिल्ली)',
    summaryEn: '2 adults, 1 child (7), 1 elder (72, COPD) · Two-wheeler · LPG · Low budget',
    summaryHi: '2 वयस्क, 1 बच्चा (7), 1 बुज़ुर्ग (72, COPD) · दोपहिया · LPG · कम बजट',
    profile: {
      city: 'delhi',
      childrenUnder12: 1,
      adults: 2,
      elders65Plus: 1,
      asthmaOrCopd: true,
      heartCondition: false,
      pregnancy: false,
      commuteMode: 'two-wheeler',
      commuteDistanceKm: 12,
      cookingFuel: 'lpg',
      hasPurifier: false,
      hasExhaustFan: true,
      windowsLeak: true,
      exerciseHabit: 'light-walk',
      budget: 'low',
      mode: 'family',
      language: 'en'
    }
  },
  {
    id: 'iyer-mumbai',
    nameEn: 'Iyer Household (Mumbai)',
    nameHi: 'अय्यर परिवार (मुंबई)',
    summaryEn: '2 adults, 1 toddler, pregnancy · Car · Induction · 1 purifier · Medium budget',
    summaryHi: '2 वयस्क, 1 छोटा बच्चा, गर्भावस्था · कार · इंडक्शन · 1 प्यूरीफायर · मध्यम बजट',
    profile: {
      city: 'mumbai',
      childrenUnder12: 1,
      adults: 2,
      elders65Plus: 0,
      asthmaOrCopd: false,
      heartCondition: false,
      pregnancy: true,
      commuteMode: 'car',
      commuteDistanceKm: 18,
      cookingFuel: 'induction',
      hasPurifier: true,
      hasExhaustFan: true,
      windowsLeak: false,
      exerciseHabit: 'light-walk',
      budget: 'medium',
      mode: 'family',
      language: 'en'
    }
  },
  {
    id: 'rwa-lucknow',
    nameEn: 'Neighbourhood RWA (Lucknow)',
    nameHi: 'मोहल्ला RWA (लखनऊ)',
    summaryEn: 'Community mode (120 households) · Waste-burning prevention, carpools & clean-air room',
    summaryHi: 'सामुदायिक मोड (120 घर) · कचरा जलाना रोकना, कारपूल और साझा स्वच्छ-हवा कक्ष',
    profile: {
      city: 'lucknow',
      childrenUnder12: 1,
      adults: 2,
      elders65Plus: 1,
      asthmaOrCopd: false,
      heartCondition: false,
      pregnancy: false,
      commuteMode: 'car',
      commuteDistanceKm: 10,
      cookingFuel: 'png',
      hasPurifier: false,
      hasExhaustFan: true,
      windowsLeak: true,
      exerciseHabit: 'light-walk',
      budget: 'low',
      mode: 'community',
      language: 'en'
    }
  }
];

/**
 * Sample pre-seeded week of actions so Impact charts are populated on first load.
 * Each day records whether key protective/low-emission habits were followed.
 */
export const DEFAULT_WEEK_LOG = [
  { day: 'Mon', closedWindows: true, maskUsed: true, cleanRoom: false, lowEmissionCommute: true, noSmokeIndoors: true },
  { day: 'Tue', closedWindows: true, maskUsed: true, cleanRoom: true, lowEmissionCommute: true, noSmokeIndoors: true },
  { day: 'Wed', closedWindows: true, maskUsed: false, cleanRoom: true, lowEmissionCommute: false, noSmokeIndoors: true },
  { day: 'Thu', closedWindows: true, maskUsed: true, cleanRoom: true, lowEmissionCommute: true, noSmokeIndoors: true },
  { day: 'Fri', closedWindows: false, maskUsed: true, cleanRoom: false, lowEmissionCommute: true, noSmokeIndoors: true },
  { day: 'Sat', closedWindows: true, maskUsed: true, cleanRoom: true, lowEmissionCommute: true, noSmokeIndoors: false },
  { day: 'Sun', closedWindows: true, maskUsed: true, cleanRoom: true, lowEmissionCommute: true, noSmokeIndoors: true }
];

