import { el } from './dom.js';

/**
 * Render the Greener Choices & Community Actions tab.
 * @param {HTMLElement} container
 * @param {object} ctx
 */
export function renderSwaps(container, ctx) {
  const { swaps, state, onUpdateState, t } = ctx;
  const pledged = new Set(state.communityPledges || []);
  const households = 120;
  const communityItems = swaps.filter((s) => s.isCommunity);
  const collectiveCo2 = communityItems
    .filter((s) => pledged.has(s.id))
    .reduce((sum, s) => sum + s.co2eSavedKgPerWeek * Math.round(households / 4), 0);

  const frag = document.createDocumentFragment();

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { id: 'view-heading', tabindex: '-1', textContent: t.swaps.title }),
    el('p', { className: 'muted-text', textContent: t.swaps.subtitle })
  ]));

  // Community Action Tracker
  frag.appendChild(el('section', { className: 'card' }, [
    el('h3', { textContent: t.swaps.communityTrackerTitle }),
    el('p', { className: 'muted-text', textContent: t.swaps.communityTrackerDesc }),
    el('p', { className: 'impact-line', textContent: `Estimated collective saving: ~${Math.round(collectiveCo2)} kg CO2e/week (${pledged.size} active pledges)` }),
    el('div', { className: 'pledge-row' }, communityItems.slice(0, 4).map((c) => {
      const pid = `pledge-${c.id}`;
      return el('label', { className: 'toggle-row', for: pid }, [
        el('input', {
          type: 'checkbox',
          id: pid,
          checked: pledged.has(c.id),
          onChange: (e) => {
            const next = new Set(pledged);
            if (e.target.checked) next.add(c.id);
            else next.delete(c.id);
            onUpdateState({ communityPledges: [...next] });
          }
        }),
        el('span', { textContent: c.title })
      ]);
    }))
  ]));

  const grid = el('div', { className: 'cards-grid' });
  for (const item of swaps) {
    grid.appendChild(
      el('article', { className: 'card swap-card' }, [
        el('div', { className: 'hack-head' }, [
          el('h3', { textContent: item.title }),
          el('span', { className: `pill ${item.isCommunity ? 'pill-community' : ''}`, textContent: item.isCommunity ? t.swaps.communityBadge : t.swaps.personalBadge })
        ]),
        el('p', { textContent: item.description }),
        el('div', { className: 'meta-pills' }, [
          el('span', { className: 'pill pill-good', textContent: `${t.swaps.co2Saved}: ~${item.co2eSavedKgPerWeek} kg` }),
          el('span', { className: 'pill', textContent: `${t.swaps.costLabel}: ${t.indoor.levels[item.costLevel || 'low']}` })
        ]),
        el('p', { className: 'impact-line', textContent: item.impactLine }),
        el('details', { className: 'why-details' }, [
          el('summary', { textContent: t.swaps.whyWorks }),
          el('p', { className: 'small-note', textContent: item.whyWorks })
        ])
      ])
    );
  }

  frag.appendChild(grid);
  container.appendChild(frag);
}
