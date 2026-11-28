/**
 * @module cities
 * @description Simulated late-November winter smog city dataset (US EPA AQI scale).
 */
/** @typedef {'delhi'|'ghaziabad'|'lucknow'|'kolkata'|'mumbai'|'pune'|'bengaluru'} CityId */
/** @typedef {'severe'|'moderate'|'clean'} ScenarioId */
/**
 * @typedef {Object} CityData
 * @property {CityId} id
 * @property {string} nameEn
 * @property {string} nameHi
 * @property {number} aqi
 * @property {number} pm25
 * @property {number} pm10
 * @property {number} no2
 * @property {number} o3
 * @property {number} tempC
 * @property {number} humidity
 * @property {number} windKmh
 * @property {string} dominantPollutant
 * @property {number[]} hourlyAqi
 * @property {number[]} outlook7Day
 * @property {string} driversEn
 * @property {string} driversHi
 * @property {string} cityActionEn
 * @property {string} cityActionHi
 * @property {ScenarioId} [scenario]
 */
export const DEMO_DATE_LABEL = 'Late November (Simulated Winter Smog Season)';
const RAW_CITIES = [
  ['delhi','Delhi','दिल्ली',312,262,348,68,34,16,64,5,'PM2.5',
    [345,352,348,340,336,342,355,360,340,310,275,245,218,198,192,204,228,260,292,315,328,338,344,349],[312,298,325,286,264,290,305],
    'Calm winter winds, inversions, dense traffic, construction dust & regional biomass smoke.',
    'शांत हवा, इनवर्जन, घना ट्रैफिक, निर्माण धूल व क्षेत्रीय बायोमास धुआं।',
    'Prefer Metro/WFH over two-wheelers; seal bedroom drafts before dusk.',
    'दोपहिया की बजाय मेट्रो/WFH चुनें; शाम से पहले बेडरूम सील करें।'],
  ['ghaziabad','Ghaziabad','गाजियाबाद',287,236,318,62,31,16,66,4,'PM2.5',
    [318,322,315,308,302,310,324,328,305,278,248,222,196,182,178,189,212,240,268,289,302,311,316,320],[287,274,296,262,248,270,282],
    'Industrial corridor emissions, freight traffic, road dust & overnight NCR inversion.',
    'औद्योगिक धुआं, भारी ट्रैफिक, सड़क धूल व रात का NCR इनवर्जन।',
    'Avoid highway walks in morning rush; report open waste burning.',
    'सुबह मुख्य मार्ग की सैर टालें; कचरा जलाने की रिपोर्ट करें।'],
  ['lucknow','Lucknow','लखनऊ',241,191,254,49,29,17,68,6,'PM2.5',
    [268,272,265,258,252,260,274,278,254,232,206,184,165,152,148,158,178,204,228,246,256,262,266,269],[241,228,215,234,248,222,210],
    'Cool nights, evening leaf/waste burning, cooking smoke & slow urban traffic.',
    'ठंडी रातें, शाम को पत्ते/कचरा जलाना, रसोई धुआं व धीमा ट्रैफिक।',
    'Back RWA no-burn pledges for guards and damp-mop indoor floors.',
    'गार्डों के लिए नो-बर्न संकल्प अपनाएं और गीला पोंछा लगाएं।'],
  ['kolkata','Kolkata','कोलकाता',168,89,142,46,38,22,72,8,'PM2.5',
    [188,192,186,180,176,182,194,196,178,162,145,132,118,110,108,116,130,148,164,174,180,184,187,189],[168,159,174,162,151,144,156],
    'Winter humidity, diesel exhaust, arterial congestion & local solid-fuel heating.',
    'सर्दियों की नमी, डीज़ल धुआं, ट्रैफिक जाम व स्थानीय कोयला/बायोमास।',
    'Use metro/ferry corridors and ventilate in dry midday hours.',
    'मेट्रो का उपयोग करें और दोपहर में नमी संतुलित रखें।'],
  ['mumbai','Mumbai','मुंबई',132,48,112,41,44,27,69,12,'PM10',
    [146,149,144,138,134,140,151,154,140,128,116,106,96,89,86,92,104,118,130,138,142,145,147,148],[132,126,118,124,136,129,115],
    'Construction dust (PM10), coastal humidity slowing dispersion & arterial traffic.',
    'निर्माण धूल (PM10), तटीय नमी व मुख्य सड़कों का ट्रैफिक।',
    'Avoid dust near construction sites; use suburban rail/metro or AC recirculation.',
    'निर्माण स्थलों के पास बचें; लोकल ट्रेन/मेट्रो चुनें।'],
  ['pune','Pune','पुणे',96,34,78,31,42,24,54,11,'PM10',
    [108,110,106,102,99,104,112,114,102,92,84,76,68,63,61,66,74,85,94,101,104,106,107,109],[96,91,84,88,94,89,82],
    'Two-wheeler/car corridors, peri-urban construction dust & cool valley mornings.',
    'दोपहिया/कार ट्रैफिक, निर्माण धूल व ठंडी सुबह।',
    'Shift morning jogs to afternoon; carpool or bus on IT routes.',
    'दौड़ दोपहर में रखें; ऑफिस मार्ग पर कारपूल चुनें।'],
  ['bengaluru','Bengaluru','बेंगलुरु',48,12,36,22,35,23,58,14,'PM10',
    [54,56,53,51,49,52,58,60,52,46,41,37,34,31,30,33,38,43,47,50,52,53,54,55],[48,45,42,47,51,46,43],
    'Localized traffic bottlenecks & road dust; brisk winds keep AQI cleaner.',
    'स्थानीय ट्रैफिक व धूल; तेज़ हवाएं हवा को साफ रखती हैं।',
    'Keep up active commutes and metro trips to maintain Good air.',
    'अच्छी हवा के लिए पैदल, साइकिल व मेट्रो जारी रखें।']
];
/** @type {Record<CityId, CityData>} */
export const CITIES = Object.fromEntries(RAW_CITIES.map(([id,nameEn,nameHi,aqi,pm25,pm10,no2,o3,tempC,humidity,windKmh,dominantPollutant,hourlyAqi,outlook7Day,driversEn,driversHi,cityActionEn,cityActionHi]) => [
  id, { id, nameEn, nameHi, aqi, pm25, pm10, no2, o3, tempC, humidity, windKmh, dominantPollutant, hourlyAqi, outlook7Day, driversEn, driversHi, cityActionEn, cityActionHi }
]));
export const CITY_IDS = /** @type {CityId[]} */ (Object.keys(CITIES));
const SCENARIO_FACTORS = Object.freeze({ severe: 1.0, moderate: 0.28, clean: 0.12 });
/**
 * Return simulated city data scaled by scenario ('severe' | 'moderate' | 'clean').
 * @param {CityId} cityId
 * @param {ScenarioId} [scenario]
 * @returns {CityData}
 */
export function getCityData(cityId, scenario = 'severe') {
  const base = CITIES[cityId] || CITIES.delhi;
  const factor = SCENARIO_FACTORS[scenario] ?? 1.0;
  if (factor === 1.0) return { ...base, hourlyAqi: [...base.hourlyAqi], outlook7Day: [...base.outlook7Day], scenario };
  const s = (v, min = 5) => Math.max(min, Math.round(v * factor));
  return { ...base, aqi: s(base.aqi, 15), pm25: s(base.pm25, 4), pm10: s(base.pm10, 8), no2: s(base.no2, 6), o3: s(base.o3, 12), hourlyAqi: base.hourlyAqi.map((v) => s(v, 12)), outlook7Day: base.outlook7Day.map((v) => s(v, 15)), scenario };
}
