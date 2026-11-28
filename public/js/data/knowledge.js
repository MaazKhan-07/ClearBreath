/**
 * Curated bilingual (English + Hindi) knowledge base for the offline local assistant.
 */

export const KNOWLEDGE_ENTRIES = [
  {
    id: 'mask',
    keywords: ['mask', 'n95', 'ffp2', 'surgical', 'cloth', 'मास्क', 'एन95'],
    titleEn: 'Choosing and fitting a mask',
    titleHi: 'सही मास्क चुनना और पहनना',
    bodyEn:
      'Use a well-fitted N95 or FFP2 respirator for PM2.5; cloth and surgical masks leave gaps and filter poorly. Pinch the nose bridge, ensure no air leaks around the cheeks, and use child-sized N95s for kids.',
    bodyHi:
      'PM2.5 से बचाव के लिए अच्छी तरह फिट होने वाला N95 या FFP2 मास्क पहनें; कपड़े या सर्जिकल मास्क में किनारों से हवा अंदर आती है। नाक की क्लिप दबाएं और बच्चों के लिए बच्चों के आकार का N95 चुनें।'
  },
  {
    id: 'purifier',
    keywords: ['purifier', 'hepa', 'cadr', 'ozone', 'ionizer', 'प्यूरीफायर', 'हेपा'],
    titleEn: 'Air purifiers and CADR sizing',
    titleHi: 'एयर प्यूरीफायर और CADR आकार',
    bodyEn:
      'Pick a true HEPA purifier sized to your room (CADR in m3/h roughly 3 to 4 times room volume) and keep doors closed. Avoid ozone-generating or ionizer purifiers, which can irritate lungs.',
    bodyHi:
      'कमरे के आकार के अनुसार ट्रू HEPA प्यूरीफायर चुनें और दरवाजे बंद रखें। ओजोन या आयोनाइज़र वाले प्यूरीफायर से बचें, क्योंकि वे फेफड़ों में जलन पैदा कर सकते हैं।'
  },
  {
    id: 'windows',
    keywords: ['window', 'ventilate', 'ventilation', 'open', 'door', 'seal', 'खिड़की', 'वेंटिलेशन'],
    titleEn: 'When to open or close windows',
    titleHi: 'खिड़कियां कब खोलें या बंद रखें',
    bodyEn:
      'Keep windows closed during morning and night smog peaks and seal visible gaps with draft strips. Ventilate briefly only during the cleanest afternoon window if indoor air feels stuffy.',
    bodyHi:
      'सुबह और रात के स्मॉग पीक में खिड़कियां बंद रखें और दरारों को ड्राफ्ट स्ट्रिप से सील करें। यदि घर के अंदर घुटन लगे तो केवल दोपहर के सबसे साफ समय में थोड़ी देर के लिए खिड़की खोलें।'
  },
  {
    id: 'school',
    keywords: ['school', 'child', 'children', 'kid', 'kids', 'playground', 'स्कूल', 'बच्चे', 'बच्चा'],
    titleEn: 'School runs and children',
    titleHi: 'स्कूल आना-जाना और बच्चे',
    bodyEn:
      'Children breathe faster per kg of body weight. On high-AQI days, request indoor recess, use a fitted child N95 on the commute, and choose enclosed transit over open two-wheelers when possible.',
    bodyHi:
      'बच्चे तेजी से सांस लेते हैं। अधिक AQI वाले दिनों में स्कूल से इनडोर खेल की अनुमति पूछें, रास्ते में बच्चों के साइज का N95 पहनाएं और संभव हो तो बंद वाहन चुनें।'
  },
  {
    id: 'exercise',
    keywords: ['exercise', 'run', 'jog', 'walk', 'sport', 'gym', 'workout', 'व्यायाम', 'दौड़', 'सैर'],
    titleEn: 'Outdoor exercise and smog',
    titleHi: 'स्मॉग में व्यायाम और सैर',
    bodyEn:
      'Heavy breathing pulls particles deeper into the lungs. At Tier 2, shift walks to the cleanest afternoon window; at Tier 3 or higher, move workouts indoors.',
    bodyHi:
      'तेज़ सांस लेने से प्रदूषक कण फेफड़ों में गहराई तक जाते हैं। टियर 2 पर सैर को सबसे साफ दोपहर के समय में रखें; टियर 3 या अधिक पर घर के अंदर ही व्यायाम करें।'
  },
  {
    id: 'cooking',
    keywords: ['cook', 'cooking', 'kitchen', 'lpg', 'biomass', 'wood', 'exhaust', 'रसोई', 'खाना'],
    titleEn: 'Cleaner cooking habits',
    titleHi: 'रसोई में स्वच्छ हवा के उपाय',
    bodyEn:
      'Run the kitchen exhaust fan, cook with lids on, and avoid deep-frying during peak smog hours. Transitioning from wood or biomass to PNG, LPG, or induction cuts indoor PM2.5 sharply.',
    bodyHi:
      'रसोई का एग्जॉस्ट फैन चलाएं, ढक्कन लगाकर पकाएं और पीक स्मॉग में तला-भुना कम करें। लकड़ी या उपले की जगह PNG, LPG या इंडक्शन का उपयोग घर के अंदर PM2.5 को काफी कम करता है।'
  },
  {
    id: 'diy_filter',
    keywords: ['diy', 'box fan', 'merv', 'corsi', 'rosenthal', 'cheap', 'budget', 'डीआईवाई', 'पंखा'],
    titleEn: 'Low-cost DIY box-fan filter',
    titleHi: 'कम बजट वाला DIY बॉक्स-फैन फिल्टर',
    bodyEn:
      'Tape a MERV 13 (or higher) furnace filter securely to the intake side of a standard box fan, or build a 4-filter Corsi-Rosenthal cube. Run it in one closed bedroom to create a budget clean-air room.',
    bodyHi:
      'कम खर्च में स्वच्छ हवा के लिए बॉक्स फैन के पीछे MERV 13 या बेहतर फिल्टर टेप से सील करें। इसे एक बंद बेडरूम में चलाकर कम बजट वाला क्लीन-एयर रूम बनाया जा सकता है।'
  },
  {
    id: 'commute',
    keywords: ['commute', 'travel', 'car', 'metro', 'bus', 'bike', 'cycle', 'carpool', 'यात्रा', 'मेट्रो', 'बस'],
    titleEn: 'Lower-emission, lower-exposure commutes',
    titleHi: 'कम उत्सर्जन और सुरक्षित यात्रा',
    bodyEn:
      'Metro, electric buses, and shared carpools cut emissions per person compared to solo cars while keeping you more sheltered than a two-wheeler. Use AC recirculation inside vehicles on high-AQI roads.',
    bodyHi:
      'अकेले कार चलाने की तुलना में मेट्रो, बस और कारपूल प्रति व्यक्ति उत्सर्जन कम करते हैं और दोपहिया से बेहतर सुरक्षा देते हैं। भारी ट्रैफिक में गाड़ी का AC रीसर्कुलेशन मोड पर रखें।'
  },
  {
    id: 'symptoms',
    keywords: ['cough', 'wheeze', 'breath', 'chest', 'symptom', 'sick', 'asthma', 'खांसी', 'सांस', 'लक्षण'],
    titleEn: 'When pollution affects how you feel',
    titleHi: 'प्रदूषण से लक्षण महसूस होने पर',
    bodyEn:
      'Move to your cleanest indoor room, rest, and follow your doctor’s existing action plan if you have asthma or COPD. Seek emergency medical help immediately if someone has severe breathlessness, chest pain, fainting, or lips turning blue.',
    bodyHi:
      'सबसे साफ कमरे में जाएं, आराम करें और यदि अस्थमा या COPD है तो डॉक्टर की तय योजना का पालन करें। यदि गंभीर सांस फूलना, सीने में दर्द, बेहोशी या होंठ नीले पड़ने लगें तो तुरंत आपातकालीन चिकित्सा सहायता लें।'
  },
  {
    id: 'sleep',
    keywords: ['sleep', 'night', 'bedroom', 'bed', 'नींद', 'रात', 'बेडरूम'],
    titleEn: 'Protecting sleep at night',
    titleHi: 'रात में सोते समय सुरक्षा',
    bodyEn:
      'Winter inversions often peak overnight. Close bedroom windows before dusk, seal door gaps with a rolled towel if needed, and run your HEPA or DIY filter continuously while sleeping.',
    bodyHi:
      'सर्दियों में रात के समय प्रदूषण सबसे अधिक होता है। शाम ढलने से पहले बेडरूम की खिड़कियां बंद करें, दरवाजे के नीचे की जगह ढकें और सोते समय HEPA या DIY फिल्टर चलाएं।'
  },
  {
    id: 'elderly',
    keywords: ['elder', 'elderly', 'grandparent', 'senior', 'copd', 'heart', 'बुज़ुर्ग', 'दादा', 'दिल'],
    titleEn: 'Caring for elders and heart/lung conditions',
    titleHi: 'बुज़ुर्गों और हृदय/फेफड़ों के रोगियों की देखभाल',
    bodyEn:
      'Elders over 65 and people with heart or lung conditions face higher effective risk. Keep them in the clean room during peaks, avoid indoor smoke like incense, and check on elderly neighbours.',
    bodyHi:
      '65 वर्ष से अधिक आयु के बुज़ुर्गों और हृदय या फेफड़ों की बीमारी वाले लोगों को अधिक जोखिम होता है। पीक घंटों में उन्हें साफ कमरे में रखें, अगरबत्ती-धुएं से बचें और पड़ोसी बुज़ुर्गों का हालचाल लें।'
  },
  {
    id: 'pets',
    keywords: ['pet', 'dog', 'cat', 'animal', 'पालतू', 'कुत्ता', 'बिल्ली'],
    titleEn: 'Keeping pets safe in smog',
    titleHi: 'स्मॉग में पालतू जानवरों की देखभाल',
    bodyEn:
      'Keep dog walks short during the cleanest afternoon window, wipe paws and fur with a damp cloth afterward so they do not lick settled dust, and keep fresh water indoors.',
    bodyHi:
      'पालतू कुत्तों को केवल दोपहर के सबसे साफ समय में थोड़ी देर टहलाएं, लौटने पर गीले कपड़े से पंजे और फर पोंछें ताकि वे धूल न चाटें, और घर के अंदर साफ पानी रखें।'
  },
  {
    id: 'plants_myth',
    keywords: ['plant', 'plants', 'indoor plant', 'snake plant', 'money plant', 'पौधे', 'पौधा'],
    titleEn: 'Do indoor plants clean smog?',
    titleHi: 'क्या इनडोर पौधे स्मॉग साफ करते हैं?',
    bodyEn:
      'Indoor plants are pleasant for wellbeing, but studies show they do not meaningfully remove PM2.5 at home scale. Rely on source control, sealing leaks, and HEPA or MERV 13 filtration instead.',
    bodyHi:
      'इनडोर पौधे मन को सुकून देते हैं, लेकिन घर के स्तर पर वे PM2.5 को सार्थक रूप से साफ नहीं कर पाते। इसलिए फिल्टर, दरारें सील करने और धुआं रोकने पर ध्यान दें।'
  },
  {
    id: 'firecrackers',
    keywords: ['firecracker', 'cracker', 'burn', 'burning', 'waste', 'leaf', 'leaves', 'incense', 'पटाखे', 'कचरा', 'अगरबत्ती'],
    titleEn: 'Stopping local burning and firecrackers',
    titleHi: 'स्थानीय कचरा जलाने और पटाखों को रोकना',
    bodyEn:
      'Skipping firecrackers, incense, mosquito coils, and leaf or rubbish burning prevents sharp local PM2.5 spikes that trap smoke right around homes.',
    bodyHi:
      'पटाखे, अगरबत्ती, मच्छर कॉइल और कचरा या पत्तियां जलाना बंद करने से घर के आसपास अचानक होने वाले PM2.5 के खतरनाक स्तर को रोका जा सकता है।'
  },
  {
    id: 'community',
    keywords: ['community', 'rwa', 'neighbour', 'neighbor', 'shared', 'report', 'समुदाय', 'पड़ोसी', 'आरडब्ल्यूए'],
    titleEn: 'Community and RWA actions',
    titleHi: 'सामुदायिक और RWA कदम',
    bodyEn:
      'Organise school and office carpools, report open waste burning to local civic helplines, set up a shared clean-air room in the community hall, and bulk-buy certified N95 masks for staff and elders.',
    bodyHi:
      'स्कूल और ऑफिस कारपूल शुरू करें, खुले में कचरा जलाने की शिकायत स्थानीय हेल्पलाइन पर करें, सामुदायिक हॉल में साझा क्लीन-एयर रूम बनाएं और स्टाफ व बुज़ुर्गों के लिए थोक में N95 मास्क लें।'
  },
  {
    id: 'winter_inversion',
    keywords: ['why', 'winter', 'inversion', 'fog', 'cold', 'trap', 'सर्दियों', 'सर्दी', 'क्यों'],
    titleEn: 'Why winter air gets so bad',
    titleHi: 'सर्दियों में हवा इतनी खराब क्यों होती है',
    bodyEn:
      'Cold winter nights create a temperature inversion: a lid of warmer air traps cool surface air, holding vehicle, cooking, and burning emissions near the ground until afternoon sun warms and mixes it.',
    bodyHi:
      'सर्दियों की ठंडी रातों में टेम्परेचर इनवर्जन होता है: ऊपर की गर्म हवा की परत नीचे की ठंडी हवा और धुएं को जमीन के पास कैद कर लेती है, जो दोपहर की धूप में ही थोड़ा छंटती है।'
  },
  {
    id: 'aqi_meaning',
    keywords: ['aqi', 'mean', 'scale', 'pm2.5', 'pm10', 'number', 'एक्यूआई', 'मतलब'],
    titleEn: 'What AQI numbers mean',
    titleHi: 'AQI संख्याओं का क्या मतलब है',
    bodyEn:
      'This demo uses the US EPA 0–500+ AQI scale: 0–50 Good, 51–100 Moderate, 101–150 Unhealthy for Sensitive Groups, 151–200 Unhealthy, 201–300 Very Unhealthy, and 301+ Hazardous.',
    bodyHi:
      'यह डेमो US EPA 0–500+ AQI स्केल उपयोग करता है: 0–50 अच्छा, 51–100 मध्यम, 101–150 संवेदनशील समूहों के लिए अस्वस्थ, 151–200 अस्वस्थ, 201–300 बहुत अस्वस्थ और 301+ खतरनाक।'
  }
];

