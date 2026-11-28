/**
 * @module plan
 * @description Data-driven daily routine generator tailored to risk tier,
 * commute mode, household makeup, and cleanest/worst 2-hour windows.
 */
import { calculateWeeklyCommuteEmissions, calculateExposureIndex } from './impact.js';
/**
 * @typedef {Object} PlanBlock
 * @property {string} id
 * @property {string} timeRange
 * @property {string} title
 * @property {string} action
 * @property {string} why
 * @property {string} impactLine
 * @property {string} whyWorks
 * @property {'exposure'|'emissions'|'both'} impactTag
 */
const COMMUTE_LABELS = Object.freeze({
  walk:{en:'walking',hi:'पैदल'}, cycle:{en:'cycling',hi:'साइकिल'}, 'two-wheeler':{en:'two-wheeler',hi:'दोपहिया'},
  car:{en:'car',hi:'कार'}, 'auto-cab':{en:'auto/cab',hi:'ऑटो/कैब'}, bus:{en:'bus',hi:'बस'},
  'metro-train':{en:'metro/train',hi:'मेट्रो/ट्रेन'}, wfh:{en:'work from home',hi:'घर से काम'}
});
function pickRule(rules, tier, isHi) {
  const m = rules.find((r) => tier <= r.maxTier) || rules[rules.length - 1];
  return isHi ? m.hi : m.en;
}
function buildCommuteAction(tier, commute, label, isHi) {
  if (commute === 'wfh') return isHi ? 'घर से काम जारी रखें।' : 'Continue working from home.';
  const open = commute === 'walk' || commute === 'cycle' || commute === 'two-wheeler';
  if (tier <= 2) {
    return (commute === 'walk' || commute === 'cycle')
      ? (isHi ? `शून्य-उत्सर्जन ${label} जारी रखें।` : `Keep zero-emission ${label} commute.`)
      : (isHi ? 'मेट्रो, बस या कारपूल अपनाएं।' : 'Consider metro, bus, or carpool.');
  }
  if (tier === 3) {
    return open
      ? (isHi ? '20+ मि. में N95 पहनें या मेट्रो/बस लें।' : 'Wear N95 for 20+ min trips, or take metro/bus.')
      : (isHi ? 'AC रीसर्कुलेशन रखें व बाहर N95 पहनें।' : 'Use AC recirculation and N95 outdoors.');
  }
  if (tier === 4) {
    return open
      ? (isHi ? `${label} की जगह N95 संग मेट्रो/बस/कारपूल लें।` : `Replace ${label} with enclosed transit (metro/bus/carpool) plus N95.`)
      : (isHi ? 'बंद वाहन में रीसर्कुलेशन व N95 रखें।' : 'Enclosed transit with recirculation plus N95.');
  }
  return isHi ? 'गैर-ज़रूरी यात्रा टालें या WFH करें; बाहर N95 पहनें।' : 'Postpone non-essential trips or WFH; wear N95 if essential.';
}
/**
 * Generate an ordered 6-block daily routine with quantified impact lines.
 * @param {object} cityData
 * @param {object} profile
 * @param {object} riskInfo
 * @param {object} windows
 * @param {'en'|'hi'} [lang]
 * @returns {PlanBlock[]}
 */
export function generateDailyPlan(cityData, profile, riskInfo, windows, lang = 'en') {
  const isHi = lang === 'hi', tier = riskInfo.tier, aqi = cityData.aqi;
  const bestWin = windows.best.label, bestAvg = windows.best.avgAqi;
  const worstWin = windows.worst.label, worstAvg = windows.worst.avgAqi;
  const commute = profile.commuteMode || 'two-wheeler';
  const cLabel = (COMMUTE_LABELS[commute] || COMMUTE_LABELS['two-wheeler'])[isHi ? 'hi' : 'en'];
  const dist = Number(profile.commuteDistanceKm ?? 10);
  const hasKids = Number(profile.childrenUnder12 || 0) > 0, hasElders = Number(profile.elders65Plus || 0) > 0;
  const baseExp = calculateExposureIndex({ pm25: cityData.pm25, hoursOutdoors: 2, hoursIndoors: 22 });
  const pct = (opts) => {
    const v = calculateExposureIndex({ pm25: cityData.pm25, hoursOutdoors: 2, hoursIndoors: 22, ...opts });
    return baseExp > 0 ? Math.round(((baseExp - v) / baseExp) * 100) : 0;
  };
  const maskPct = pct({ maskType: 'n95' });
  const sealPct = pct({ hoursOutdoors: 1, hoursIndoors: 23, windowsSealed: true, hasPurifier: true, maskType: 'n95' });
  const metroSaved = Math.max(0, Number((calculateWeeklyCommuteEmissions(commute, dist, 5) - calculateWeeklyCommuteEmissions('metro-train', dist, 5)).toFixed(1)));
  return [
    { id: 'early-morning', timeRange: '06:00–08:30', title: isHi ? 'सुबह' : 'Early Morning',
      action: pickRule([
        { maxTier: 1, en: 'Open windows and enjoy a morning walk.', hi: 'खिड़कियां खोलें और सुबह टहलें।' },
        { maxTier: 2, en: `Shorten morning outdoor time; exercise at ${bestWin}.`, hi: `बाहर कम रहें; व्यायाम ${bestWin} पर करें।` },
        { maxTier: 3, en: 'Keep windows closed; exercise indoors.', hi: 'खिड़कियां बंद रखें; अंदर व्यायाम करें।' },
        { maxTier: 4, en: 'Stay indoors, windows closed; skip outdoor exercise.', hi: 'घर में रहें; बाहर व्यायाम न करें।' },
        { maxTier: 5, en: 'Emergency day: stay indoors, run clean room, check elders.', hi: 'आपात दिन: अंदर रहें, क्लीन रूम चलाएं, बुज़ुर्गों को देखें।' }
      ], tier, isHi),
      why: isHi ? `सुबह (${worstWin}) AQI ${worstAvg}, टियर ${tier} (${riskInfo.effectiveAqi})।` : `Peak (${worstWin}) avg AQI ${worstAvg} (Tier ${tier}, eff ${riskInfo.effectiveAqi}).`,
      impactLine: isHi ? `अनुमानित: ~${maskPct}% कम जोखिम।` : `Est: cuts daily PM2.5 ~${maskPct}%.`,
      whyWorks: isHi ? 'सुबह का इनवर्जन धुएं को नीचे रखता है।' : 'Morning inversions trap emissions near ground.',
      impactTag: 'exposure' },
    { id: 'commute', timeRange: '08:30–10:30', title: isHi ? 'यात्रा' : 'Commute',
      action: buildCommuteAction(tier, commute, cLabel, isHi),
      why: isHi ? `AQI ${aqi} (टियर ${tier}) पर वाहन चयन अहम है।` : `At AQI ${aqi} (Tier ${tier}), transport sets intake & CO2e.`,
      impactLine: isHi ? `अनुमानित: N95 ~${maskPct}% कम; मेट्रो ~${metroSaved} kg CO2e/सप्ताह।` : `Est: N95 ~${maskPct}% drop; metro saves ~${metroSaved} kg CO2e/wk.`,
      whyWorks: isHi ? 'N95 कण रोकता है, ट्रांज़िट CO2e घटाता है।' : 'N95 filters PM2.5 (0.2x); transit cuts per-person CO2e.',
      impactTag: 'both' },
    { id: 'midday', timeRange: '11:00–13:00', title: isHi ? 'दोपहर से पहले' : 'Midday',
      action: pickRule([
        { maxTier: 1, en: 'Great for outdoor play and ventilation.', hi: 'बाहर खेल व वेंटिलेशन का समय।' },
        { maxTier: 2, en: `Errands near ${bestWin}; run kitchen exhaust.`, hi: `${bestWin} में काम करें; एग्जॉस्ट चलाएं।` },
        { maxTier: 3, en: hasKids ? `Indoor school play; air out only in ${bestWin}.` : `Air out only in ${bestWin}; exercise indoors.`, hi: hasKids ? `स्कूल में इनडोर खेल; केवल ${bestWin} में हवा बदलें।` : `केवल ${bestWin} में खिड़की खोलें।` },
        { maxTier: 4, en: `Keep shut; 10m burst in ${bestWin} if stuffy.`, hi: `बंद रखें; ज़रूरी हो तो ${bestWin} में 10 मि. खोलें।` },
        { maxTier: 5, en: 'Stay indoors; cook with lids and exhaust.', hi: 'अंदर रहें; ढक्कन व एग्जॉस्ट संग पकाएं।' }
      ], tier, isHi),
      why: isHi ? `टियर ${tier} वेंटिलेशन को ${bestWin} से जोड़ता है।` : `Tier ${tier} aligns airing with ${bestWin}.`,
      impactLine: isHi ? 'अनुमानित: बंद खिड़कियों से प्रवेश 0.9x→0.6x।' : 'Est: closed windows cut infiltration 0.9x→0.6x.',
      whyWorks: isHi ? 'एग्जॉस्ट रसोई के धुएं को रोकता है।' : 'Exhaust and lids trap cooking fumes.',
      impactTag: 'exposure' },
    { id: 'afternoon', timeRange: bestWin, title: isHi ? 'दोपहर (साफ समय)' : 'Afternoon (Cleanest)',
      action: tier <= 2 ? (isHi ? `${bestWin} (AQI ${bestAvg}) में टहलें।` : `Walk during ${bestWin} (AQI ${bestAvg}).`)
        : tier === 3 ? (isHi ? `${bestWin} में मास्क संग ज़रूरी काम करें।` : `Quick errands with mask in ${bestWin}.`)
        : (isHi ? `${bestWin} में भी बाहर व्यायाम न करें।` : `Even in ${bestWin}, skip outdoor exercise.`),
      why: isHi ? `${bestWin} सबसे कम AQI (${bestAvg}) है।` : `${bestWin} has lowest AQI (${bestAvg}).`,
      impactLine: isHi ? `अनुमानित: पीक (${worstAvg}) से कम AQI (${bestAvg})।` : `Est: AQI ${bestAvg} vs peak ${worstAvg}.`,
      whyWorks: isHi ? 'दोपहर की धूप प्रदूषकों को फैलाती है।' : 'Afternoon sun mixes and dilutes smog.',
      impactTag: 'exposure' },
    { id: 'evening', timeRange: '17:30–20:30', title: isHi ? 'शाम' : 'Evening',
      action: pickRule([
        { maxTier: 1, en: 'Evening walk; keep exhaust on.', hi: 'शाम की सैर; एग्जॉस्ट चालू रखें।' },
        { maxTier: 2, en: 'Close windows at dusk; skip incense.', hi: 'शाम को बंद करें; अगरबत्ती न जलाएं।' },
        { maxTier: 5, en: 'Seal windows, damp-dust, start filter.', hi: 'खिड़कियां सील कर फिल्टर चलाएं।' }
      ], tier, isHi),
      why: isHi ? `शाम को हवा प्रदूषण रोकती है (AQI ${aqi})।` : `Cooling air traps smog (AQI ${aqi}).`,
      impactLine: isHi ? 'अनुमानित: भीतरी धुआं उछाल रुकता है।' : 'Est: avoids indoor smoke spikes.',
      whyWorks: isHi ? 'भीतरी धुआं बंद कमरों में रहता है।' : 'Indoor smoke lingers in sealed rooms.',
      impactTag: 'both' },
    { id: 'night', timeRange: '21:00–06:00', title: isHi ? 'रात व नींद' : 'Night & Sleep',
      action: pickRule([
        { maxTier: 1, en: 'Sleep with light ventilation.', hi: 'हल्के वेंटिलेशन संग सोएं।' },
        { maxTier: 2, en: 'Keep bedroom windows shut overnight.', hi: 'रात में खिड़कियां बंद रखें।' },
        { maxTier: 5, en: hasElders ? 'Run filter in clean room; check elders.' : 'Run HEPA/DIY filter in bedroom.', hi: hasElders ? 'क्लीन रूम में फिल्टर चलाएं; बुज़ुर्गों को देखें।' : 'बेडरूम में HEPA/DIY फिल्टर चलाएं।' }
      ], tier, isHi),
      why: isHi ? `रात का पीक ${worstWin} (${worstAvg}) तक रहता है।` : `Overnight inversion peaks at ${worstWin} (${worstAvg}).`,
      impactLine: isHi ? `अनुमानित: फिल्टर से ~${sealPct}% कम जोखिम।` : `Est: clean room + filter cuts 24-hr intake ~${sealPct}%.`,
      whyWorks: isHi ? 'फिल्टर नींद के 8 घंटे सुरक्षित रखता है।' : 'One filtered bedroom protects 8+ sleeping hours.',
      impactTag: 'exposure' }
  ];
}
