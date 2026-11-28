/**
 * @module personas
 * @description Pre-built fictional family & community personas + sample week log.
 */
export const PERSONAS = [
  {
    id: 'sharma-delhi', nameEn: 'Sharma Family (Delhi)', nameHi: 'शर्मा परिवार (दिल्ली)',
    summaryEn: '2 adults, 1 child (7), 1 elder (72, COPD) · Two-wheeler · LPG · Low budget',
    summaryHi: '2 वयस्क, 1 बच्चा (7), 1 बुज़ुर्ग (72, COPD) · दोपहिया · LPG · कम बजट',
    profile: { city: 'delhi', childrenUnder12: 1, adults: 2, elders65Plus: 1, asthmaOrCopd: true, heartCondition: false, pregnancy: false, commuteMode: 'two-wheeler', commuteDistanceKm: 12, cookingFuel: 'lpg', hasPurifier: false, hasExhaustFan: true, windowsLeak: true, exerciseHabit: 'light-walk', budget: 'low', mode: 'family', language: 'en' }
  },
  {
    id: 'iyer-mumbai', nameEn: 'Iyer Household (Mumbai)', nameHi: 'अय्यर परिवार (मुंबई)',
    summaryEn: '2 adults, 1 toddler, pregnancy · Car · Induction · 1 purifier · Medium budget',
    summaryHi: '2 वयस्क, 1 बच्चा, गर्भावस्था · कार · इंडक्शन · 1 प्यूरीफायर · मध्यम बजट',
    profile: { city: 'mumbai', childrenUnder12: 1, adults: 2, elders65Plus: 0, asthmaOrCopd: false, heartCondition: false, pregnancy: true, commuteMode: 'car', commuteDistanceKm: 18, cookingFuel: 'induction', hasPurifier: true, hasExhaustFan: true, windowsLeak: false, exerciseHabit: 'light-walk', budget: 'medium', mode: 'family', language: 'en' }
  },
  {
    id: 'rwa-lucknow', nameEn: 'Neighbourhood RWA (Lucknow)', nameHi: 'मोहल्ला RWA (लखनऊ)',
    summaryEn: 'Community mode (120 households) · Waste-burning prevention, carpools & clean room',
    summaryHi: 'सामुदायिक मोड (120 घर) · कचरा जलाना रोकना, कारपूल और साझा कक्ष',
    profile: { city: 'lucknow', childrenUnder12: 1, adults: 2, elders65Plus: 1, asthmaOrCopd: false, heartCondition: false, pregnancy: false, commuteMode: 'car', commuteDistanceKm: 10, cookingFuel: 'png', hasPurifier: false, hasExhaustFan: true, windowsLeak: true, exerciseHabit: 'light-walk', budget: 'low', mode: 'community', language: 'en' }
  }
];
export const DEFAULT_WEEK_LOG = [
  ['Mon',1,1,0,1,1], ['Tue',1,1,1,1,1], ['Wed',1,0,1,0,1], ['Thu',1,1,1,1,1], ['Fri',0,1,0,1,1], ['Sat',1,1,1,1,0], ['Sun',1,1,1,1,1]
].map(([day, w, m, c, l, n]) => ({ day, closedWindows: !!w, maskUsed: !!m, cleanRoom: !!c, lowEmissionCommute: !!l, noSmokeIndoors: !!n }));
