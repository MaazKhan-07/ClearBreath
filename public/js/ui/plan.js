import { el } from './dom.js';

export function renderPlan(container, ctx) {
  const { plan, t } = ctx;
  const frag = document.createDocumentFragment();

  frag.appendChild(el('section', { className: 'card' }, [
    el('h2', { textContent: t.plan.title }),
    el('p', { className: 'muted-text', textContent: t.plan.subtitle })
  ]));

  const list = el('ol', { className: 'timeline-list' });
  for (const block of plan) {
    const tagLabel = t.plan.impactLabels[block.impactTag] || t.plan.impactLabels.both;
    list.appendChild(
      el('li', { className: 'card timeline-item' }, [
        el('div', { className: 'timeline-head' }, [
          el('span', { className: 'time-badge', textContent: block.timeRange }),
          el('h3', { textContent: block.title }),
          el('span', { className: `impact-tag tag-${block.impactTag}`, textContent: tagLabel })
        ]),
        el('p', { className: 'action-headline', textContent: block.action }),
        el('p', { className: 'muted-text', textContent: block.why })
      ])
    );
  }

  frag.appendChild(list);
  container.appendChild(frag);
}

