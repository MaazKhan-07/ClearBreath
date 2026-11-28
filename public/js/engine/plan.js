/**
 * Pure daily routine generator tailored to risk tier, commute mode,
 * household makeup, and cleanest/worst 2-hour windows.
 */

const COMMUTE_LABELS = {
  walk: { en: 'walking', hi: 'पैदल चलने' },
  cycle: { en: 'cycling', hi: 'साइकिल चलाने' },
  'two-wheeler': { en: 'two-wheeler', hi: 'दोपहिया वाहन' },
  car: { en: 'car', hi: 'कार' },
  'auto-cab': { en: 'auto or cab', hi: 'ऑटो या कैब' },
  bus: { en: 'bus', hi: 'बस' },
  'metro-train': { en: 'metro or train', hi: 'मेट्रो या ट्रेन' },
  wfh: { en: 'work from home', hi: 'घर से काम' }
};

/**
 * Generate an ordered 6-block daily routine.
 * @param {object} cityData
 * @param {object} profile
 * @param {object} riskInfo
 * @param {object} windows
 * @param {'en'|'hi'} [lang]
 */
export function generateDailyPlan(cityData, profile, riskInfo, windows, lang = 'en') {
  const isHi = lang === 'hi';
  const tier = riskInfo.tier;
  const aqi = cityData.aqi;
  const bestWin = windows.best.label;
  const bestAvg = windows.best.avgAqi;
  const worstWin = windows.worst.label;
  const worstAvg = windows.worst.avgAqi;
  const commute = profile.commuteMode || 'two-wheeler';
  const commuteLabel = (COMMUTE_LABELS[commute] || COMMUTE_LABELS['two-wheeler'])[isHi ? 'hi' : 'en'];
  const hasChildren = Number(profile.childrenUnder12 || 0) > 0;
  const hasElders = Number(profile.elders65Plus || 0) > 0;

  // 1. Early Morning
  let morningAction;
  let morningImpact = 'exposure';
  if (tier <= 1) {
    morningAction = isHi
      ? 'खिड़कियां खोलकर ताज़ी हवा आने दें और हल्की सैर करें।'
      : 'Open windows for fresh cross-ventilation and enjoy a morning walk.';
  } else if (tier === 2) {
    morningAction = isHi
      ? `संवेदनशील सदस्य बाहर का समय कम रखें; व्यायाम को ${bestWin} पर टालें।`
      : `Sensitive members keep morning outdoor time short; shift exercise to ${bestWin}.`;
  } else if (tier === 3) {
    morningAction = isHi
      ? 'खिड़कियां बंद रखें और सुबह का व्यायाम घर के अंदर करें।'
      : 'Keep windows closed and move morning exercise indoors.';
  } else if (tier === 4) {
    morningAction = isHi
      ? 'पूरी तरह घर के अंदर रहें, खिड़कियां बंद रखें और बाहर व्यायाम न करें।'
      : 'Stay indoors with windows closed; skip all outdoor exercise.';
  } else {
    morningAction = isHi
      ? 'आपातकालीन दिन मानें: घर के अंदर रहें, एक क्लीन रूम चलाएं और बुज़ुर्ग पड़ोसियों का हाल लें।'
      : 'Treat as an emergency-style day: stay indoors, run a clean room, and check on elderly neighbours.';
  }

  // 2. School or Work Commute
  let commuteAction;
  let commuteImpact = 'both';
  if (commute === 'wfh') {
    commuteAction = isHi
      ? 'घर से काम जारी रखें और अनावश्यक यात्रा टालें।'
      : 'Continue working from home and avoid non-essential road trips.';
    commuteImpact = 'both';
  } else if (tier <= 2) {
    if (commute === 'walk' || commute === 'cycle') {
      commuteAction = isHi
        ? `शून्य-उत्सर्जन ${commuteLabel} जारी रखें; टियर 2 पर संवेदनशील लोग तेज़ दौड़ से बचें।`
        : `Keep your zero-emission ${commuteLabel} commute; at Tier 2, keep effort moderate.`;
    } else if (commute === 'car' || commute === 'two-wheeler') {
      commuteAction = isHi
        ? 'उत्सर्जन घटाने के लिए संभव हो तो मेट्रो, बस या कारपूल अपनाएं।'
        : 'Consider metro, bus, or carpool to cut weekly emissions.';
    } else {
      commuteAction = isHi
        ? `${commuteLabel} से कम उत्सर्जन वाली यात्रा जारी रखें।`
        : `Continue your lower-emission ${commuteLabel} commute.`;
    }
  } else if (tier === 3) {
    if (commute === 'walk' || commute === 'cycle' || commute === 'two-wheeler') {
      commuteAction = isHi
        ? `20 मिनट से अधिक की यात्रा के लिए N95 मास्क पहनें या मेट्रो/बस/कारपूल चुनें।`
        : 'Wear a fitted N95 for trips over 20 minutes, or switch to metro, bus, or carpool.';
    } else {
      commuteAction = isHi
        ? 'गाड़ी का AC रीसर्कुलेशन मोड पर रखें और बाहर निकलते समय N95 पहनें।'
        : 'Keep vehicle AC on recirculation and wear a fitted N95 when stepping outside.';
    }
  } else if (tier === 4) {
    if (commute === 'walk' || commute === 'cycle' || commute === 'two-wheeler') {
      commuteAction = isHi
        ? `${commuteLabel} की जगह N95 मास्क के साथ मेट्रो, बस या कारपूल जैसी बंद यात्रा चुनें।`
        : `Replace ${commuteLabel} with enclosed transit (metro, bus, or carpool) plus a fitted N95 mask.`;
    } else {
      commuteAction = isHi
        ? 'बंद वाहन में रीसर्कुलेशन ऑन रखें और किसी भी बाहरी समय में N95 पहनें।'
        : 'Use enclosed transport with recirculation on and wear an N95 for any outdoor exposure.';
    }
  } else {
    commuteAction = isHi
      ? 'गैर-ज़रूरी यात्रा स्थगित करें, संभव हो तो घर से काम करें; बाहर जाना अनिवार्य हो तो N95 पहनें।'
      : 'Postpone non-essential trips and work from home if possible; wear a fitted N95 if travel is unavoidable.';
  }

  // 3. Midday
  let middayAction;
  let middayImpact = 'exposure';
  if (tier <= 1) {
    middayAction = isHi
      ? 'बच्चों के लिए बाहर खेल और रसोई में सामान्य वेंटिलेशन का समय।'
      : 'Great window for children’s outdoor play and natural home ventilation.';
  } else if (tier === 2) {
    middayAction = isHi
      ? `दोपहर के बेहतर समय (${bestWin}) में हल्की गतिविधि रखें और रसोई का एग्जॉस्ट चलाएं।`
      : `Plan outdoor errands near ${bestWin} and run your kitchen exhaust fan while cooking.`;
  } else if (tier === 3) {
    middayAction = isHi
      ? (hasChildren
          ? `स्कूल में इनडोर खेल का अनुरोध करें; केवल ${bestWin} में थोड़ी देर वेंटिलेशन करें।`
          : `केवल सबसे साफ समय ${bestWin} में खिड़कियां खोलें; व्यायाम घर के अंदर रखें।`)
      : (hasChildren
          ? `Have children use indoor play at school break; ventilate home only during ${bestWin}.`
          : `Ventilate briefly only during ${bestWin}; keep workouts indoors.`);
  } else if (tier === 4) {
    middayAction = isHi
      ? `खिड़कियां बंद रखें—केवल खाना पकाने या CO2 बढ़ने पर ${bestWin} में 10 मिनट का छोटा वेंटिलेशन करें।`
      : `Keep windows shut—open for at most one 10-minute burst during ${bestWin} only if cooking or CO2 builds up.`;
  } else {
    middayAction = isHi
      ? 'स्कूल और कार्यालय के लिए घर के अंदर ही रहें; ढक्कन लगाकर पकाएं और एग्जॉस्ट चलाएं।'
      : 'Stay indoors for midday; cook with lids on, run exhaust fan, and avoid frying.';
  }

  // 4. Afternoon (Cleanest Window)
  let afternoonAction;
  if (tier <= 2) {
    afternoonAction = isHi
      ? `सबसे साफ समय (${bestWin}, औसत AQI ${bestAvg}) में सैर या बाहरी खेल का लाभ उठाएं।`
      : `Use the cleanest window (${bestWin}, avg AQI ${bestAvg}) for your walk or outdoor play.`;
  } else if (tier === 3) {
    afternoonAction = isHi
      ? `यह दिन का सबसे साफ समय (${bestWin}) है—त्वरित काम निपटाएं और घर को थोड़ा हवादार करें।`
      : `Cleanest window (${bestWin}): run essential errands with a mask and briefly air out rooms.`;
  } else {
    afternoonAction = isHi
      ? `दोपहर के बेहतर समय (${bestWin}) में भी बाहरी व्यायाम से बचें; केवल ज़रूरी काम निपटाएं।`
      : `Even in the cleanest window (${bestWin}), avoid outdoor exercise and limit trips to essentials.`;
  }

  // 5. Evening
  let eveningAction;
  let eveningImpact = 'both';
  if (tier <= 1) {
    eveningAction = isHi
      ? 'शाम को हल्का भोजन पकाएं और पास के पार्क में टहलें।'
      : 'Enjoy an evening stroll and keep indoor cooking clean with exhaust on.';
  } else if (tier === 2) {
    eveningAction = isHi
      ? 'सूर्यास्त के बाद धूल-धुआं बढ़ता है—खिड़कियां बंद करें और अगरबत्ती/मोमबत्ती न जलाएं।'
      : 'Close windows as evening inversion begins and avoid burning incense or candles.';
  } else {
    eveningAction = isHi
      ? 'सूर्यास्त से पहले खिड़कियां सील करें, गीला पोंछा लगाएं और प्यूरीफायर या DIY फिल्टर चालू करें।'
      : 'Seal windows before dusk, damp-dust surfaces, and start your purifier or DIY filter.';
  }

  // 6. Night
  let nightAction;
  let nightImpact = 'exposure';
  if (tier <= 1) {
    nightAction = isHi
      ? 'सामान्य वेंटिलेशन के साथ आरामदायक नींद लें।'
      : 'Sleep comfortably with light natural ventilation.';
  } else if (tier === 2) {
    nightAction = isHi
      ? 'बेडरूम की खिड़कियां बंद रखें ताकि रात के स्मॉग से बचाव हो।'
      : 'Keep bedroom windows closed overnight as inversion traps pollutants.';
  } else {
    nightAction = isHi
      ? (hasElders
          ? 'बंद बेडरूम (क्लीन रूम) में फिल्टर चलाएं और बुज़ुर्गों की आरामदायक नींद सुनिश्चित करें।'
          : 'बंद बेडरूम में HEPA या DIY फिल्टर चलाकर सोएं और दरवाजे के नीचे का गैप ढकें।')
      : (hasElders
          ? 'Run your HEPA or DIY filter in the closed bedroom (clean room) and check elder comfort.'
          : 'Run your HEPA or DIY filter in the closed bedroom and block under-door drafts.');
  }

  return [
    {
      id: 'early-morning',
      timeRange: '06:00–08:30',
      title: isHi ? 'सुबह की शुरुआत' : 'Early Morning',
      action: morningAction,
      why: isHi
        ? `सुबह का पीक समय (${worstWin}) औसत AQI ${worstAvg} और प्रभावी AQI ${riskInfo.effectiveAqi} (टियर ${tier}) दिखाता है।`
        : `Morning inversion (${worstWin}) averages AQI ${worstAvg}, putting your household at Tier ${tier} (effective AQI ${riskInfo.effectiveAqi}).`,
      impactTag: morningImpact
    },
    {
      id: 'commute',
      timeRange: '08:30–10:30',
      title: isHi ? 'स्कूल और ऑफिस यात्रा' : 'School & Work Commute',
      action: commuteAction,
      why: isHi
        ? `सिम्युलेटेड AQI ${aqi} और टियर ${tier} पर यात्रा का तरीका चुनने से जोखिम और उत्सर्जन दोनों बदलते हैं।`
        : `At simulated AQI ${aqi} (Tier ${tier}), your transport choice directly shapes both exposure and emissions.`,
      impactTag: commuteImpact
    },
    {
      id: 'midday',
      timeRange: '11:00–13:00',
      title: isHi ? 'दोपहर से पहले' : 'Midday',
      action: middayAction,
      why: isHi
        ? `टियर ${tier} के लिए वेंटिलेशन और इनडोर गतिविधियों को सबसे साफ समय (${bestWin}) से जोड़ा गया है।`
        : `Tier ${tier} rules align indoor breaks and brief ventilation with your cleanest window (${bestWin}).`,
      impactTag: middayImpact
    },
    {
      id: 'afternoon',
      timeRange: bestWin,
      title: isHi ? 'दोपहर (सबसे साफ समय)' : 'Afternoon (Cleanest Window)',
      action: afternoonAction,
      why: isHi
        ? `24-घंटे के पूर्वानुमान में ${bestWin} सबसे कम AQI (औसत ${bestAvg}) वाला समय है।`
        : `In the 24-hour curve, ${bestWin} has the lowest simulated AQI (avg ${bestAvg}).`,
      impactTag: 'exposure'
    },
    {
      id: 'evening',
      timeRange: '17:30–20:30',
      title: isHi ? 'शाम का समय' : 'Evening',
      action: eveningAction,
      why: isHi
        ? `शाम ढलने पर हवा ठंडी होकर प्रदूषण को ज़मीन के पास रोकती है (वर्तमान AQI ${aqi})।`
        : `Cooling evening air traps emissions near ground level (current simulated AQI ${aqi}).`,
      impactTag: eveningImpact
    },
    {
      id: 'night',
      timeRange: '21:00–06:00',
      title: isHi ? 'रात और नींद' : 'Night & Sleep',
      action: nightAction,
      why: isHi
        ? `रात का इनवर्जन ${worstWin} तक उच्च AQI (${worstAvg}) बनाए रखता है, इसलिए बंद बेडरूम सुरक्षित रहता है।`
        : `Overnight inversion keeps AQI elevated toward ${worstWin} (avg ${worstAvg}), making a sealed bedroom key.`,
      impactTag: nightImpact
    }
  ];
}

