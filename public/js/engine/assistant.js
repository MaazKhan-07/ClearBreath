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
  'Why is winter air so polluted?'
];

const EXAMPLE_QUESTIONS_HI = [
  'स्मॉग के लिए कौन सा मास्क सबसे अच्छा है?',
  'आज खिड़कियां कब खोलनी चाहिए?',
  'कम बजट में DIY बॉक्स-फैन फिल्टर कैसे बनाएं?',
  'सर्दियों में हवा इतनी खराब क्यों होती है?'
];

/**
 * Local offline keyword-and-synonym intent matcher.
 * @param {string} rawQuestion
 * @param {{ cityName?: string, aqi?: number, tier?: number, cleanestWindow?: string }} context
 * @param {'en'|'hi'} [lang]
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
      if (matched) {
        score += k.includes(' ') ? 2 : 1;
      }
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
