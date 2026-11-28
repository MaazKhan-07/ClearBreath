/**
 * @module i18n
 * @description Complete English and Hindi UI strings with 1:1 key parity.
 */

export const STRINGS = {
  en: {
    appName: 'ClearBreath', tagline: 'Urban Air Quality Coach for Families & Communities', skipToContent: 'Skip to main content',
    demoBanner: 'Simulated demo data - not live readings · Late November winter smog (US EPA AQI)',
    healthDisclaimer: 'ClearBreath gives general wellness guidance, not medical advice. If you feel very unwell, contact a doctor or local emergency services.',
    scenarioLabel: 'Scenario', scenarios: { severe: 'Severe Smog', moderate: 'Moderate Day', clean: 'Clean Day' },
    tabs: { today: 'Today', plan: 'My Day', indoor: 'Indoor Air', swaps: 'Greener Choices', impact: 'Impact', chat: 'Ask', settings: 'Profile' },
    aiBadgeOn: 'Gemini AI active', aiBadgeOff: 'Offline coach in use', aiNotice: 'AI-generated, verify important decisions',
    today: {
      title: 'Today’s Air Quality & Risk', coachSummary: 'Coach Summary', outdoorAqi: 'Simulated Outdoor AQI',
      effectiveAqi: 'Effective AQI', riskTier: 'Risk Tier', multiplier: 'Sensitivity Multiplier', whyMultiplier: 'Driven by',
      whyAirBad: 'Why the air is bad here', cityAction: 'Local priority', cityComparison: 'City Comparison (Simulated)',
      choiceToImpact: 'Choice to Impact (If Plan Followed)', pollutantsTitle: 'Pollutant Breakdown',
      hourlyTitle: '24-Hour AQI & Cleanest Window', cleanestWindow: 'Cleanest 2-hr', worstWindow: 'Worst 2-hr',
      outlookTitle: '7-Day Outlook', topActionsTitle: 'Your 3 Best Moves Right Now',
      dominant: 'Dominant', weather: 'Weather', dataTableSummary: 'View data table'
    },
    plan: {
      title: 'My Low-Exposure, Low-Emission Day', subtitle: 'Tailored to your risk tier, commute, and cleanest window.',
      whyWorks: 'Why this works', impactLabels: { exposure: 'Exposure down', emissions: 'Emissions down', both: 'Both down' }
    },
    indoor: {
      title: 'Indoor Air Hacks', subtitle: 'Ranked by benefit and cost. Checked items save locally.',
      cost: 'Cost', effort: 'Effort', effect: 'Effect', markDone: 'Done', whyWorks: 'Why this works',
      levels: { low: 'Low', medium: 'Medium', high: 'High' }
    },
    swaps: {
      title: 'Greener Choices & Community Actions', subtitle: 'Ranked by combined exposure + emissions benefit.',
      co2Saved: 'CO2e saved / wk', costLabel: 'Cost', whyWorks: 'Why this works',
      communityBadge: 'Community', personalBadge: 'Household',
      communityTrackerTitle: 'Community Action Tracker (RWA Estimate)',
      communityTrackerDesc: '120-household RWA pledge estimate (households × per-household saving).'
    },
    impact: {
      title: 'Impact Simulator & Weekly Score', subtitle: 'Educational estimates of exposure and CO2e changes.',
      cleanAirScore: 'Clean Air Score', scoreDesc: '7-day habit score (windows, mask, clean room, commute, smoke-free).',
      simTitle: 'What-If Simulator', toggleN95: 'Wear fitted N95 outdoors', togglePurifier: 'Run HEPA/DIY filter in bedroom',
      toggleWindows: 'Keep windows sealed in peaks', toggleExercise: 'Move exercise indoors',
      commuteSelect: 'Commute swap', keepCurrent: 'Keep current', before: 'Baseline', after: 'With habits',
      exposureLabel: 'Daily PM2.5 exposure (ug/m3-h)', emissionsLabel: 'Weekly commute (kg CO2e)',
      howCalculated: 'How is this calculated?',
      formulaText: 'CO2e = factor (car 0.17, 2-wheeler 0.05, auto 0.10, bus 0.05, metro 0.03, EV 0.08, walk/cycle/WFH 0; carpool = car/occupants) × km × 2 × 5. Exposure = (PM2.5 × outHrs × mask [1.0, 0.7, N95 0.2]) + (PM2.5 × infiltration [0.9, 0.6] × purifier [0.4, 1.0] × inHrs).'
    },
    chat: {
      title: 'Ask ClearBreath', subtitle: 'Ask about routines, indoor air, swaps, or impact.',
      inputLabel: 'Your question', placeholder: 'e.g., When should we open windows?', send: 'Send',
      suggestionsLabel: 'Suggested questions', welcome: 'Ask a question or pick a chip below—answers adapt to your city and household.'
    },
    settings: {
      title: 'Household Profile', privacyNote: 'Saved only in localStorage. Optional AI mode sends only anonymous categorical fields.',
      personasTitle: 'Quick-Load Personas', city: 'City (demo)', mode: 'Mode',
      modes: { family: 'Family', community: 'Community / RWA' },
      children: 'Children <12', adults: 'Adults (12–64)', elders: 'Elders 65+',
      healthFlags: 'Health flags (local only)', asthmaOrCopd: 'Asthma/COPD', heartCondition: 'Heart condition', pregnancy: 'Pregnancy',
      commuteMode: 'Commute mode',
      commuteOptions: { walk: 'Walk', cycle: 'Cycle', 'two-wheeler': 'Two-wheeler', car: 'Car', 'auto-cab': 'Auto/Cab', bus: 'Bus', 'metro-train': 'Metro/Train', wfh: 'Work from home' },
      commuteDistance: 'One-way km', cookingFuel: 'Cooking fuel',
      fuelOptions: { lpg: 'LPG', induction: 'Induction', biomass: 'Biomass/Wood', png: 'PNG' },
      homeFeatures: 'Home setup', hasPurifier: 'Has purifier', hasExhaustFan: 'Has kitchen exhaust', windowsLeak: 'Windows leak',
      exerciseHabit: 'Outdoor exercise', exerciseOptions: { none: 'None', 'light-walk': 'Light walk', 'daily-run': 'Daily run' },
      budget: 'Budget', budgetOptions: { low: 'Low', medium: 'Medium', high: 'High' },
      appearanceTitle: 'Language, Theme & Text Size', language: 'Language', theme: 'Theme',
      themes: { auto: 'System', light: 'Light', dark: 'Dark', 'high-contrast': 'High contrast' },
      textSize: 'Text size', deleteData: 'Delete my data', deletedNotice: 'Profile cleared and reset.'
    }
  },
  hi: {
    appName: 'ClearBreath', tagline: 'परिवारों व समुदायों के लिए वायु गुणवत्ता कोच', skipToContent: 'मुख्य सामग्री पर जाएं',
    demoBanner: 'सिम्युलेटेड डेमो डेटा - लाइव रीडिंग नहीं · नवंबर शीतकालीन स्मॉग (US EPA AQI)',
    healthDisclaimer: 'ClearBreath सामान्य स्वास्थ्य मार्गदर्शन देता है, चिकित्सीय सलाह नहीं। गंभीर लक्षणों में डॉक्टर या आपातकालीन सेवा से संपर्क करें।',
    scenarioLabel: 'परिदृश्य', scenarios: { severe: 'गंभीर स्मॉग', moderate: 'मध्यम दिन', clean: 'स्वच्छ दिन' },
    tabs: { today: 'आज', plan: 'मेरा दिन', indoor: 'घर की हवा', swaps: 'हरित विकल्प', impact: 'प्रभाव', chat: 'पूछें', settings: 'प्रोफ़ाइल' },
    aiBadgeOn: 'Gemini AI सक्रिय', aiBadgeOff: 'ऑफ़लाइन कोच सक्रिय', aiNotice: 'AI उत्तर, महत्वपूर्ण निर्णय सत्यापित करें',
    today: {
      title: 'आज की वायु गुणवत्ता और जोखिम', coachSummary: 'कोच सारांश', outdoorAqi: 'सिम्युलेटेड बाहरी AQI',
      effectiveAqi: 'प्रभावी AQI', riskTier: 'जोखिम टियर', multiplier: 'संवेदनशीलता गुणक', whyMultiplier: 'कारण',
      whyAirBad: 'यहाँ हवा क्यों खराब है', cityAction: 'स्थानीय प्राथमिकता', cityComparison: 'शहर तुलना (सिम्युलेटेड)',
      choiceToImpact: 'चयन से प्रभाव (योजना पर)', pollutantsTitle: 'प्रदूषक विवरण',
      hourlyTitle: '24-घंटे AQI व साफ समय', cleanestWindow: 'सबसे साफ 2-घंटे', worstWindow: 'सबसे खराब 2-घंटे',
      outlookTitle: '7-दिन पूर्वानुमान', topActionsTitle: 'अभी 3 सर्वश्रेष्ठ कदम',
      dominant: 'प्रमुख', weather: 'मौसम', dataTableSummary: 'डेटा तालिका'
    },
    plan: {
      title: 'मेरा कम-जोखिम, कम-उत्सर्जन दिन', subtitle: 'आपके टियर, यात्रा और साफ समय के अनुसार।',
      whyWorks: 'यह क्यों काम करता है', impactLabels: { exposure: 'जोखिम कम', emissions: 'उत्सर्जन कम', both: 'दोनों कम' }
    },
    indoor: {
      title: 'घर की हवा के उपाय', subtitle: 'लागत व लाभ अनुसार क्रमबद्ध। पूर्ण कदम स्थानीय रूप से सहेजे जाते हैं।',
      cost: 'लागत', effort: 'प्रयास', effect: 'प्रभाव', markDone: 'पूर्ण', whyWorks: 'यह क्यों काम करता है',
      levels: { low: 'कम', medium: 'मध्यम', high: 'अधिक' }
    },
    swaps: {
      title: 'हरित विकल्प और सामुदायिक कदम', subtitle: 'जोखिम और उत्सर्जन लाभ के अनुसार क्रमबद्ध।',
      co2Saved: 'CO2e बचत / सप्ताह', costLabel: 'लागत', whyWorks: 'यह क्यों काम करता है',
      communityBadge: 'समुदाय', personalBadge: 'घरेलू',
      communityTrackerTitle: 'सामुदायिक ट्रैकर (RWA अनुमान)',
      communityTrackerDesc: '120-परिवार RWA संकल्प अनुमान (परिवार × प्रति-परिवार बचत)।'
    },
    impact: {
      title: 'प्रभाव सिम्युलेटर व स्कोर', subtitle: 'जोखिम और CO2e बदलावों के शैक्षिक अनुमान।',
      cleanAirScore: 'क्लीन एयर स्कोर', scoreDesc: '7-दिन का आदत स्कोर (खिड़की, मास्क, क्लीन रूम, यात्रा, धुआं-मुक्त)।',
      simTitle: 'क्या-होगा-यदि सिम्युलेटर', toggleN95: 'बाहर फिट N95 पहनें', togglePurifier: 'बेडरूम में HEPA/DIY चलाएं',
      toggleWindows: 'पीक में खिड़कियां बंद रखें', toggleExercise: 'व्यायाम घर के अंदर करें',
      commuteSelect: 'यात्रा बदलें', keepCurrent: 'वर्तमान रखें', before: 'आधार', after: 'बदलावों संग',
      exposureLabel: 'दैनिक PM2.5 जोखिम (ug/m3-h)', emissionsLabel: 'साप्ताहिक यात्रा (kg CO2e)',
      howCalculated: 'गणना कैसे होती है?',
      formulaText: 'CO2e = कारक (कार 0.17, दोपहिया 0.05, ऑटो 0.10, बस 0.05, मेट्रो 0.03, EV 0.08, पैदल/साइकिल/WFH 0) × किमी × 2 × 5. जोखिम = (PM2.5 × बाहरी घंटे × मास्क [1.0, 0.7, N95 0.2]) + (PM2.5 × प्रवेश [0.9, 0.6] × प्यूरीफायर [0.4, 1.0] × भीतरी घंटे)।'
    },
    chat: {
      title: 'ClearBreath से पूछें', subtitle: 'दिनचर्या, घर की हवा, विकल्प या प्रभाव पर पूछें।',
      inputLabel: 'आपका प्रश्न', placeholder: 'जैसे: आज खिड़कियां कब खोलें?', send: 'भेजें',
      suggestionsLabel: 'सुझाए गए प्रश्न', welcome: 'प्रश्न पूछें या नीचे सुझाव चुनें—उत्तर आपके शहर व परिवार अनुसार बदलते हैं।'
    },
    settings: {
      title: 'परिवार प्रोफ़ाइल', privacyNote: 'केवल localStorage में सहेजा जाता है। AI मोड में केवल अनाम श्रेणियां भेजी जाती हैं।',
      personasTitle: 'त्वरित डेमो प्रोफ़ाइल', city: 'शहर (डेमो)', mode: 'मोड',
      modes: { family: 'परिवार', community: 'समुदाय / RWA' },
      children: 'बच्चे <12', adults: 'वयस्क (12–64)', elders: 'बुज़ुर्ग 65+',
      healthFlags: 'स्वास्थ्य स्थितियां (स्थानीय)', asthmaOrCopd: 'अस्थमा/COPD', heartCondition: 'हृदय रोग', pregnancy: 'गर्भावस्था',
      commuteMode: 'यात्रा का तरीका',
      commuteOptions: { walk: 'पैदल', cycle: 'साइकिल', 'two-wheeler': 'दोपहिया', car: 'कार', 'auto-cab': 'ऑटो/कैब', bus: 'बस', 'metro-train': 'मेट्रो/ट्रेन', wfh: 'घर से काम' },
      commuteDistance: 'एक तरफ किमी', cookingFuel: 'रसोई ईंधन',
      fuelOptions: { lpg: 'LPG', induction: 'इंडक्शन', biomass: 'लकड़ी/उपले', png: 'PNG' },
      homeFeatures: 'घर व्यवस्था', hasPurifier: 'प्यूरीफायर है', hasExhaustFan: 'एग्जॉस्ट फैन है', windowsLeak: 'खिड़कियां लीक हैं',
      exerciseHabit: 'बाहरी व्यायाम', exerciseOptions: { none: 'कोई नहीं', 'light-walk': 'हल्की सैर', 'daily-run': 'दैनिक दौड़' },
      budget: 'बजट', budgetOptions: { low: 'कम', medium: 'मध्यम', high: 'अधिक' },
      appearanceTitle: 'भाषा, थीम व टेक्स्ट', language: 'भाषा', theme: 'थीम',
      themes: { auto: 'सिस्टम', light: 'लाइट', dark: 'डार्क', 'high-contrast': 'हाई कॉन्ट्रास्ट' },
      textSize: 'टेक्स्ट आकार', deleteData: 'मेरा डेटा हटाएं', deletedNotice: 'प्रोफ़ाइल हटा दी गई और रीसेट हुई।'
    }
  }
};
