import { el } from './dom.js';
import { CITIES, CITY_IDS } from '../data/cities.js';
import { PERSONAS } from '../data/personas.js';

function debounce(fn, ms = 150) {
  let t = null;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/**
 * Render the Profile & Preferences tab.
 * @param {HTMLElement} container
 * @param {object} ctx
 */
export function renderSettings(container, ctx) {
  const { state, onUpdateState, onLoadPersona, onDeleteData, t, lang, announce } = ctx;
  const p = state.profile, isHi = lang === 'hi', frag = document.createDocumentFragment();
  const debouncedSave = debounce((patch) => onUpdateState(patch), 150);

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { id: 'view-heading', tabindex: '-1', textContent: t.settings.personasTitle }),
    el('div', { className: 'persona-grid' }, PERSONAS.map((per) =>
      el('button', {
        type: 'button', className: `persona-btn ${state.personaId === per.id ? 'is-active' : ''}`,
        onClick: () => { onLoadPersona(per.id); announce(isHi ? per.nameHi : per.nameEn); }
      }, [
        el('strong', { textContent: isHi ? per.nameHi : per.nameEn }),
        el('span', { className: 'small-note', textContent: isHi ? per.summaryHi : per.summaryEn })
      ])
    ))
  ]));

  const sel = (id, lbl, opts, cur, fn) => el('div', { className: 'field-row' }, [
    el('label', { for: id, textContent: lbl }),
    el('select', { id, onChange: (e) => fn(e.target.value) }, opts.map(([v, l]) => el('option', { value: v, textContent: l, selected: v === cur })))
  ]);
  const num = (id, lbl, min, max, cur, fn) => el('div', { className: 'field-row' }, [
    el('label', { for: id, textContent: lbl }),
    el('input', { id, type: 'number', min, max, value: cur, onInput: (e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= min && n <= max) debouncedSave(fn(Math.round(n))); } })
  ]);
  const chk = (id, lbl, checked, fn) => el('label', { className: 'toggle-row', for: id }, [
    el('input', { id, type: 'checkbox', checked, onChange: (e) => onUpdateState(fn(e.target.checked)) }),
    el('span', { textContent: lbl })
  ]);
  const setP = (patch) => ({ personaId: 'custom', profile: { ...p, ...patch } });

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { textContent: t.settings.title }),
    el('p', { className: 'small-note privacy-box', textContent: t.settings.privacyNote }),
    el('div', { className: 'form-grid' }, [
      sel('prof-city', t.settings.city, CITY_IDS.map((id) => [id, isHi ? CITIES[id].nameHi : CITIES[id].nameEn]), p.city, (city) => onUpdateState(setP({ city }))),
      sel('prof-mode', t.settings.mode, Object.entries(t.settings.modes), p.mode, (mode) => onUpdateState(setP({ mode }))),
      num('prof-children', t.settings.children, 0, 20, p.childrenUnder12, (childrenUnder12) => setP({ childrenUnder12 })),
      num('prof-adults', t.settings.adults, 1, 20, p.adults, (adults) => setP({ adults })),
      num('prof-elders', t.settings.elders, 0, 20, p.elders65Plus, (elders65Plus) => setP({ elders65Plus })),
      sel('prof-commute', t.settings.commuteMode, Object.entries(t.settings.commuteOptions), p.commuteMode, (commuteMode) => onUpdateState(setP({ commuteMode }))),
      num('prof-dist', t.settings.commuteDistance, 0, 100, p.commuteDistanceKm, (commuteDistanceKm) => setP({ commuteDistanceKm })),
      sel('prof-fuel', t.settings.cookingFuel, Object.entries(t.settings.fuelOptions), p.cookingFuel, (cookingFuel) => onUpdateState(setP({ cookingFuel }))),
      sel('prof-exercise', t.settings.exerciseHabit, Object.entries(t.settings.exerciseOptions), p.exerciseHabit, (exerciseHabit) => onUpdateState(setP({ exerciseHabit }))),
      sel('prof-budget', t.settings.budget, Object.entries(t.settings.budgetOptions), p.budget, (budget) => onUpdateState(setP({ budget })))
    ]),
    el('fieldset', { className: 'fieldset-box' }, [
      el('legend', { textContent: t.settings.healthFlags }),
      chk('flag-asthma', t.settings.asthmaOrCopd, p.asthmaOrCopd, (asthmaOrCopd) => setP({ asthmaOrCopd })),
      chk('flag-heart', t.settings.heartCondition, p.heartCondition, (heartCondition) => setP({ heartCondition })),
      chk('flag-preg', t.settings.pregnancy, p.pregnancy, (pregnancy) => setP({ pregnancy }))
    ]),
    el('fieldset', { className: 'fieldset-box' }, [
      el('legend', { textContent: t.settings.homeFeatures }),
      chk('home-purifier', t.settings.hasPurifier, p.hasPurifier, (hasPurifier) => setP({ hasPurifier })),
      chk('home-exhaust', t.settings.hasExhaustFan, p.hasExhaustFan, (hasExhaustFan) => setP({ hasExhaustFan })),
      chk('home-leak', t.settings.windowsLeak, p.windowsLeak, (windowsLeak) => setP({ windowsLeak }))
    ])
  ]));

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { textContent: t.settings.appearanceTitle }),
    el('div', { className: 'form-grid' }, [
      sel('pref-lang', t.settings.language, [['en', 'English'], ['hi', 'हिन्दी (Hindi)']], p.language, (language) => onUpdateState({ profile: { ...p, language } })),
      sel('pref-theme', t.settings.theme, Object.entries(t.settings.themes), state.theme, (theme) => onUpdateState({ theme })),
      sel('pref-size', t.settings.textSize, [['100', '100%'], ['125', '125%'], ['150', '150%']], state.textSize, (textSize) => onUpdateState({ textSize }))
    ]),
    el('div', { className: 'danger-zone' }, [
      el('button', { type: 'button', className: 'btn btn-danger', textContent: t.settings.deleteData, onClick: () => { onDeleteData(); announce(t.settings.deletedNotice); } })
    ])
  ]));

  container.appendChild(frag);
}
