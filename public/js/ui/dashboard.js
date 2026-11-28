import { el, iconForShape } from './dom.js';
import { renderHourlyChart, renderOutlookBarChart } from './charts.js';
import { CITIES, CITY_IDS } from '../data/cities.js';
import { buildCoachSummary } from '../engine/assistant.js';
import { simulateImpact } from '../engine/impact.js';

/**
 * Render the Today dashboard tab.
 * @param {HTMLElement} container
 * @param {object} ctx
 */
export function renderDashboard(container, ctx) {
  const { cityData, category, riskInfo, windows, plan, indoorHacks, state, t, lang } = ctx;
  const isHi = lang === 'hi', cityName = isHi ? cityData.nameHi : cityData.nameEn;
  const coachSummary = buildCoachSummary(cityData, state.profile, riskInfo, windows, lang);
  const sim = simulateImpact(cityData, state.profile, { useN95: true, runPurifier: true, closeWindows: true, shiftExercise: true, commuteSwap: 'metro-train' }, lang);

  const hero = el('section', { className: `hero-card hero-${category.token}`, 'aria-labelledby': 'view-heading' }, [
    el('div', { className: 'hero-top' }, [
      el('div', {}, [
        el('p', { className: 'eyebrow', textContent: `${cityName} · ${t.today.outdoorAqi}` }),
        el('h2', { id: 'view-heading', tabindex: '-1', textContent: t.today.title }),
        el('div', { className: 'aqi-badge-row' }, [
          iconForShape(category.iconShape, 24),
          el('span', { className: 'aqi-number', textContent: String(cityData.aqi) }),
          el('span', { className: 'aqi-cat-label', textContent: isHi ? category.labelHi : category.label })
        ]),
        el('p', { className: 'muted-text', textContent: isHi ? category.descriptionHi : category.description })
      ]),
      el('div', { className: 'risk-panel' }, [
        el('div', { className: 'stat-line' }, [el('span', { textContent: `${t.today.effectiveAqi}: ` }), el('strong', { textContent: String(riskInfo.effectiveAqi) })]),
        el('div', { className: 'stat-line' }, [el('span', { textContent: `${t.today.riskTier}: ` }), el('strong', { textContent: `Tier ${riskInfo.tier} (${isHi ? riskInfo.labelHi : riskInfo.label})` })]),
        el('div', { className: 'stat-line' }, [el('span', { textContent: `${t.today.multiplier}: ` }), el('strong', { textContent: `${riskInfo.multiplier}x` })]),
        el('p', { className: 'small-note', textContent: `${t.today.whyMultiplier}: ${(isHi ? riskInfo.reasonsHi : riskInfo.reasons).join('; ')}` })
      ])
    ]),
    el('div', { className: 'coach-box' }, [el('strong', { textContent: `${t.today.coachSummary}: ` }), el('span', { textContent: coachSummary })]),
    el('div', { className: 'window-pills' }, [
      el('span', { className: 'pill pill-good', textContent: `${t.today.cleanestWindow}: ${windows.best.label} (AQI ~${windows.best.avgAqi})` }),
      el('span', { className: 'pill pill-bad', textContent: `${t.today.worstWindow}: ${windows.worst.label} (AQI ~${windows.worst.avgAqi})` }),
      el('span', { className: 'pill', textContent: `${t.today.dominant}: ${cityData.dominantPollutant} · ${cityData.tempC}°C, ${cityData.humidity}%, ${cityData.windKmh} km/h` })
    ])
  ]);

  const bestMoves = [indoorHacks[0], indoorHacks[1], plan[1]].filter(Boolean).slice(0, 3);
  const top3 = el('section', { className: 'card' }, [
    el('h3', { textContent: t.today.topActionsTitle }),
    el('ol', { className: 'top-actions-list' }, bestMoves.map((m) => el('li', { className: 'action-item' }, [el('strong', { textContent: `${m.title}: ` }), el('span', { textContent: m.impactLine || m.action })])))
  ]);

  const driversCard = el('section', { className: 'card' }, [
    el('h3', { textContent: t.today.whyAirBad }),
    el('p', { textContent: isHi ? cityData.driversHi : cityData.driversEn }),
    el('p', { className: 'small-note', textContent: `${t.today.cityAction}: ${isHi ? cityData.cityActionHi : cityData.cityActionEn}` }),
    el('hr', { className: 'divider' }),
    el('h3', { textContent: t.today.choiceToImpact }),
    el('p', { className: 'small-note', textContent: sim.summary })
  ]);

  const pollutants = [['PM2.5', cityData.pm25, 'ug/m3', 350], ['PM10', cityData.pm10, 'ug/m3', 450], ['NO2', cityData.no2, 'ppb', 150], ['O3', cityData.o3, 'ppb', 120]];
  const pollCard = el('section', { className: 'card' }, [
    el('h3', { textContent: t.today.pollutantsTitle }),
    el('div', { className: 'pollutant-grid' }, pollutants.map(([name, val, unit, max]) =>
      el('div', { className: 'pollutant-row' }, [
        el('div', { className: 'pollutant-meta' }, [el('span', { textContent: name }), el('span', { textContent: `${val} ${unit}` })]),
        el('div', { className: 'bar-track', role: 'progressbar', 'aria-valuenow': val, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-label': `${name} ${val} ${unit}` }, [
          el('div', { className: 'bar-fill', style: `width: ${Math.min(100, Math.round((val / max) * 100))}%` })
        ])
      ])
    ))
  ]);

  const cityCompCard = el('section', { className: 'card' }, [
    el('h3', { textContent: t.today.cityComparison }),
    el('table', { className: 'data-table' }, [
      el('caption', { className: 'sr-only', textContent: t.today.cityComparison }),
      el('thead', {}, el('tr', {}, [el('th', { scope: 'col', textContent: 'City' }), el('th', { scope: 'col', textContent: 'AQI' }), el('th', { scope: 'col', textContent: 'Main' })])),
      el('tbody', {}, CITY_IDS.map((id) => {
        const c = CITIES[id];
        return el('tr', { className: id === cityData.id ? 'row-highlight' : '' }, [el('td', { textContent: isHi ? c.nameHi : c.nameEn }), el('td', { textContent: String(c.aqi) }), el('td', { textContent: c.dominantPollutant })]);
      }))
    ])
  ]);

  const hourlyCard = el('section', { className: 'card' }, [el('h3', { textContent: t.today.hourlyTitle }), renderHourlyChart(cityData.hourlyAqi, windows, t.today.hourlyTitle, t.today.dataTableSummary)]);
  const outlookCard = el('section', { className: 'card' }, [el('h3', { textContent: t.today.outlookTitle }), renderOutlookBarChart(cityData.outlook7Day, t.today.outlookTitle, t.today.dataTableSummary)]);

  const frag = document.createDocumentFragment();
  frag.appendChild(hero);
  frag.appendChild(el('div', { className: 'grid-2' }, [top3, driversCard]));
  frag.appendChild(el('div', { className: 'grid-2' }, [pollCard, cityCompCard]));
  frag.appendChild(el('div', { className: 'grid-2' }, [hourlyCard, outlookCard]));
  container.appendChild(frag);
}
