import { el, clearContainer } from './dom.js';
import { calculateCleanAirScore, simulateImpact } from '../engine/impact.js';

export function renderImpact(container, ctx) {
  const { cityData, state, t, lang, announce } = ctx;
  const profile = state.profile;
  const score = calculateCleanAirScore(state.weekLog);

  const toggles = {
    useN95: true,
    runPurifier: !profile.hasPurifier,
    closeWindows: true,
    shiftExercise: true,
    commuteSwap: 'metro-train'
  };

  const frag = document.createDocumentFragment();

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { textContent: t.impact.title }),
    el('p', { className: 'muted-text', textContent: t.impact.subtitle }),
    el('div', { className: 'score-banner' }, [
      el('div', { className: 'score-circle', textContent: `${score}/100` }),
      el('div', {}, [
        el('h3', { textContent: t.impact.cleanAirScore }),
        el('p', { className: 'muted-text', textContent: t.impact.scoreDesc })
      ])
    ])
  ]));

  const resultsBox = el('div', { className: 'sim-results', 'aria-live': 'polite' });

  function updateResults() {
    clearContainer(resultsBox);
    const sim = simulateImpact(cityData, profile, toggles, lang);
    const maxExp = Math.max(1, sim.beforeExposure, sim.afterExposure);
    const maxCo2 = Math.max(1, sim.beforeCo2eKg, sim.afterCo2eKg);

    resultsBox.appendChild(el('p', { className: 'sim-summary', textContent: sim.summary }));

    resultsBox.appendChild(
      el('div', { className: 'compare-grid' }, [
        el('div', { className: 'compare-card' }, [
          el('h4', { textContent: t.impact.exposureLabel }),
          el('div', { className: 'compare-row' }, [
            el('span', { textContent: `${t.impact.before}: ${sim.beforeExposure}` }),
            el('div', { className: 'bar-track' }, [
              el('div', { className: 'bar-fill bar-before', style: `width: ${Math.round((sim.beforeExposure / maxExp) * 100)}%` })
            ])
          ]),
          el('div', { className: 'compare-row' }, [
            el('span', { textContent: `${t.impact.after}: ${sim.afterExposure}` }),
            el('div', { className: 'bar-track' }, [
              el('div', { className: 'bar-fill bar-after', style: `width: ${Math.round((sim.afterExposure / maxExp) * 100)}%` })
            ])
          ])
        ]),
        el('div', { className: 'compare-card' }, [
          el('h4', { textContent: t.impact.emissionsLabel }),
          el('div', { className: 'compare-row' }, [
            el('span', { textContent: `${t.impact.before}: ${sim.beforeCo2eKg} kg` }),
            el('div', { className: 'bar-track' }, [
              el('div', { className: 'bar-fill bar-before', style: `width: ${Math.round((sim.beforeCo2eKg / maxCo2) * 100)}%` })
            ])
          ]),
          el('div', { className: 'compare-row' }, [
            el('span', { textContent: `${t.impact.after}: ${sim.afterCo2eKg} kg` }),
            el('div', { className: 'bar-track' }, [
              el('div', { className: 'bar-fill bar-after', style: `width: ${Math.round((sim.afterCo2eKg / maxCo2) * 100)}%` })
            ])
          ])
        ])
      ])
    );
  }

  function makeToggle(id, labelText, key) {
    const input = el('input', {
      type: 'checkbox',
      id,
      checked: toggles[key],
      onChange: (e) => {
        toggles[key] = e.target.checked;
        updateResults();
        announce(t.impact.simTitle);
      }
    });
    return el('label', { className: 'toggle-row', for: id }, [input, el('span', { textContent: labelText })]);
  }

  const commuteSelect = el('select', {
    id: 'sim-commute',
    onChange: (e) => {
      toggles.commuteSwap = e.target.value;
      updateResults();
    }
  }, [
    el('option', { value: 'keep', textContent: t.impact.keepCurrent }),
    el('option', { value: 'metro-train', textContent: t.settings.commuteOptions['metro-train'], selected: true }),
    el('option', { value: 'bus', textContent: t.settings.commuteOptions.bus }),
    el('option', { value: 'carpool', textContent: 'Carpool (2+)' }),
    el('option', { value: 'wfh', textContent: t.settings.commuteOptions.wfh })
  ]);

  const simCard = el('section', { className: 'card' }, [
    el('h2', { textContent: t.impact.simTitle }),
    el('div', { className: 'sim-controls' }, [
      makeToggle('sim-n95', t.impact.toggleN95, 'useN95'),
      makeToggle('sim-purifier', t.impact.togglePurifier, 'runPurifier'),
      makeToggle('sim-windows', t.impact.toggleWindows, 'closeWindows'),
      makeToggle('sim-exercise', t.impact.toggleExercise, 'shiftExercise'),
      el('div', { className: 'field-row' }, [
        el('label', { for: 'sim-commute', textContent: t.impact.commuteSelect }),
        commuteSelect
      ])
    ]),
    resultsBox,
    el('details', { className: 'formula-details' }, [
      el('summary', { textContent: t.impact.howCalculated }),
      el('p', { className: 'small-note', textContent: t.impact.formulaText })
    ])
  ]);

  updateResults();
  frag.appendChild(simCard);
  container.appendChild(frag);
}

