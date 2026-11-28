import { el } from './dom.js';

/**
 * Render the Indoor Air hacks tab with quantified impact and locally saved checklist.
 * @param {HTMLElement} container
 * @param {object} ctx
 */
export function renderIndoor(container, ctx) {
  const { indoorHacks, state, onToggleHack, t } = ctx;
  const checkedSet = new Set(state.checkedHacks || []);
  const frag = document.createDocumentFragment();

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { id: 'view-heading', tabindex: '-1', textContent: t.indoor.title }),
    el('p', { className: 'muted-text', textContent: t.indoor.subtitle })
  ]));

  const grid = el('div', { className: 'cards-grid' });
  for (const hack of indoorHacks) {
    const isChecked = checkedSet.has(hack.id);
    const checkboxId = `hack-${hack.id}`;

    const checkbox = el('input', {
      type: 'checkbox',
      id: checkboxId,
      checked: isChecked,
      onChange: (e) => onToggleHack(hack.id, e.target.checked)
    });

    grid.appendChild(
      el('article', { className: `card hack-card ${isChecked ? 'is-done' : ''}` }, [
        el('div', { className: 'hack-head' }, [
          el('h3', { textContent: hack.title }),
          el('label', { className: 'check-pill', for: checkboxId }, [checkbox, el('span', { textContent: t.indoor.markDone })])
        ]),
        el('div', { className: 'meta-pills' }, [
          el('span', { className: 'pill', textContent: `${t.indoor.effect}: ${t.indoor.levels[hack.expectedEffect]}` }),
          el('span', { className: 'pill', textContent: `${t.indoor.cost}: ${t.indoor.levels[hack.costLevel]}` }),
          el('span', { className: 'pill', textContent: `${t.indoor.effort}: ${t.indoor.levels[hack.effortLevel]}` })
        ]),
        el('p', { className: 'impact-line', textContent: hack.impactLine }),
        el('ol', { className: 'step-list' }, hack.steps.map((s) => el('li', { textContent: s }))),
        el('details', { className: 'why-details' }, [
          el('summary', { textContent: t.indoor.whyWorks }),
          el('p', { className: 'small-note', textContent: hack.whyWorks })
        ])
      ])
    );
  }

  frag.appendChild(grid);
  container.appendChild(frag);
}
