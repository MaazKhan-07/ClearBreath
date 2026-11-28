import { calculateWeeklyCommuteEmissions } from './impact.js';

/**
 * Generate tailored sustainable alternatives for commute, cooking,
 * household habits, and community/RWA actions.
 * @param {object} profile
 * @param {object} riskInfo
 * @param {'en'|'hi'} [lang]
 */
export function getSustainableSwaps(profile, riskInfo, lang = 'en') {
  const isHi = lang === 'hi';
  const distance = Number(profile.commuteDistanceKm ?? 10);
  const commute = profile.commuteMode || 'two-wheeler';
  const fuel = profile.cookingFuel || 'lpg';
  const mode = profile.mode || 'family';
  const swaps = [];

  // Commute swaps
  const currentEmissions = calculateWeeklyCommuteEmissions(commute, distance, 5);
  if (commute === 'car' || commute === 'auto-cab' || commute === 'two-wheeler') {
    const metroEmissions = calculateWeeklyCommuteEmissions('metro-train', distance, 5);
    const savedMetro = Number(Math.max(0.5, currentEmissions - metroEmissions).toFixed(1));
    swaps.push({
      id: 'swap-metro',
      category: 'commute',
      isCommunity: false,
      title: isHi ? 'मेट्रो या इलेक्ट्रिक बस से यात्रा करें' : 'Switch commute to metro or electric bus',
      description: isHi
        ? 'अकेले वाहन चलाने की बजाय सार्वजनिक परिवहन अपनाने से सड़क का धुआं और आपका उत्सर्जन दोनों घटते हैं।'
        : 'Taking metro or bus instead of a private vehicle cuts local tailpipe PM2.5 and NO2.',
      co2eSavedKgPerWeek: savedMetro,
      exposureBenefit: isHi
        ? 'खुले दोपहिया के मुकाबले बंद कोच और N95 से जोखिम कम होता है।'
        : 'Enclosed transit plus a fitted N95 shields you better than open two-wheeler rides.'
    });

    if (commute === 'car') {
      const carpoolEmissions = calculateWeeklyCommuteEmissions('carpool', distance, 5, 3);
      const savedCarpool = Number(Math.max(0.5, currentEmissions - carpoolEmissions).toFixed(1));
      swaps.push({
        id: 'swap-carpool',
        category: 'commute',
        isCommunity: false,
        title: isHi ? 'सहकर्मियों या पड़ोसियों के साथ 3-व्यक्ति कारपूल' : 'Share a 3-person office or school carpool',
        description: isHi
          ? 'समान मार्ग पर जाने वाले पड़ोसियों के साथ कार साझा करने से सड़क पर गाड़ियां कम होती हैं।'
          : 'Sharing one car with two neighbours cuts per-person fuel use and congestion.',
        co2eSavedKgPerWeek: savedCarpool,
        exposureBenefit: isHi
          ? 'AC रीसर्कुलेशन के साथ बंद केबिन बाहरी धूल से बचाता है।'
          : 'Keeps riders in an enclosed cabin with AC recirculation on.'
      });
    }
  } else if (commute === 'walk' || commute === 'cycle') {
    swaps.push({
      id: 'swap-active-safe',
      category: 'commute',
      isCommunity: false,
      title: isHi
        ? (riskInfo.tier >= 3 ? 'उच्च स्मॉग में N95 के साथ मेट्रो/बस चुनें' : 'शून्य-उत्सर्जन पैदल/साइकिल यात्रा जारी रखें')
        : (riskInfo.tier >= 3 ? 'Temporarily use metro or bus with N95 on Tier 3+ days' : 'Keep your zero-emission walk or cycle commute'),
      description: isHi
        ? 'कम प्रदूषण वाले दिनों में पैदल या साइकिल सर्वश्रेष्ठ है; गंभीर स्मॉग में बंद ट्रांज़िट सुरक्षित रहता है।'
        : 'Active travel produces zero tailpipe emissions; on Tier 3+ days, enclosed transit protects your lungs.',
      co2eSavedKgPerWeek: 0,
      exposureBenefit: isHi
        ? 'तेज़ सांस लेने के दौरान सूक्ष्म कणों से बचाव।'
        : 'Prevents heavy breathing in peak roadside PM2.5.'
    });
  }

  // Cooking swaps
  if (fuel === 'biomass') {
    swaps.push({
      id: 'swap-clean-cooking',
      category: 'cooking',
      isCommunity: false,
      title: isHi ? 'लकड़ी/उपले से LPG, PNG या इंडक्शन पर स्विच करें' : 'Switch from biomass/wood to LPG, PNG, or induction',
      description: isHi
        ? 'ठोस ईंधन घर के अंदर और बाहर दोनों जगह भारी धुआं फैलाता है।'
        : 'Eliminating solid biomass cooking removes the largest indoor PM2.5 source.',
      co2eSavedKgPerWeek: 12.5,
      exposureBenefit: isHi
        ? 'रसोई में PM2.5 का स्तर 70% तक कम हो सकता है।'
        : 'Dramatically reduces indoor kitchen smoke for women, children, and elders.'
    });
  } else if (fuel === 'lpg' || fuel === 'png') {
    swaps.push({
      id: 'swap-induction',
      category: 'cooking',
      isCommunity: false,
      title: isHi ? 'चाय-नाश्ते के लिए इलेक्ट्रिक इंडक्शन या प्रेशर कुकर' : 'Use electric induction or pressure cooking for daily meals',
      description: isHi
        ? 'तेज़ और ढक्कन बंद पकाने से रसोई का धुआं और ईंधन खपत घटती है।'
        : 'Induction eliminates indoor combustion NO2 and speeds up covered cooking.',
      co2eSavedKgPerWeek: 2.8,
      exposureBenefit: isHi
        ? 'घर के अंदर NO2 और गर्मी का जमाव कम होता है।'
        : 'Reduces indoor NO2 and particulate buildup when windows are shut.'
    });
  }

  // Household low-emission habit
  swaps.push({
    id: 'swap-no-burn-home',
    category: 'household',
    isCommunity: false,
    title: isHi ? 'बगीचे के पत्तों की कम्पोस्टिंग (जलाएं नहीं)' : 'Compost dry leaves instead of burning garden waste',
    description: isHi
      ? 'सूखे पत्ते और कचरा जलाने से आसपास का PM2.5 तुरंत बढ़ता है।'
      : 'Open leaf burning creates dense ground-level smoke during winter inversions.',
    co2eSavedKgPerWeek: 4.0,
    exposureBenefit: isHi
      ? 'मोहल्ले में शाम के धुएं के स्पाइक्स से बचाव।'
      : 'Prevents localized smoke plumes near ground-floor homes.'
  });

  // Community / RWA actions (always included, prioritized when mode === 'community')
  const communityActions = [
    {
      id: 'comm-carpool',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'RWA स्कूल और ऑफिस कारपूल बोर्ड' : 'Organised neighbourhood school & office carpools',
      description: isHi
        ? 'एक ही स्कूल या टेक पार्क जाने वाले परिवारों के लिए साप्ताहिक कारपूल रोस्टर बनाएं।'
        : 'Coordinate shared rides among families heading to the same school or business hub.',
      co2eSavedKgPerWeek: 18.0,
      exposureBenefit: isHi
        ? 'स्कूल गेट पर खड़ी गाड़ियों का धुआं कम होता है।'
        : 'Cuts idling emissions right outside school gates.'
    },
    {
      id: 'comm-report-burning',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'कचरा या पराली जलाने की रिपोर्ट करें' : 'Report open waste or biomass burning to local helpline',
      description: isHi
        ? 'नागरिक ऐप या नगर निगम हेल्पलाइन पर खुले में कचरा जलाने की सूचना दें।'
        : 'Log open rubbish or leaf burning with municipal civic helplines for rapid extinguishing.',
      co2eSavedKgPerWeek: 15.0,
      exposureBenefit: isHi
        ? 'आसपास के घरों में जहरीले धुएं के प्रवेश को रोकता है।'
        : 'Stops toxic smoke plumes from drifting into nearby bedrooms.'
    },
    {
      id: 'comm-no-burn-pledge',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'सर्दियों में अलाव की जगह कंबल व सुरक्षित हीटर' : 'Cold-weather no-burn pledge for guards & staff',
      description: isHi
        ? 'रात्रि सुरक्षा कर्मियों को कचरा/लकड़ी जलाने के बजाय गर्म जैकेट, कंबल और सुरक्षित इलेक्ट्रिक हीटर दें।'
        : 'Provide security staff with warm coats, blankets, and safe electric heaters instead of bonfires.',
      co2eSavedKgPerWeek: 14.0,
      exposureBenefit: isHi
        ? 'रात के इनवर्जन के दौरान गेट पर धुआं बंद होता है।'
        : 'Eliminates overnight wood/plastic smoke at society entrances.'
    },
    {
      id: 'comm-no-firecrackers',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'त्योहारों और शादियों में पटाखा-मुक्त संकल्प' : 'Zero-firecracker celebration pledge',
      description: isHi
        ? 'मोहल्ले में प्रकाश और संगीत से उत्सव मनाएं, पटाखों से बचें।'
        : 'Celebrate community events with lights and music rather than smoke-heavy firecrackers.',
      co2eSavedKgPerWeek: 10.0,
      exposureBenefit: isHi
        ? 'अति-खतरनाक PM2.5 और धातु कणों के अचानक उछाल से बचाव।'
        : 'Prevents acute multi-day hazardous PM2.5 spikes.'
    },
    {
      id: 'comm-shared-room',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'सामुदायिक हॉल में साझा "क्लीन-एयर रूम"' : 'Shared clean-air room in community hall',
      description: isHi
        ? 'कम बजट वाले परिवारों, बुज़ुर्गों और बच्चों के लिए RWA हॉल में HEPA या DIY फिल्टर कक्ष चलाएं।'
        : 'Equip one sealed RWA room with HEPA or MERV 13 box-fan filters for elders and kids.',
      co2eSavedKgPerWeek: 2.0,
      exposureBenefit: isHi
        ? 'जिन घरों में प्यूरीफायर नहीं है उन्हें दिन में साफ हवा मिलती है।'
        : 'Gives households without purifiers safe daytime relief.'
    },
    {
      id: 'comm-bulk-n95',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'स्टाफ और निवासियों के लिए थोक N95 खरीद' : 'Bulk purchase of certified N95 masks',
      description: isHi
        ? 'सफाईकर्मियों, गार्ड और बुज़ुर्गों के लिए थोक में किफायती N95 मास्क उपलब्ध कराएं।'
        : 'Lower unit cost by ordering certified adult and child N95 masks together for staff and residents.',
      co2eSavedKgPerWeek: 0.5,
      exposureBenefit: isHi
        ? 'बाहर काम करने वाले कर्मचारियों का जोखिम काफी घटता है।'
        : 'Protects outdoor workers and commuters who otherwise lack masks.'
    },
    {
      id: 'comm-green-buffer',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'सड़क किनारे धूल नियंत्रण और देशी पेड़ अभियान' : 'Roadside dust control & native green-buffer advocacy',
      description: isHi
        ? 'कच्ची पटरियों को ढकने और नगर निगम के साथ देशी छायादार पेड़ लगाने की पहल करें।'
        : 'Advocate for paving dusty verges, wet road sweeping, and planting native roadside buffers.',
      co2eSavedKgPerWeek: 3.0,
      exposureBenefit: isHi
        ? 'सड़क की उड़ती धूल (PM10) को दीर्घकाल में कम करता है।'
        : 'Reduces resuspended road dust (PM10) along walking routes.'
    },
    {
      id: 'comm-check-elders',
      category: 'community',
      isCommunity: true,
      title: isHi ? 'अकेले रहने वाले बुज़ुर्ग पड़ोसियों की देखभाल' : 'Check-in buddy list for vulnerable neighbours',
      description: isHi
        ? 'गंभीर स्मॉग के दिनों में बुज़ुर्गों के लिए दवा और किराने का सामान पहुंचाएं ताकि उन्हें बाहर न जाना पड़े।'
        : 'Deliver groceries and essentials for elderly or respiratory-vulnerable neighbours on Tier 4–5 days.',
      co2eSavedKgPerWeek: 1.5,
      exposureBenefit: isHi
        ? 'सबसे संवेदनशील निवासियों को बाहर निकलने से बचाता है।'
        : 'Keeps high-risk neighbours safely indoors during severe peaks.'
    }
  ];

  if (mode === 'community') {
    return [...communityActions, ...swaps];
  }
  return [...swaps, ...communityActions];
}

