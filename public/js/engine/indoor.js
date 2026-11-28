/**
 * Pure, deterministic indoor air quality recommendations ranked by
 * (expectedEffect * applicability) / cost, with title tie-breaker.
 */

const COST_SCORE = { low: 1, medium: 2, high: 3 };
const EFFECT_SCORE = { low: 1, medium: 2, high: 3 };

/**
 * Generate ranked indoor air hacks filtered and scored for the user's profile.
 * @param {object} profile
 * @param {object} riskInfo
 * @param {object} windows
 * @param {object} cityData
 * @param {'en'|'hi'} [lang]
 */
export function getIndoorRecommendations(profile, riskInfo, windows, cityData, lang = 'en') {
  const isHi = lang === 'hi';
  const tier = riskInfo.tier;
  const budget = profile.budget || 'low';
  const hasPurifier = Boolean(profile.hasPurifier);
  const windowsLeak = Boolean(profile.windowsLeak);
  const hasExhaustFan = Boolean(profile.hasExhaustFan);
  const cookingFuel = profile.cookingFuel || 'lpg';
  const humidity = Number(cityData?.humidity ?? 55);

  const items = [];

  // 1. Seal window & door gaps
  items.push({
    id: 'seal-drafts',
    title: isHi ? 'दरवाज़ों और खिड़कियों की दरारें सील करें' : 'Seal window and door draft gaps',
    steps: isHi
      ? [
          'खिड़कियों के फ्रेम पर फोम या रबर ड्राफ्ट स्ट्रिप चिपकाएं।',
          'दरवाजे के नीचे की खाली जगह को डोर-स्वीप या मुड़े तौलिये से ढकें।',
          'सूरज ढलने से पहले सभी बाहरी दरवाजे ठीक से बंद करें।'
        ]
      : [
          'Apply adhesive foam or rubber weather-stripping along leaky window frames.',
          'Place a door sweep or rolled damp towel under exterior doors.',
          'Latch all outer windows before dusk when smog thickens.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: windowsLeak ? 'high' : 'medium',
    applicability: windowsLeak ? 1.5 : 0.7,
    evidenceNote: isHi
      ? 'दरारें बंद करने से बाहरी PM2.5 का घर में प्रवेश कम होता है।'
      : 'Reducing air leaks lowers outdoor PM2.5 infiltration into rooms.'
  });

  // 2. Smart window timing
  items.push({
    id: 'window-timing',
    title: isHi ? 'पीक घंटों में खिड़कियां बंद रखें' : 'Time windows around smog peaks',
    steps: isHi
      ? [
          `सबसे खराब समय (${windows.worst.label}) में खिड़कियां पूरी तरह बंद रखें।`,
          tier >= 3
            ? `केवल सबसे साफ समय (${windows.best.label}) में 10 मिनट के लिए हवा बदलें।`
            : `साफ समय (${windows.best.label}) में कमरे को हवादार करें।`
        ]
      : [
          `Keep windows closed during the worst window (${windows.worst.label}).`,
          tier >= 3
            ? `Ventilate for at most 10 minutes during ${windows.best.label} only if stuffy.`
            : `Open windows for cross-ventilation during ${windows.best.label}.`
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: tier >= 2 ? 'high' : 'medium',
    applicability: tier >= 2 ? 1.4 : 0.8,
    evidenceNote: isHi
      ? 'दोपहर में हवा का फैलाव बेहतर होने से बाहर का AQI अक्सर सबसे कम होता है।'
      : 'Afternoon mixing usually brings the lowest outdoor PM2.5 of the day.'
  });

  // 3. DIY Box Fan + MERV 13 Filter (prioritized for low budget without purifier)
  items.push({
    id: 'diy-box-fan',
    title: isHi ? 'कम लागत वाला DIY बॉक्स-फैन + MERV 13 फिल्टर' : 'DIY box fan + MERV 13 filter cube',
    steps: isHi
      ? [
          'एक सामान्य बॉक्स फैन और MERV 13 (या बेहतर) फर्नेस फिल्टर लें।',
          'फिल्टर को हवा खींचने वाले हिस्से पर डक्ट टेप से मजबूती से सील करें।',
          'बंद बेडरूम में धीमी या मध्यम गति पर चलाएं।'
        ]
      : [
          'Pair a standard box fan with a MERV 13 (or higher) pleated filter.',
          'Tape all edges tightly to the intake side so air passes through the filter.',
          'Run on low or medium speed inside one closed bedroom.'
        ],
    costLevel: 'low',
    effortLevel: 'medium',
    expectedEffect: 'high',
    applicability: !hasPurifier && budget === 'low' ? 1.6 : !hasPurifier ? 1.0 : 0.4,
    evidenceNote: isHi
      ? 'Corsi-Rosenthal शैली के DIY फिल्टर कम खर्च में PM2.5 को काफी घटाते हैं।'
      : 'Corsi-Rosenthal style DIY units deliver high clean-air delivery at low cost.'
  });

  // 4. HEPA Purifier Sizing
  items.push({
    id: 'hepa-purifier',
    title: isHi ? 'कमरे के आकार के अनुसार ट्रू HEPA प्यूरीफायर' : 'True HEPA purifier sized to room CADR',
    steps: isHi
      ? [
          'कमरे के आयतन से 3–4 गुना CADR वाला ट्रू HEPA प्यूरीफायर चुनें।',
          'इसे दीवार से 30 सेमी दूर रखें और दरवाज़ा बंद रखें।',
          'स्मॉग के दिनों में प्री-फिल्टर को हर हफ्ते साफ करें।'
        ]
      : [
          'Choose a true HEPA unit whose CADR (m3/h) is 3–4x your room volume.',
          'Place it 30 cm away from walls and keep the room door closed.',
          'Vacuum the outer pre-filter weekly during heavy smog.'
        ],
    costLevel: 'high',
    effortLevel: 'low',
    expectedEffect: 'high',
    applicability: hasPurifier || budget !== 'low' ? 1.3 : 0.6,
    evidenceNote: isHi
      ? 'सही CADR वाला HEPA प्यूरीफायर बंद कमरे में कणों को तेजी से कम करता है।'
      : 'Properly sized HEPA filtration steadily lowers indoor PM2.5 in closed rooms.'
  });

  // 5. Create One Clean Room
  items.push({
    id: 'clean-room',
    title: isHi ? 'एक "क्लीन रूम" (बेडरूम) तैयार करें' : 'Create one dedicated clean room (bedroom)',
    steps: isHi
      ? [
          'सबसे कम खिड़कियों वाला बेडरूम चुनें।',
          'दरारें सील करें और वहां HEPA या DIY फिल्टर चलाएं।',
          'बच्चों, बुज़ुर्गों और संवेदनशील सदस्यों को पीक घंटों में यहीं रखें।'
        ]
      : [
          'Pick an interior bedroom with fewer outer walls and leaky frames.',
          'Seal gaps and run your HEPA or DIY filter continuously there.',
          'Have children, elders, and sensitive members rest and sleep in this room.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'high',
    applicability: tier >= 3 ? 1.4 : 0.9,
    evidenceNote: isHi
      ? 'पूरे घर की जगह एक कमरे को साफ रखना कहीं अधिक प्रभावी और किफायती है।'
      : 'Concentrating filtration in one closed room is more effective than whole-home dilution.'
  });

  // 6. Kitchen Practices
  items.push({
    id: 'kitchen-clean',
    title: isHi ? 'रसोई में धुआं कम करने के उपाय' : 'Cut indoor cooking smoke',
    steps: isHi
      ? [
          hasExhaustFan ? 'खाना बनाते समय हमेशा एग्जॉस्ट फैन चलाएं।' : 'संभव हो तो रसोई में एग्जॉस्ट फैन लगवाएं।',
          'बर्तनों पर ढक्कन लगाकर पकाएं और पीक स्मॉग में डीप-फ्राइंग टालें।',
          cookingFuel === 'biomass'
            ? 'लकड़ी/उपले की जगह LPG, PNG या इंडक्शन पर स्विच करें।'
            : 'ऊर्जा बचाने और कम गर्मी के लिए प्रेशर कुकर या इंडक्शन का उपयोग करें।'
        ]
      : [
          hasExhaustFan ? 'Always run the kitchen exhaust fan while cooking.' : 'Install or clear a kitchen exhaust vent if feasible.',
          'Cook with lids on and avoid deep-frying during smog peaks.',
          cookingFuel === 'biomass'
            ? 'Transition away from wood or biomass to LPG, PNG, or induction.'
            : 'Use lids and pressure cooking to shorten burner time.'
        ],
    costLevel: cookingFuel === 'biomass' ? 'medium' : 'low',
    effortLevel: 'low',
    expectedEffect: cookingFuel === 'biomass' ? 'high' : 'medium',
    applicability: cookingFuel === 'biomass' ? 1.5 : 1.0,
    evidenceNote: isHi
      ? 'खाना पकाने और तड़के से घर के अंदर PM2.5 अचानक कई गुना बढ़ सकता है।'
      : 'Cooking fumes—especially frying and solid fuels—cause sharp indoor PM2.5 spikes.'
  });

  // 7. Avoid Indoor Burning
  items.push({
    id: 'no-indoor-burn',
    title: isHi ? 'अगरबत्ती, कॉइल और मोमबत्ती से बचें' : 'Skip incense, mosquito coils, and candles',
    steps: isHi
      ? [
          'स्मॉग के दिनों में अगरबत्ती, धूप और सुगंधित मोमबत्ती न जलाएं।',
          'मच्छर कॉइल की जगह मच्छरदानी या जाली का उपयोग करें।',
          'घर के अंदर तंबाकू या किसी भी प्रकार का धुआं न होने दें।'
        ]
      : [
          'Pause incense sticks, dhoop, and scented candles on high-AQI days.',
          'Use bed nets or window screens instead of burning mosquito coils.',
          'Keep the entire home strictly smoke-free.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'medium',
    applicability: 1.2,
    evidenceNote: isHi
      ? 'बंद कमरे में एक अगरबत्ती या कॉइल भी PM2.5 को खतरनाक स्तर पर पहुंचा सकती है।'
      : 'A single burning coil or incense stick in a closed room adds heavy fine-particle smoke.'
  });

  // 8. Damp Mop Instead of Dry Sweeping
  items.push({
    id: 'damp-mop',
    title: isHi ? 'सूखे झाड़ू की जगह गीला पोंछा लगाएं' : 'Damp-mop and wet-dust instead of dry sweeping',
    steps: isHi
      ? [
          'सूखे झाड़ू से धूल फिर हवा में उड़ती है—गीले पोंछे का उपयोग करें।',
          'मेज और खिड़की की चौखट गीले माइक्रोफाइबर कपड़े से पोंछें।',
          'जूते घर के दरवाज़े के बाहर ही उतारें।'
        ]
      : [
          'Replace dry sweeping with damp mopping so settled dust stays trapped.',
          'Wipe sills and tables with a damp microfiber cloth.',
          'Leave outdoor shoes at the entrance.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'medium',
    applicability: 1.1,
    evidenceNote: isHi
      ? 'गीली सफाई से फर्श पर जमे कण दोबारा सांस वाली हवा में नहीं उड़ते।'
      : 'Wet cleaning prevents settled coarse and fine dust from resuspending.'
  });

  // 9. Mask Guidance
  items.push({
    id: 'mask-fit',
    title: isHi ? 'N95/FFP2 मास्क और सही फिट जांच' : 'Fitted N95 or FFP2 masks over cloth',
    steps: isHi
      ? [
          'कपड़े या सर्जिकल मास्क की जगह N95 या FFP2 चुनें।',
          'नाक की क्लिप दबाएं और सांस छोड़ते समय किनारों से हवा लीक न होने दें।',
          'बच्चों के लिए छोटे (किड्स साइज) N95 मास्क का उपयोग करें।'
        ]
      : [
          'Choose N95 or FFP2 over cloth or surgical masks for PM2.5.',
          'Pinch the nose wire and check that air does not leak around cheeks.',
          'Use properly sized child N95s for children—adult masks leave gaps.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'high',
    applicability: tier >= 2 ? 1.3 : 0.7,
    evidenceNote: isHi
      ? 'अच्छी तरह फिट N95 मास्क कपड़े के मास्क की तुलना में कहीं अधिक कण रोकता है।'
      : 'A sealed N95 filters fine particles far better than loose cloth or surgical masks.'
  });

  // 10. Humidity Guidance
  items.push({
    id: 'humidity-balance',
    title: isHi ? 'घर की नमी 40% से 60% के बीच रखें' : 'Aim for 40% to 60% indoor humidity',
    steps: isHi
      ? [
          'बहुत सूखी हवा गले में जलन बढ़ा सकती है; बहुत नमी से फफूंद बढ़ती है।',
          humidity < 40
            ? 'कमरे में पानी का खुला कटोरा रखकर हल्की नमी बनाए रखें।'
            : 'नहाने या पकाने के बाद भाप बाहर निकालें ताकि नमी न बढ़े।',
          'दीवारों पर सीलन या फफूंद न जमने दें।'
        ]
      : [
          'Balanced humidity (40–60%) keeps airways comfortable without encouraging mould.',
          humidity < 40
            ? 'A clean bowl of water in a heated room can gently ease dry air.'
            : 'Vent bathroom and cooking steam so indoor humidity does not climb too high.',
          'Wipe any condensation on cold window glass.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'low',
    applicability: 0.9,
    evidenceNote: isHi
      ? '40–60% सापेक्ष आर्द्रता श्वसन तंत्र की सुरक्षा और फफूंद नियंत्रण में संतुलन रखती है।'
      : 'Moderate humidity supports airway mucus clearance while limiting mould growth.'
  });

  // 11. Avoid Ozone Purifiers
  items.push({
    id: 'avoid-ozone',
    title: isHi ? 'ओजोन उत्पन्न करने वाले प्यूरीफायर से बचें' : 'Do not use ozone-generating "air purifiers"',
    steps: isHi
      ? [
          'खरीदने से पहले जांचें कि उपकरण में "ओजोन" या "आयोनाइज़र" मोड न हो।',
          'यदि डिवाइस में आयोनाइज़र स्विच है, तो उसे बंद रखें।',
          'केवल मैकेनिकल HEPA या MERV 13 फिल्ट्रेशन पर भरोसा करें।'
        ]
      : [
          'Check product labels and avoid devices marketed as ozone generators.',
          'If a purifier has an optional ionizer/plasma switch, keep it turned off.',
          'Stick to mechanical HEPA or MERV 13 filtration.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'medium',
    applicability: 0.85,
    evidenceNote: isHi
      ? 'ओजोन फेफड़ों में जलन पैदा करता है और अस्थमा को बढ़ा सकता है।'
      : 'Ground-level ozone irritates airways and does not safely remove PM2.5.'
  });

  // 12. Indoor Plants Myth
  items.push({
    id: 'plants-myth',
    title: isHi ? 'तथ्य: पौधे अकेले घर का स्मॉग साफ नहीं करते' : 'Myth check: indoor plants do not clean smog',
    steps: isHi
      ? [
          'इनडोर पौधे सजावट और मानसिक सुकून के लिए अच्छे हैं, लेकिन स्मॉग फिल्टर नहीं हैं।',
          'हवा साफ करने के लिए पौधों पर निर्भर न रहें—सीलिंग और फिल्टर को प्राथमिकता दें।',
          'गमलों की मिट्टी में अधिक पानी न दें ताकि फफूंद न बढ़े।'
        ]
      : [
          'Keep houseplants for greenery and wellbeing, not as air cleaners.',
          'Plants alone do not meaningfully remove PM2.5 at home scale—rely on sealing and HEPA/MERV 13.',
          'Avoid overwatering indoor pots to prevent mould spores.'
        ],
    costLevel: 'low',
    effortLevel: 'low',
    expectedEffect: 'low',
    applicability: 0.8,
    evidenceNote: isHi
      ? 'वैज्ञानिक समीक्षाओं के अनुसार सामान्य कमरे की हवा बदलने के लिए सैकड़ों पौधे लगेंगे।'
      : 'Controlled studies show houseplants remove negligible PM2.5 at realistic room volumes.'
  });

  const ranked = items
    .map((item) => {
      const score =
        (EFFECT_SCORE[item.expectedEffect] * item.applicability) /
        COST_SCORE[item.costLevel];
      return { ...item, score: Number(score.toFixed(3)) };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.title.localeCompare(b.title);
    });

  return ranked;
}

