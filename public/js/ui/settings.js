import { el } from './dom.js';
import { CITIES, CITY_IDS } from '../data/cities.js';
import { PERSONAS } from '../data/personas.js';

function debounce(fn, delayMs = 150) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
}

export function renderSettings(container, ctx) {
  const { state, onUpdateState, onLoadPersona, onDeleteData, t, lang, announce } = ctx;
  const p = state.profile;
  const isHi = lang === 'hi';
  const frag = document.createDocumentFragment();

  // Personas card
  const personaCards = PERSONAS.map((persona) =>
    el('button', {
      type: 'button',
      className: `persona-btn ${state.personaId === persona.id ? 'is-active' : ''}`,
      onClick: () => {
        onLoadPersona(persona.id);
        announce(isHi ? persona.nameHi : persona.nameEn);
      }
    }, [
      el('strong', { textContent: isHi ? persona.nameHi : persona.nameEn }),
      el('span', { className: 'small-note', textContent: isHi ? persona.summaryHi : persona.summaryEn })
    ])
  );

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { textContent: t.settings.personasTitle }),
    el('div', { className: 'persona-grid' }, personaCards)
  ]));

  const debouncedSave = debounce((patch) => onUpdateState(patch), 150);

  function selectField(id, labelText, options, currentVal, onChange) {
    const sel = el('select', {
      id,
      onChange: (e) => onChange(e.target.value)
    }, options.map(([val, lbl]) => el('option', { value: val, textContent: lbl, selected: val === currentVal })));
    return el('div', { className: 'field-row' }, [
      el('label', { for: id, textContent: labelText }),
      sel
    ]);
  }

  function numberField(id, labelText, min, max, currentVal, onChange) {
    const inp = el('input', {
      id,
      type: 'number',
      min,
      max,
      value: currentVal,
      onInput: (e) => {
        const num = Number(e.target.value);
        if (Number.isFinite(num) && num >= min && num <= max) {
          debouncedSave(onChange(Math.round(num)));
        }
      }
    });
    return el('div', { className: 'field-row' }, [
      el('label', { for: id, textContent: labelText }),
      inp
    ]);
  }

  function checkboxField(id, labelText, checked, onChange) {
    const inp = el('input', {
      id,
      type: 'checkbox',
      checked,
      onChange: (e) => onUpdateState(onChange(e.target.checked))
    });
    return el('label', { className: 'toggle-row', for: id }, [inp, el('span', { textContent: labelText })]);
  }

  const cityOptions = CITY_IDS.map((id) => [id, isHi ? CITIES[id].nameHi : CITIES[id].nameEn]);
  const commuteOptions = Object.entries(t.settings.commuteOptions);
  const fuelOptions = Object.entries(t.settings.fuelOptions);
  const exerciseOptions = Object.entries(t.settings.exerciseOptions);
  const budgetOptions = Object.entries(t.settings.budgetOptions);
  const modeOptions = Object.entries(t.settings.modes);
  const themeOptions = Object.entries(t.settings.themes);

  const profileForm = el('section', { className: 'card' }, [
    el('h2', { textContent: t.settings.title }),
    el('p', { className: 'small-note privacy-box', textContent: t.settings.privacyNote }),
    el('div', { className: 'form-grid' }, [
      selectField('prof-city', t.settings.city, cityOptions, p.city, (city) =>
        onUpdateState({ personaId: 'custom', profile: { ...p, city } })
      ),
      selectField('prof-mode', t.settings.mode, modeOptions, p.mode, (mode) =>
        onUpdateState({ personaId: 'custom', profile: { ...p, mode } })
      ),
      numberField('prof-children', t.settings.children, 0, 20, p.childrenUnder12, (childrenUnder12) => ({
        personaId: 'custom',
        profile: { ...p, childrenUnder12 }
      })),
      numberField('prof-adults', t.settings.adults, 1, 20, p.adults, (adults) => ({
        personaId: 'custom',
        profile: { ...p, adults }
      })),
      numberField('prof-elders', t.settings.elders, 0, 20, p.elders65Plus, (elders65Plus) => ({
        personaId: 'custom',
        profile: { ...p, elders65Plus }
      })),
      selectField('prof-commute', t.settings.commuteMode, commuteOptions, p.commuteMode, (commuteMode) =>
        onUpdateState({ personaId: 'custom', profile: { ...p, commuteMode } })
      ),
      numberField('prof-dist', t.settings.commuteDistance, 0, 100, p.commuteDistanceKm, (commuteDistanceKm) => ({
        personaId: 'custom',
        profile: { ...p, commuteDistanceKm }
      })),
      selectField('prof-fuel', t.settings.cookingFuel, fuelOptions, p.cookingFuel, (cookingFuel) =>
        onUpdateState({ personaId: 'custom', profile: { ...p, cookingFuel } })
      ),
      selectField('prof-exercise', t.settings.exerciseHabit, exerciseOptions, p.exerciseHabit, (exerciseHabit) =>
        onUpdateState({ personaId: 'custom', profile: { ...p, exerciseHabit } })
      ),
      selectField('prof-budget', t.settings.budget, budgetOptions, p.budget, (budget) =>
        onUpdateState({ personaId: 'custom', profile: { ...p, budget } })
      )
    ]),
    el('fieldset', { className: 'fieldset-box' }, [
      el('legend', { textContent: t.settings.healthFlags }),
      checkboxField('flag-asthma', t.settings.asthmaOrCopd, p.asthmaOrCopd, (asthmaOrCopd) => ({
        personaId: 'custom',
        profile: { ...p, asthmaOrCopd }
      })),
      checkboxField('flag-heart', t.settings.heartCondition, p.heartCondition, (heartCondition) => ({
        personaId: 'custom',
        profile: { ...p, heartCondition }
      })),
      checkboxField('flag-preg', t.settings.pregnancy, p.pregnancy, (pregnancy) => ({
        personaId: 'custom',
        profile: { ...p, pregnancy }
      }))
    ]),
    el('fieldset', { className: 'fieldset-box' }, [
      el('legend', { textContent: t.settings.homeFeatures }),
      checkboxField('home-purifier', t.settings.hasPurifier, p.hasPurifier, (hasPurifier) => ({
        personaId: 'custom',
        profile: { ...p, hasPurifier }
      })),
      checkboxField('home-exhaust', t.settings.hasExhaustFan, p.hasExhaustFan, (hasExhaustFan) => ({
        personaId: 'custom',
        profile: { ...p, hasExhaustFan }
      })),
      checkboxField('home-leak', t.settings.windowsLeak, p.windowsLeak, (windowsLeak) => ({
        personaId: 'custom',
        profile: { ...p, windowsLeak }
      }))
    ])
  ]);

  const appearanceCard = el('section', { className: 'card' }, [
    el('h2', { textContent: t.settings.appearanceTitle }),
    el('div', { className: 'form-grid' }, [
      selectField('pref-lang', t.settings.language, [['en', 'English'], ['hi', 'हिन्दी (Hindi)']], p.language, (language) =>
        onUpdateState({ profile: { ...p, language } })
      ),
      selectField('pref-theme', t.settings.theme, themeOptions, state.theme, (theme) =>
        onUpdateState({ theme })
      ),
      selectField('pref-size', t.settings.textSize, [['100', '100%'], ['125', '125%'], ['150', '150%']], state.textSize, (textSize) =>
        onUpdateState({ textSize })
      )
    ]),
    el('div', { className: 'danger-zone' }, [
      el('button', {
        type: 'button',
        className: 'btn btn-danger',
        textContent: t.settings.deleteData,
        onClick: () => {
          onDeleteData();
          announce(t.settings.deletedNotice);
        }
      })
    ])
  ]);

  frag.appendChild(profileForm);
  frag.appendChild(appearanceCard);
  container.appendChild(frag);
}

