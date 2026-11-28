/**
 * Complete English and Hindi UI strings.
 */

export const STRINGS = {
  en: {
    appName: 'ClearBreath',
    tagline: 'Urban Air Quality Coach for Families & Communities',
    skipToContent: 'Skip to main content',
    demoBanner: 'Simulated demo data - not live readings · Late November winter smog scenario (US EPA AQI scale)',
    healthDisclaimer:
      'ClearBreath gives general wellness guidance, not medical advice. If you feel very unwell, contact a doctor or local emergency services.',
    scenarioLabel: 'Demo scenario',
    scenarios: {
      severe: 'Severe Smog',
      moderate: 'Moderate Day',
      clean: 'Clean Day'
    },
    tabs: {
      today: 'Today',
      plan: 'My Day',
      indoor: 'Indoor Air',
      swaps: 'Greener Choices',
      impact: 'Impact',
      chat: 'Ask',
      settings: 'Profile'
    },
    aiBadgeOn: 'Gemini AI coach active',
    aiBadgeOff: 'Offline coach in use',
    aiNotice: 'AI-generated, verify important decisions',
    today: {
      title: 'Today’s Air Quality & Household Risk',
      outdoorAqi: 'Simulated Outdoor AQI',
      effectiveAqi: 'Household Effective AQI',
      riskTier: 'Risk Tier',
      multiplier: 'Sensitivity Multiplier',
      whyMultiplier: 'Why this multiplier applies',
      pollutantsTitle: 'Simulated Pollutant Breakdown',
      hourlyTitle: '24-Hour AQI Pattern & Cleanest Window',
      cleanestWindow: 'Cleanest 2-hr window',
      worstWindow: 'Worst 2-hr window',
      outlookTitle: '7-Day Simulated Outlook',
      topActionsTitle: 'Top 3 Actions Right Now',
      dominant: 'Dominant pollutant',
      weather: 'Weather',
      dataTableSummary: 'View hourly & 7-day data table'
    },
    plan: {
      title: 'My Low-Exposure, Low-Emission Day',
      subtitle: 'Tailored to your household risk tier, commute, and cleanest 2-hour window.',
      impactLabels: {
        exposure: 'Exposure down',
        emissions: 'Emissions down',
        both: 'Exposure & Emissions down'
      }
    },
    indoor: {
      title: 'Indoor Air Quality Hacks',
      subtitle: 'Ranked by expected benefit and cost for your home. Check off completed steps (saved locally).',
      cost: 'Cost',
      effort: 'Effort',
      effect: 'Expected effect',
      markDone: 'Mark as done',
      levels: { low: 'Low', medium: 'Medium', high: 'High' }
    },
    swaps: {
      title: 'Greener Choices & Community Actions',
      subtitle: 'Sustainable alternatives with estimated weekly CO2e savings and exposure benefits.',
      co2Saved: 'Estimated CO2e saved / week',
      communityBadge: 'Community / RWA',
      personalBadge: 'Household'
    },
    impact: {
      title: 'Impact Simulator & Weekly Score',
      subtitle: 'Educational estimates showing how protective habits and cleaner commutes change exposure and emissions.',
      cleanAirScore: 'Weekly Clean Air Score',
      scoreDesc: 'Based on your 7-day habit log (windows, mask, clean room, low-emission commute, smoke-free indoors).',
      simTitle: 'What-If Simulator',
      toggleN95: 'Wear fitted N95 mask outdoors',
      togglePurifier: 'Run HEPA or DIY MERV 13 filter in bedroom',
      toggleWindows: 'Keep windows closed & sealed during peaks',
      toggleExercise: 'Shift or move outdoor exercise indoors',
      commuteSelect: 'Test commute swap',
      keepCurrent: 'Keep current commute',
      before: 'Current baseline',
      after: 'With selected habits',
      exposureLabel: 'Daily PM2.5 exposure index (ug/m3-hours)',
      emissionsLabel: 'Weekly commute emissions (kg CO2e)',
      howCalculated: 'How is this calculated?',
      formulaText:
        'Commute CO2e = emission factor (kg/passenger-km: car 0.17, two-wheeler 0.05, auto/cab 0.10, bus 0.05, metro/train 0.03, electric car 0.08, walk/cycle/WFH 0; carpool divides car by occupants) × daily km × 2 × 5 days. Exposure index = (outdoor PM2.5 × outdoor hours × mask factor [none 1.0, cloth 0.7, N95 0.2]) + (outdoor PM2.5 × infiltration [0.9 open/leaky, 0.6 sealed] × purifier [0.4 on, 1.0 off] × indoor hours). These are simplified educational estimates, not medical predictions.'
    },
    chat: {
      title: 'Ask ClearBreath',
      subtitle: 'Ask about masks, purifiers, windows, school runs, DIY filters, or winter smog.',
      inputLabel: 'Your air quality question',
      placeholder: 'e.g., When should we open windows today?',
      send: 'Send',
      suggestionsLabel: 'Suggested questions',
      welcome:
        'Hello! I am your ClearBreath coach. Ask a question or pick a suggestion below—answers adapt to your selected city, AQI, and household.'
    },
    settings: {
      title: 'Household Profile & Preferences',
      privacyNote:
        'Privacy: Your profile is saved only in your browser’s localStorage. Nothing leaves your device unless optional AI mode is active on the server, and even then only anonymous categorical fields (no names or identifiers) are sent.',
      personasTitle: 'Quick-Load Demo Personas',
      city: 'City (simulated demo)',
      mode: 'Mode',
      modes: { family: 'Family', community: 'Community / RWA' },
      children: 'Children under 12',
      adults: 'Adults (12–64)',
      elders: 'Elders 65+',
      healthFlags: 'Sensitive health conditions (stored locally only)',
      asthmaOrCopd: 'Asthma or COPD',
      heartCondition: 'Heart condition',
      pregnancy: 'Pregnancy',
      commuteMode: 'Primary commute mode',
      commuteOptions: {
        walk: 'Walk',
        cycle: 'Cycle',
        'two-wheeler': 'Two-wheeler',
        car: 'Car',
        'auto-cab': 'Auto-rickshaw or Cab',
        bus: 'Bus',
        'metro-train': 'Metro or Train',
        wfh: 'Work from home'
      },
      commuteDistance: 'One-way daily commute distance (km)',
      cookingFuel: 'Primary cooking fuel',
      fuelOptions: {
        lpg: 'LPG cylinder',
        induction: 'Induction / Electric',
        biomass: 'Biomass / Wood',
        png: 'Piped Natural Gas (PNG)'
      },
      homeFeatures: 'Home setup',
      hasPurifier: 'Has air purifier',
      hasExhaustFan: 'Has kitchen exhaust fan',
      windowsLeak: 'Windows have visible draft gaps',
      exerciseHabit: 'Outdoor exercise habit',
      exerciseOptions: {
        none: 'None',
        'light-walk': 'Light walk',
        'daily-run': 'Daily run or sports'
      },
      budget: 'Budget level',
      budgetOptions: { low: 'Low', medium: 'Medium', high: 'High' },
      appearanceTitle: 'Language, Theme & Readability',
      language: 'Language',
      theme: 'Color theme',
      themes: {
        auto: 'System default',
        light: 'Light',
        dark: 'Dark',
        'high-contrast': 'High contrast'
      },
      textSize: 'Text size',
      deleteData: 'Delete my data',
      deletedNotice: 'Saved profile cleared and reset to default demo.'
    }
  },
  hi: {
    appName: 'ClearBreath',
    tagline: 'परिवारों और समुदायों के लिए शहरी वायु गुणवत्ता कोच',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    demoBanner: 'सिम्युलेटेड डेमो डेटा - लाइव रीडिंग नहीं · नवंबर के अंत का शीतकालीन स्मॉग परिदृश्य (US EPA AQI स्केल)',
    healthDisclaimer:
      'ClearBreath सामान्य स्वास्थ्य मार्गदर्शन देता है, चिकित्सीय सलाह नहीं। यदि आप बहुत अस्वस्थ महसूस करें, तो डॉक्टर या स्थानीय आपातकालीन सेवाओं से संपर्क करें।',
    scenarioLabel: 'डेमो परिदृश्य',
    scenarios: {
      severe: 'गंभीर स्मॉग',
      moderate: 'मध्यम दिन',
      clean: 'स्वच्छ दिन'
    },
    tabs: {
      today: 'आज',
      plan: 'मेरा दिन',
      indoor: 'घर की हवा',
      swaps: 'हरित विकल्प',
      impact: 'प्रभाव',
      chat: 'पूछें',
      settings: 'प्रोफ़ाइल'
    },
    aiBadgeOn: 'Gemini AI कोच सक्रिय',
    aiBadgeOff: 'ऑफ़लाइन कोच सक्रिय',
    aiNotice: 'AI द्वारा निर्मित, महत्वपूर्ण निर्णय सत्यापित करें',
    today: {
      title: 'आज की वायु गुणवत्ता और परिवार का जोखिम',
      outdoorAqi: 'सिम्युलेटेड बाहरी AQI',
      effectiveAqi: 'परिवार का प्रभावी AQI',
      riskTier: 'जोखिम स्तर (टियर)',
      multiplier: 'संवेदनशीलता गुणक',
      whyMultiplier: 'यह गुणक क्यों लागू होता है',
      pollutantsTitle: 'सिम्युलेटेड प्रदूषक विवरण',
      hourlyTitle: '24-घंटे का AQI पैटर्न और सबसे साफ समय',
      cleanestWindow: 'सबसे साफ 2-घंटे का समय',
      worstWindow: 'सबसे खराब 2-घंटे का समय',
      outlookTitle: '7-दिन का सिम्युलेटेड पूर्वानुमान',
      topActionsTitle: 'अभी करने योग्य शीर्ष 3 कदम',
      dominant: 'प्रमुख प्रदूषक',
      weather: 'मौसम',
      dataTableSummary: 'प्रति घंटा और 7-दिन की डेटा तालिका देखें'
    },
    plan: {
      title: 'मेरा कम-जोखिम, कम-उत्सर्जन दिन',
      subtitle: 'आपके परिवार के जोखिम स्तर, यात्रा और सबसे साफ 2-घंटे के समय के अनुसार।',
      impactLabels: {
        exposure: 'जोखिम कम',
        emissions: 'उत्सर्जन कम',
        both: 'जोखिम और उत्सर्जन दोनों कम'
      }
    },
    indoor: {
      title: 'घर के अंदर की हवा सुधारने के उपाय',
      subtitle: 'लागत और लाभ के अनुसार क्रमबद्ध। पूरे किए गए चरणों को चिह्नित करें (केवल आपके डिवाइस पर सहेजा जाता है)।',
      cost: 'लागत',
      effort: 'प्रयास',
      effect: 'अपेक्षित प्रभाव',
      markDone: 'पूर्ण चिह्नित करें',
      levels: { low: 'कम', medium: 'मध्यम', high: 'अधिक' }
    },
    swaps: {
      title: 'हरित विकल्प और सामुदायिक कदम',
      subtitle: 'अनुमानित साप्ताहिक CO2e बचत और स्वास्थ्य लाभ के साथ टिकाऊ विकल्प।',
      co2Saved: 'अनुमानित CO2e बचत / सप्ताह',
      communityBadge: 'समुदाय / RWA',
      personalBadge: 'घरेलू'
    },
    impact: {
      title: 'प्रभाव सिम्युलेटर और साप्ताहिक स्कोर',
      subtitle: 'शैक्षिक अनुमान जो दिखाते हैं कि सुरक्षित आदतें और स्वच्छ यात्रा जोखिम और उत्सर्जन कैसे बदलते हैं।',
      cleanAirScore: 'साप्ताहिक क्लीन एयर स्कोर',
      scoreDesc: 'आपके 7-दिन के आदत लॉग पर आधारित (खिड़कियां, मास्क, क्लीन रूम, कम उत्सर्जन यात्रा, धुआं-मुक्त घर)।',
      simTitle: 'क्या-होगा-यदि सिम्युलेटर',
      toggleN95: 'बाहर अच्छी तरह फिट N95 मास्क पहनें',
      togglePurifier: 'बेडरूम में HEPA या DIY MERV 13 फिल्टर चलाएं',
      toggleWindows: 'पीक समय में खिड़कियां बंद और सील रखें',
      toggleExercise: 'बाहरी व्यायाम को घर के अंदर ले जाएं',
      commuteSelect: 'यात्रा विकल्प आज़माएं',
      keepCurrent: 'वर्तमान यात्रा रखें',
      before: 'वर्तमान आधार',
      after: 'चुने गए बदलावों के साथ',
      exposureLabel: 'दैनिक PM2.5 जोखिम सूचकांक (ug/m3-hours)',
      emissionsLabel: 'साप्ताहिक यात्रा उत्सर्जन (kg CO2e)',
      howCalculated: 'इसकी गणना कैसे की जाती है?',
      formulaText:
        'यात्रा CO2e = उत्सर्जन कारक (kg/यात्री-किमी: कार 0.17, दोपहिया 0.05, ऑटो/कैब 0.10, बस 0.05, मेट्रो/ट्रेन 0.03, इलेक्ट्रिक कार 0.08, पैदल/साइकिल/WFH 0; कारपूल में कार कारक को यात्रियों से भाग दिया जाता है) × दैनिक किमी × 2 × 5 दिन। जोखिम सूचकांक = (बाहरी PM2.5 × बाहरी घंटे × मास्क कारक [बिना मास्क 1.0, कपड़ा 0.7, N95 0.2]) + (बाहरी PM2.5 × प्रवेश [खुला 0.9, सील 0.6] × प्यूरीफायर [चालू 0.4, बंद 1.0] × भीतरी घंटे)। ये सरल शैक्षिक अनुमान हैं।'
    },
    chat: {
      title: 'ClearBreath से पूछें',
      subtitle: 'मास्क, प्यूरीफायर, खिड़कियां, स्कूल यात्रा, DIY फिल्टर या सर्दियों के स्मॉग के बारे में पूछें।',
      inputLabel: 'वायु गुणवत्ता से जुड़ा आपका प्रश्न',
      placeholder: 'जैसे: आज खिड़कियां कब खोलनी चाहिए?',
      send: 'भेजें',
      suggestionsLabel: 'सुझाए गए प्रश्न',
      welcome:
        'नमस्ते! मैं आपका ClearBreath कोच हूं। कोई प्रश्न पूछें या नीचे से सुझाव चुनें—उत्तर आपके शहर, AQI और परिवार के अनुसार बदलते हैं।'
    },
    settings: {
      title: 'परिवार की प्रोफ़ाइल और प्राथमिकताएं',
      privacyNote:
        'गोपनीयता: आपकी प्रोफ़ाइल केवल आपके ब्राउज़र के localStorage में सहेजी जाती है। जब तक सर्वर पर वैकल्पिक AI मोड सक्रिय न हो, कुछ भी बाहर नहीं जाता, और तब भी केवल अनाम श्रेणीबद्ध विवरण भेजे जाते हैं।',
      personasTitle: 'त्वरित डेमो प्रोफ़ाइल लोड करें',
      city: 'शहर (सिम्युलेटेड डेमो)',
      mode: 'मोड',
      modes: { family: 'परिवार', community: 'समुदाय / RWA' },
      children: '12 वर्ष से कम बच्चे',
      adults: 'वयस्क (12–64)',
      elders: 'बुज़ुर्ग (65+)',
      healthFlags: 'संवेदनशील स्वास्थ्य स्थितियां (केवल स्थानीय रूप से सहेजी जाती हैं)',
      asthmaOrCopd: 'अस्थमा या COPD',
      heartCondition: 'हृदय रोग',
      pregnancy: 'गर्भावस्था',
      commuteMode: 'मुख्य यात्रा का तरीका',
      commuteOptions: {
        walk: 'पैदल',
        cycle: 'साइकिल',
        'two-wheeler': 'दोपहिया',
        car: 'कार',
        'auto-cab': 'ऑटो या कैब',
        bus: 'बस',
        'metro-train': 'मेट्रो या ट्रेन',
        wfh: 'घर से काम'
      },
      commuteDistance: 'एक तरफ की दैनिक दूरी (किमी)',
      cookingFuel: 'मुख्य खाना पकाने का ईंधन',
      fuelOptions: {
        lpg: 'LPG सिलेंडर',
        induction: 'इंडक्शन / इलेक्ट्रिक',
        biomass: 'लकड़ी / उपले',
        png: 'पाइप्ड प्राकृतिक गैस (PNG)'
      },
      homeFeatures: 'घर की व्यवस्था',
      hasPurifier: 'एयर प्यूरीफायर उपलब्ध है',
      hasExhaustFan: 'रसोई में एग्जॉस्ट फैन है',
      windowsLeak: 'खिड़कियों में हवा के रिसाव की जगह है',
      exerciseHabit: 'बाहरी व्यायाम की आदत',
      exerciseOptions: {
        none: 'कोई नहीं',
        'light-walk': 'हल्की सैर',
        'daily-run': 'दैनिक दौड़ या खेल'
      },
      budget: 'बजट स्तर',
      budgetOptions: { low: 'कम', medium: 'मध्यम', high: 'अधिक' },
      appearanceTitle: 'भाषा, थीम और पठनीयता',
      language: 'भाषा',
      theme: 'रंग थीम',
      themes: {
        auto: 'सिस्टम डिफ़ॉल्ट',
        light: 'लाइट',
        dark: 'डार्क',
        'high-contrast': 'हाई कॉन्ट्रास्ट'
      },
      textSize: 'टेक्स्ट का आकार',
      deleteData: 'मेरा डेटा हटाएं',
      deletedNotice: 'सहेजी गई प्रोफ़ाइल हटा दी गई और डिफ़ॉल्ट डेमो पर रीसेट की गई।'
    }
  }
};

