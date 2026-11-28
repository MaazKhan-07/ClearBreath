/**
 * @module assistant
 * @description Offline keyword-and-synonym intent matcher and deterministic
 * household Coach Summary builder. Pure functions — no network or DOM access.
 */

import { KNOWLEDGE_ENTRIES } from '../data/knowledge.js';

const MAX_INPUT_CHARS = 400;

const EMERGENCY_WARNING_EN =
  'Important: ClearBreath does not diagnose. If anyone experiences severe breathlessness, chest pain, fainting, or lips turning blue, seek emergency medical help immediately.';
const EMERGENCY_WARNING_HI =
  'महत्वपूर्ण: ClearBreath रोग की जांच नहीं करता। यदि किसी को गंभीर सांस फूलना, सीने में दर्द, बेहोशी या होंठ नीले पड़ने लगें, तो तुरंत आपातकालीन चिकित्सा सहायता लें।';

const EXAMPLE_QUESTIONS_EN = [
  'Which mask fits best for smog?',
  'When should we open windows today?',
  'How do I build a DIY box-fan filter?',
  'How much exposure does an N95 save?'
];

const EXAMPLE_QUESTIONS_HI = [
  'स्मॉग के लिए कौन सा मास्क सबसे अच्छा है?',
  'आज खिड़कियां कब खोलनी चाहिए?',
  'कम बजट में DIY बॉक्स-फैन फिल्टर कैसे बनाएं?',
  'N95 मास्क से जोखिम कितना कम होता है?'
];

/**
 * Build a short deterministic Coach Summary paragraph personalised to the household.
 * @param {object} cityData
 * @param {object} profile
 * @param {object} riskInfo
 * @param {object} windows
 * @param {'en'|'hi'} [lang]
 * @returns {string}
 */
export function buildCoachSummary(cityData, profile, riskInfo, windows, lang = 'en') {
  const isHi = lang === 'hi';
  const city = isHi ? cityData.nameHi : cityData.nameEn;
  const isCommunity = profile.mode === 'community';

  if (isHi) {
    const target = isCommunity ? 'आपके मोहल्ले/RWA' : 'आपके परिवार';
    const advice = riskInfo.tier >= 4
      ? `घर के अंदर रहें, शाम से पहले खिड़कियां सील करें और ${windows.best.label} के बाहर अनावश्यक यात्रा टालें।`
      : riskInfo.tier >= 2
        ? `बाहरी गतिविधियों को सबसे साफ समय (${windows.best.label}) में रखें और लंबी यात्रा में N95 पहनें।`
        : `आज हवा अपेक्षाकृत साफ है—सैर और प्राकृतिक वेंटिलेशन का आनंद लें।`;
    return `${city} में सिम्युलेटेड AQI ${cityData.aqi} है, जो ${target} के लिए प्रभावी टियर ${riskInfo.tier} (${riskInfo.effectiveAqi}) बनता है। ${advice}`;
  }

  const target = isCommunity ? 'your neighbourhood RWA' : 'your household';
  const advice = riskInfo.tier >= 4
    ? `Stay indoors during peak hours, seal drafts before dusk, and limit essential trips outside ${windows.best.label}.`
    : riskInfo.tier >= 2
      ? `Shift outdoor time to the cleanest window (${windows.best.label}) and use a fitted N95 for longer commutes.`
      : `Conditions are mild today—enjoy active travel and natural cross-ventilation.`;
  return `In ${city}, simulated AQI is ${cityData.aqi}, placing ${target} at Risk Tier ${riskInfo.tier} (effective AQI ${riskInfo.effectiveAqi}). ${advice}`;
}

/**
 * Match a user question against the curated bilingual knowledge base using
 * keyword scoring and live context injection.
 * @param {string} rawQuestion
 * @param {object} [context]
 * @param {string} [context.cityName]
 * @param {number} [context.aqi]
 * @param {number} [context.tier]
 * @param {string} [context.cleanestWindow]
 * @param {'en'|'hi'} [lang]
 * @returns {{ matchedIntent: string, title?: string, answer: string, examples: string[] }}
 */
export function answerLocally(rawQuestion, context = {}, lang = 'en') {
  const isHi = lang === 'hi';
  const question = String(rawQuestion || '').trim().slice(0, MAX_INPUT_CHARS);
  const lower = question.toLowerCase();

  const cityName = context.cityName || (isHi ? 'दिल्ली' : 'Delhi');
  const aqi = Number.isFinite(context.aqi) ? context.aqi : 312;
  const tier = Number.isFinite(context.tier) ? context.tier : 5;
  const cleanestWindow = context.cleanestWindow || '13:00–15:00';

  if (!question) {
    return {
      matchedIntent: 'fallback',
      answer: isHi
        ? 'कृपया वायु गुणवत्ता, मास्क, प्यूरीफायर, खिड़कियां या कम उत्सर्जन वाली यात्रा के बारे में प्रश्न पूछें।'
        : 'Please enter a question about masks, purifiers, windows, indoor air, or low-emission commutes.',
      examples: isHi ? EXAMPLE_QUESTIONS_HI : EXAMPLE_QUESTIONS_EN
    };
  }

  let bestEntry = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_ENTRIES) {
    let score = 0;
    for (const kw of entry.keywords) {
      const k = kw.toLowerCase();
      const isAscii = /^[\x00-\x7F]+$/.test(k);
      const matched = isAscii
        ? new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(lower)
        : lower.includes(k);
      if (matched) score += k.includes(' ') ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (!bestEntry || bestScore === 0) {
    return {
      matchedIntent: 'fallback',
      answer: isHi
        ? `${cityName} (सिम्युलेटेड AQI ${aqi}, टियर ${tier}) के लिए मुझे सटीक विषय नहीं मिला। आप इनमें से कोई प्रश्न पूछ सकते हैं:`
        : `I could not match a specific topic for ${cityName} (simulated AQI ${aqi}, Tier ${tier}). Try one of these questions:`,
      examples: isHi ? EXAMPLE_QUESTIONS_HI : EXAMPLE_QUESTIONS_EN
    };
  }

  const baseBody = isHi ? bestEntry.bodyHi : bestEntry.bodyEn;
  const contextLine = isHi
    ? `वर्तमान संदर्भ (${cityName}): सिम्युलेटेड AQI ${aqi}, टियर ${tier}, सबसे साफ समय ${cleanestWindow}।`
    : `Current context (${cityName}): simulated AQI ${aqi}, Risk Tier ${tier}, cleanest window ${cleanestWindow}.`;

  const parts = [baseBody, contextLine];
  if (bestEntry.id === 'symptoms') {
    parts.push(isHi ? EMERGENCY_WARNING_HI : EMERGENCY_WARNING_EN);
  }

  return {
    matchedIntent: bestEntry.id,
    title: isHi ? bestEntry.titleHi : bestEntry.titleEn,
    answer: parts.join(' '),
    examples: []
  };
}
