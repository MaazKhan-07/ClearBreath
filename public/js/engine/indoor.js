/**
 * @module indoor
 * @description Ranked indoor air quality recommendations.
 */

import { calculateExposureIndex } from './impact.js';

/**
 * @typedef {Object} Hack
 * @property {string} id
 * @property {string} title
 * @property {string[]} steps
 * @property {'low'|'medium'|'high'} costLevel
 * @property {'low'|'medium'|'high'} effortLevel
 * @property {'low'|'medium'|'high'} expectedEffect
 * @property {string} evidenceNote
 * @property {string} impactLine
 * @property {string} whyWorks
 * @property {number} score
 */

const COST_SCORE   = Object.freeze({ low: 1, medium: 2, high: 3 });
const EFFECT_SCORE = Object.freeze({ low: 1, medium: 2, high: 3 });

const HACKS = [
  ['seal-drafts','low','low',c=>c.windowsLeak?'high':'medium',c=>c.windowsLeak?1.5:0.7,
    'Seal window & door drafts','दरवाज़ों-खिड़कियों की दरारें सील करें',
    ()=>['Add foam strips to frames.','Block door gaps with towel/sweep.','Latch windows before dusk.'],
    ()=>['फ्रेम पर फोम स्ट्रिप लगाएं।','दरवाजे के नीचे तौलिया रखें।','शाम से पहले बंद करें।'],
    'Fewer leaks cut PM2.5 entry.','दरारें बंद करने से PM2.5 कम आता है।',
    c=>`Est: lowers infiltration 0.9x→0.6x (~${c.sealPct}% drop).`,c=>`अनुमानित: प्रवेश 0.9x→0.6x (~${c.sealPct}% कम)।`],
  ['window-timing','low','low',c=>c.tier>=2?'high':'medium',c=>c.tier>=2?1.4:0.8,
    'Time windows around peaks','पीक में खिड़कियां बंद रखें',
    c=>[`Shut windows in ${c.worst}.`,c.tier>=3?`Air out 10m in ${c.best} if stuffy.`:`Ventilate in ${c.best}.`],
    c=>[`${c.worst} में बंद रखें।`,c.tier>=3?`${c.best} में 10 मि. हवा बदलें।`:`${c.best} में खोलें।`],
    'Afternoon mixing gives lowest AQI.','दोपहर में AQI सबसे कम होता है।',
    c=>`Est: avoids peak smog (${c.worst}).`,c=>`अनुमानित: पीक (${c.worst}) से बचाव।`],
  ['diy-box-fan','low','medium',()=>'high',c=>!c.hasPurifier&&c.budget==='low'?1.6:!c.hasPurifier?1.0:0.4,
    'DIY box fan + MERV 13 filter','DIY बॉक्स-फैन + MERV 13',
    ()=>['Tape MERV 13+ filter to box fan intake.','Run in one closed bedroom.'],
    ()=>['बॉक्स फैन पर MERV 13+ टेप करें।','बंद बेडरूम में चलाएं।'],
    'Low-cost Corsi-Rosenthal air cleaning.','कम खर्च में PM2.5 घटाता है।',
    c=>`Est: cuts room PM2.5 ~60% (~${c.purPct}% drop).`,c=>`अनुमानित: कमरे में ~60% कम (~${c.purPct}% लाभ)।`],
  ['hepa-purifier','high','low',()=>'high',c=>c.hasPurifier||c.budget!=='low'?1.3:0.6,
    'True HEPA purifier (room CADR)','ट्रू HEPA प्यूरीफायर (CADR)',
    ()=>['Match CADR to 3–4x room volume.','Keep door shut; clean pre-filter.'],
    ()=>['3–4x CADR वाला HEPA चुनें।','दरवाज़ा बंद रखें; प्री-फिल्टर साफ करें।'],
    'True HEPA lowers indoor PM2.5.','HEPA बंद कमरे में कण कम करता है।',
    c=>`Est: 0.4x room PM2.5 (~${c.purPct}% drop).`,c=>`अनुमानित: 0.4x PM2.5 (~${c.purPct}% कमी)।`],
  ['clean-room','low','low',()=>'high',c=>c.tier>=3?1.4:0.9,
    'Create one clean room (bedroom)','एक क्लीन रूम (बेडरूम) बनाएं',
    ()=>['Pick inner bedroom, seal gaps, run filter.','Rest kids & elders here in peaks.'],
    ()=>['भीतरी कमरा सील कर फिल्टर चलाएं।','बच्चों व बुज़ुर्गों को यहीं रखें।'],
    'Filtering one room beats whole-home dilution.','एक कमरा साफ रखना अधिक प्रभावी है।',
    c=>`Est: protects sleep (~${c.purPct}% drop).`,c=>`अनुमानित: नींद में ~${c.purPct}% कम जोखिम।`],
  ['kitchen-clean','low','low',c=>c.cookingFuel==='biomass'?'high':'medium',c=>c.cookingFuel==='biomass'?1.5:1.0,
    'Cut indoor cooking smoke','रसोई में धुआं कम करें',
    c=>[c.hasExhaustFan?'Run exhaust while cooking.':'Ventilate kitchen.', 'Use lids; skip peak frying.', c.cookingFuel==='biomass'?'Switch wood to LPG/PNG/induction.':'Use pressure cooker/induction.'],
    c=>[c.hasExhaustFan?'एग्जॉस्ट चलाएं।':'हवा निकासी रखें।','ढक्कन लगाएं; तलना टालें।',c.cookingFuel==='biomass'?'LPG/PNG/इंडक्शन अपनाएं।':'प्रेशर कुकर चुनें।'],
    'Cooking fumes spike indoor PM2.5.','खाना पकाने से PM2.5 बढ़ता है।',
    ()=>'Est: prevents kitchen PM2.5/NO2 spikes.',()=>'अनुमानित: रसोई उछाल रोकता है।'],
  ['no-indoor-burn','low','low',()=>'medium',()=>1.2,
    'Skip incense, coils & candles','अगरबत्ती, कॉइल न जलाएं',
    ()=>['Pause incense/candles on smog days.','Use bed nets instead of coils.'],
    ()=>['अगरबत्ती/मोमबत्ती बंद रखें।','मच्छरदानी उपयोग करें।'],
    'Indoor burning adds fine smoke.','बंद कमरे में धुआं PM2.5 बढ़ाता है।',
    ()=>'Est: smoke-free home (+15 Score).',()=>'अनुमानित: धुआं-मुक्त घर (+15 स्कोर)।'],
  ['damp-mop','low','low',()=>'medium',()=>1.1,
    'Damp-mop instead of sweeping','झाड़ू की जगह गीला पोंछा',
    ()=>['Damp-mop floors & wipe sills.','Leave shoes at door.'],
    ()=>['गीला पोंछा लगाएं।','जूते बाहर उतारें।'],
    'Wet cleaning stops dust resuspension.','गीली सफाई से धूल नहीं उड़ती।',
    ()=>'Est: traps settled PM10/PM2.5 dust.',()=>'अनुमानित: जमी धूल रुकती है।'],
  ['mask-fit','low','low',()=>'high',c=>c.tier>=2?1.3:0.7,
    'Fitted N95 / FFP2 masks','सही फिट N95 / FFP2 मास्क',
    ()=>['Pick N95/FFP2 over cloth.','Pinch nose wire; use child N95s.'],
    ()=>['कपड़े की जगह N95 चुनें।','नाक क्लिप दबाएं; बच्चों का साइज लें।'],
    'Sealed N95 beats cloth masks.','फिट N95 कपड़े से बेहतर है।',
    c=>`Est: 0.2x outdoor intake (~${c.maskPct}% drop).`,c=>`अनुमानित: 0.2x बाहरी जोखिम (~${c.maskPct}% कमी)।`],
  ['humidity-balance','low','low',()=>'low',()=>0.9,
    'Keep humidity 40%–60%','नमी 40%–60% रखें',
    c=>[c.humidity<40?'Set water bowl for dry air.':'Vent steam under 60%.'],
    c=>[c.humidity<40?'पानी का कटोरा रखें।':'भाप बाहर निकालें।'],
    'Balanced humidity aids airways.','संतुलित नमी श्वसन में मदद करती है।',
    ()=>'Est: supports airway comfort.',()=>'अनुमानित: श्वसन को आराम।'],
  ['avoid-ozone','low','low',()=>'medium',()=>0.85,
    'Avoid ozone "air purifiers"','ओजोन प्यूरीफायर से बचें',
    ()=>['Avoid ozone/ionizer devices.','Use mechanical HEPA/MERV 13.'],
    ()=>['ओजोन/आयोनाइज़र बंद रखें।','केवल HEPA/MERV 13 अपनाएं।'],
    'Ozone irritates lungs.','ओजोन फेफड़ों में जलन करता है।',
    ()=>'Est: prevents ozone irritation.',()=>'अनुमानित: ओजोन जलन से बचाव।'],
  ['plants-myth','low','low',()=>'low',()=>0.8,
    'Myth: plants do not clean smog','तथ्य: पौधे स्मॉग साफ नहीं करते',
    ()=>['Plants alone do not meaningfully remove PM2.5 at home scale—use HEPA/MERV 13.','Avoid overwatering pots.'],
    ()=>['पौधे घर पर PM2.5 साफ नहीं करते—फिल्टर अपनाएं।','गमलों में कम पानी दें।'],
    'Plants remove negligible PM2.5 indoors.','पौधे कमरे की हवा साफ नहीं करते।',
    ()=>'Est: focuses budget on real filters.',()=>'अनुमानित: बजट का सही उपयोग।']
];

/**
 * Generate ranked indoor air hacks filtered and scored for the user's profile.
 * @param {object} profile
 * @param {object} riskInfo
 * @param {object} windows
 * @param {object} cityData
 * @param {'en'|'hi'} [lang]
 * @returns {Hack[]}
 */
export function getIndoorRecommendations(profile, riskInfo, windows, cityData, lang = 'en') {
  const isHi = lang === 'hi';
  const pm25 = Number(cityData?.pm25 ?? 100);
  const base = calculateExposureIndex({ pm25, hoursOutdoors: 2, hoursIndoors: 22 });
  const pct = (opts) => {
    const v = calculateExposureIndex({ pm25, hoursOutdoors: 2, hoursIndoors: 22, ...opts });
    return base > 0 ? Math.max(0, Math.round(((base - v) / base) * 100)) : 0;
  };
  const ctx = {
    tier: riskInfo.tier, budget: profile.budget || 'low',
    hasPurifier: Boolean(profile.hasPurifier), windowsLeak: Boolean(profile.windowsLeak),
    hasExhaustFan: Boolean(profile.hasExhaustFan), cookingFuel: profile.cookingFuel || 'lpg',
    humidity: Number(cityData?.humidity ?? 55), best: windows.best.label, worst: windows.worst.label,
    sealPct: pct({ windowsSealed: true }), purPct: pct({ windowsSealed: true, hasPurifier: true }), maskPct: pct({ maskType: 'n95' })
  };

  return HACKS.map(([id, cost, effort, eff, app, tEn, tHi, sEn, sHi, nEn, nHi, iEn, iHi]) => {
    const expectedEffect = eff(ctx);
    const score = Number(((EFFECT_SCORE[expectedEffect] * app(ctx)) / COST_SCORE[cost]).toFixed(3));
    const note = isHi ? nHi : nEn;
    return {
      id, title: isHi ? tHi : tEn, steps: isHi ? sHi(ctx) : sEn(ctx),
      costLevel: cost, effortLevel: effort, expectedEffect,
      evidenceNote: note, impactLine: isHi ? iHi(ctx) : iEn(ctx), whyWorks: note, score
    };
  }).sort((a, b) => (b.score !== a.score ? b.score - a.score : a.title.localeCompare(b.title)));
}
