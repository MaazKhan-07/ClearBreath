/**
 * @module swaps
 * @description Sustainable commute, cooking, and community alternatives.
 */

import { calculateWeeklyCommuteEmissions } from './impact.js';

/**
 * @typedef {Object} Swap
 * @property {string} id
 * @property {'commute'|'cooking'|'household'|'community'} category
 * @property {boolean} isCommunity
 * @property {string} title
 * @property {string} description
 * @property {number} co2eSavedKgPerWeek
 * @property {'low'|'medium'|'high'} costLevel
 * @property {string} exposureBenefit
 * @property {string} impactLine
 * @property {string} whyWorks
 * @property {number} rankScore
 */

/**
 * Generate tailored sustainable alternatives for commute, cooking, and community.
 * @param {object} profile
 * @param {object} riskInfo
 * @param {'en'|'hi'} [lang]
 * @returns {Swap[]}
 */
export function getSustainableSwaps(profile, riskInfo, lang = 'en') {
  const isHi = lang === 'hi';
  const dist = Number(profile.commuteDistanceKm ?? 10);
  const commute = profile.commuteMode || 'two-wheeler';
  const fuel = profile.cookingFuel || 'lpg';
  const mode = profile.mode || 'family';
  const swaps = [];

  const curCo2 = calculateWeeklyCommuteEmissions(commute, dist, 5);
  if (commute === 'car' || commute === 'auto-cab' || commute === 'two-wheeler') {
    const mSaved = Number(Math.max(0.5, curCo2 - calculateWeeklyCommuteEmissions('metro-train', dist, 5)).toFixed(1));
    swaps.push({
      id: 'swap-metro', category: 'commute', isCommunity: false, costLevel: 'low',
      title: isHi ? 'मेट्रो या इलेक्ट्रिक बस' : 'Switch to metro or electric bus',
      description: isHi ? 'सार्वजनिक परिवहन धुआं व उत्सर्जन घटाता है।' : 'Public transit cuts tailpipe PM2.5 and NO2.',
      co2eSavedKgPerWeek: mSaved,
      exposureBenefit: isHi ? 'बंद कोच + N95 से सुरक्षा।' : 'Enclosed transit + N95 shields better.',
      impactLine: isHi ? `अनुमानित: ~${mSaved} kg CO2e/सप्ताह बचत।` : `Est: saves ~${mSaved} kg CO2e/wk + lower roadside intake.`,
      whyWorks: isHi ? 'मेट्रो कार से बहुत कम उत्सर्जन करती है।' : 'Metro emits ~0.03 vs solo car 0.17 kg/p-km.',
      rankScore: mSaved + (riskInfo.tier >= 3 ? 15 : 5)
    });
    if (commute === 'car') {
      const pSaved = Number(Math.max(0.5, curCo2 - calculateWeeklyCommuteEmissions('carpool', dist, 5, 3)).toFixed(1));
      swaps.push({
        id: 'swap-carpool', category: 'commute', isCommunity: false, costLevel: 'low',
        title: isHi ? '3-व्यक्ति कारपूल' : 'Share a 3-person carpool',
        description: isHi ? 'पड़ोसियों संग कार साझा करें।' : 'Sharing one car cuts per-person fuel.',
        co2eSavedKgPerWeek: pSaved, exposureBenefit: isHi ? 'बंद केबिन सुरक्षा।' : 'Enclosed cabin with recirculation.',
        impactLine: isHi ? `अनुमानित: ~${pSaved} kg CO2e/सप्ताह बचत।` : `Est: saves ~${pSaved} kg CO2e/wk.`,
        whyWorks: isHi ? 'कारपूल उत्सर्जन को यात्रियों में बांटता है।' : 'Divides vehicle CO2e across occupants.',
        rankScore: pSaved + 8
      });
    }
  } else if (commute === 'walk' || commute === 'cycle') {
    swaps.push({
      id: 'swap-active-safe', category: 'commute', isCommunity: false, costLevel: 'low',
      title: isHi ? (riskInfo.tier >= 3 ? 'टियर 3+ पर N95 संग मेट्रो' : 'पैदल/साइकिल जारी रखें') : (riskInfo.tier >= 3 ? 'Use metro/bus + N95 on Tier 3+' : 'Keep zero-emission walk/cycle'),
      description: isHi ? 'शून्य उत्सर्जन; गंभीर स्मॉग में बंद वाहन।' : 'Zero emissions; enclosed transit on Tier 3+.',
      co2eSavedKgPerWeek: 0, exposureBenefit: isHi ? 'कणों से बचाव।' : 'Prevents heavy roadside breathing.',
      impactLine: isHi ? 'अनुमानित: 0 उत्सर्जन + सुरक्षा।' : 'Est: 0 kg CO2e + Tier 3+ protection.',
      whyWorks: isHi ? 'तेज़ सांस में अधिक कण अंदर जाते हैं।' : 'Exertion increases particle intake.',
      rankScore: 10
    });
  }

  swaps.push(fuel === 'biomass' ? {
    id: 'swap-clean-cooking', category: 'cooking', isCommunity: false, costLevel: 'medium',
    title: isHi ? 'लकड़ी से LPG/PNG/इंडक्शन' : 'Switch biomass to LPG/PNG/induction',
    description: isHi ? 'ठोस ईंधन भारी धुआं फैलाता है।' : 'Removes the largest indoor PM2.5 source.',
    co2eSavedKgPerWeek: 12.5, exposureBenefit: isHi ? 'रसोई PM2.5 में कमी।' : 'Cuts kitchen smoke sharply.',
    impactLine: isHi ? 'अनुमानित: ~12.5 kg CO2e/सप्ताह बचत।' : 'Est: saves ~12.5 kg CO2e/wk.',
    whyWorks: isHi ? 'ठोस ईंधन से भारी PM2.5 निकलता है।' : 'Solid fuel emits dense indoor PM2.5.',
    rankScore: 28
  } : {
    id: 'swap-induction', category: 'cooking', isCommunity: false, costLevel: 'medium',
    title: isHi ? 'इंडक्शन या प्रेशर कुकर' : 'Use induction or pressure cooking',
    description: isHi ? 'भीतरी NO2 व धुआं घटता है।' : 'Cuts indoor NO2 and burner time.',
    co2eSavedKgPerWeek: 2.8, exposureBenefit: isHi ? 'कम भीतरी NO2।' : 'Reduces indoor NO2.',
    impactLine: isHi ? 'अनुमानित: ~2.8 kg CO2e/सप्ताह बचत।' : 'Est: saves ~2.8 kg CO2e/wk.',
    whyWorks: isHi ? 'बिना दहन के पकाता है।' : 'Heats without indoor combustion.',
    rankScore: 6
  });

  swaps.push({
    id: 'swap-no-burn-home', category: 'household', isCommunity: false, costLevel: 'low',
    title: isHi ? 'पत्तों की कम्पोस्टिंग करें' : 'Compost leaves instead of burning',
    description: isHi ? 'पत्ते जलाने से PM2.5 बढ़ता है।' : 'Open leaf burning creates dense smoke.',
    co2eSavedKgPerWeek: 4.0, exposureBenefit: isHi ? 'शाम के धुएं से बचाव।' : 'Prevents local smoke plumes.',
    impactLine: isHi ? 'अनुमानित: ~4.0 kg CO2e/सप्ताह बचत।' : 'Est: saves ~4.0 kg CO2e/wk.',
    whyWorks: isHi ? 'पत्ते जलने से सूक्ष्म धुआं निकलता है।' : 'Smouldering leaves emit fine smoke.',
    rankScore: 9
  });

  const comm = [
    ['comm-carpool',18,'low','Organised RWA carpools','RWA कारपूल','Share school/office rides.','साझा सवारी चलाएं।','Cuts idling.','धुआं घटता है।'],
    ['comm-report-burning',15,'low','Report open burning','कचरा जलाने की रिपोर्ट','Log burning on helplines.','हेल्पलाइन पर सूचना दें।','Stops toxic smoke.','धुआं रुकता है।'],
    ['comm-no-burn-pledge',14,'low','No-burn pledge for guards','गार्ड नो-बर्न संकल्प','Provide coats & heaters.','गर्म जैकेट व हीटर दें।','Ends gate bonfires.','गेट धुआं बंद।'],
    ['comm-no-firecrackers',10,'low','Zero-firecracker pledge','पटाखा-मुक्त संकल्प','Use lights & music.','रोशनी व संगीत चुनें।','Stops PM2.5 spikes.','उछाल रुकते हैं।'],
    ['comm-shared-room',2,'medium','Shared RWA clean room','साझा क्लीन-एयर रूम','HEPA/DIY in hall room.','हॉल में फिल्टर चलाएं।','Daytime relief.','साफ हवा मिलती है।'],
    ['comm-bulk-n95',0.5,'low','Bulk N95 purchase','थोक N95 खरीद','Lower cost for staff.','स्टाफ को सस्ते मास्क।','Protects workers.','कर्मियों की सुरक्षा।'],
    ['comm-green-buffer',3,'medium','Dust & native tree drive','धूल व पेड़ अभियान','Pave verges & plant trees.','पटरी ढकें व पेड़ लगाएं।','Cuts PM10 dust.','PM10 धूल कम।'],
    ['comm-check-elders',1.5,'low','Elder check-in buddy list','बुज़ुर्ग देखभाल सूची','Deliver groceries on Tier 4–5.','टियर 4–5 पर मदद।','Keeps elders indoors.','बुज़ुर्ग सुरक्षित।']
  ].map(([id, co2, cost, tEn, tHi, dEn, dHi, bEn, bHi]) => ({
    id, category: 'community', isCommunity: true, costLevel: cost,
    title: isHi ? tHi : tEn, description: isHi ? dHi : dEn,
    co2eSavedKgPerWeek: co2, exposureBenefit: isHi ? bHi : bEn,
    impactLine: isHi ? `अनुमानित: ~${co2} kg CO2e/सप्ताह बचत।` : `Est: saves ~${co2} kg CO2e/wk + local benefit.`,
    whyWorks: isHi ? 'साझा प्रयास लागत व धुआं घटाते हैं।' : 'Collective action cuts costs and smoke.',
    rankScore: co2 + (mode === 'community' ? 20 : 0)
  }));

  return [...swaps, ...comm].sort((a, b) => (b.rankScore !== a.rankScore ? b.rankScore - a.rankScore : a.title.localeCompare(b.title)));
}
