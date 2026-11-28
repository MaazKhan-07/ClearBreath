import { el } from './dom.js';

export function renderSwaps(container, ctx) {
  const { swaps, t } = ctx;
  const frag = document.createDocumentFragment();

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { textContent: t.swaps.title }),
    el('p', { className: 'muted-text', textContent: t.swaps.subtitle })
  ]));

  const grid = el('div', { className: 'cards-grid' });
  for (const item of swaps) {
    grid.appendChild(
      el('article', { className: 'card swap-card' }, [
        el('div', { className: 'hack-head' }, [
          el('h3', { textContent: item.title }),
          el('span', {
            className: `pill ${item.isCommunity ? 'pill-community' : ''}`,
            textContent: item.isCommunity ? t.swaps.communityBadge : t.swaps.personalBadge
          })
        ]),
        el('p', { textContent: item.description }),
        el('div', { className: 'meta-pills' }, [
          el('span', { className: 'pill pill-good', textContent: `${t.swaps.co2Saved}: ~${item.co2eSavedKgPerWeek} kg` })
        ]),
        el('p', { className: 'small-note', textContent: item.exposureBenefit })
      ])
    );
  }

  frag.appendChild(grid);
  container.appendChild(frag);
}

