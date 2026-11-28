import { el } from './dom.js';
import { answerLocally } from '../engine/assistant.js';

const SUGGESTIONS = {
  en: [
    'When should we open windows today?',
    'How do I build a DIY box-fan filter?',
    'Should I take metro or carpool to commute?',
    'Which mask fits best and how much does it cut?'
  ],
  hi: [
    'आज खिड़कियां कब खोलनी चाहिए?',
    'कम बजट में DIY बॉक्स-फैन फिल्टर कैसे बनाएं?',
    'मेट्रो या कारपूल से कितना उत्सर्जन बचता है?',
    'कौन सा मास्क सबसे अच्छा है?'
  ]
};

/**
 * Render the Ask ClearBreath chat tab (offline coach + optional Gemini AI).
 * @param {HTMLElement} container
 * @param {object} ctx
 */
export function renderChat(container, ctx) {
  const { cityData, riskInfo, windows, state, aiAvailable, t, lang, announce } = ctx;
  const isHi = lang === 'hi';
  const cityName = isHi ? cityData.nameHi : cityData.nameEn;

  const log = el('div', { className: 'chat-log', role: 'log', 'aria-live': 'polite', 'aria-label': t.chat.title });

  function appendMessage(sender, text, metaNote = '') {
    const bubble = el('div', { className: `chat-msg chat-${sender}` }, [
      el('p', { textContent: text }),
      metaNote ? el('span', { className: 'chat-meta', textContent: metaNote }) : null
    ]);
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
  }

  appendMessage('bot', t.chat.welcome, aiAvailable ? t.aiBadgeOn : t.aiBadgeOff);

  const input = el('textarea', { id: 'chat-question', rows: 2, maxLength: 400, placeholder: t.chat.placeholder });

  async function submitQuestion(rawText) {
    const q = String(rawText || '').trim().slice(0, 400);
    if (!q) return;

    appendMessage('user', q);
    input.value = '';

    if (aiAvailable) {
      try {
        const res = await fetch('/api/assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q,
            context: {
              city: state.profile.city, aqi: cityData.aqi, tier: riskInfo.tier,
              mode: state.profile.mode, language: lang,
              asthmaOrCopd: state.profile.asthmaOrCopd, heartCondition: state.profile.heartCondition,
              pregnancy: state.profile.pregnancy, commuteMode: state.profile.commuteMode,
              cookingFuel: state.profile.cookingFuel
            }
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.ai && data.answer) {
            appendMessage('bot', data.answer, t.aiNotice);
            return;
          }
        }
      } catch {
        // Network/API unavailable: silently fall back to offline coach.
      }
    }

    const local = answerLocally(q, { cityName, aqi: cityData.aqi, tier: riskInfo.tier, cleanestWindow: windows.best.label }, lang);
    const fullText = local.examples && local.examples.length ? `${local.answer} ${local.examples.join(' | ')}` : local.answer;
    appendMessage('bot', fullText, t.aiBadgeOff);
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitQuestion(input.value); }
  });

  const form = el('form', {
    className: 'chat-form',
    onSubmit: (e) => { e.preventDefault(); submitQuestion(input.value); }
  }, [
    el('label', { for: 'chat-question', textContent: t.chat.inputLabel }),
    el('div', { className: 'chat-input-row' }, [
      input,
      el('button', { type: 'submit', className: 'btn btn-primary', textContent: t.chat.send })
    ])
  ]);

  const chips = el('div', { className: 'chip-row', 'aria-label': t.chat.suggestionsLabel },
    (SUGGESTIONS[lang] || SUGGESTIONS.en).map((q) =>
      el('button', { type: 'button', className: 'chip-btn', textContent: q, onClick: () => submitQuestion(q) })
    )
  );

  const frag = document.createDocumentFragment();
  frag.appendChild(el('section', { className: 'card' }, [
    el('div', { className: 'hack-head' }, [
      el('h2', { id: 'view-heading', tabindex: '-1', textContent: t.chat.title }),
      el('span', { className: 'pill', textContent: aiAvailable ? t.aiBadgeOn : t.aiBadgeOff })
    ]),
    el('p', { className: 'muted-text', textContent: t.chat.subtitle }),
    chips, log, form
  ]));
  container.appendChild(frag);
  announce(t.chat.title);
}
