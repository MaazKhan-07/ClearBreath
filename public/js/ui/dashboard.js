import { el, iconForShape } from './dom.js';
import { renderHourlyChart, renderOutlookBarChart } from './charts.js';

export function renderDashboard(container, ctx) {
  const { cityData, category, riskInfo, windows, plan, t, lang } = ctx;
  const isHi = lang === 'hi';
  const cityName = isHi ? cityData.nameHi : cityData.nameEn;

  const hero = el('section', { className: `hero-card hero-${category.token}`, 'aria-labelledby': 'dash-heading' }, [
    el('div', { className: 'hero-top' }, [
      el('div', {}, [
        el('p', { className: 'eyebrow', textContent: `${cityName} · ${t.today.outdoorAqi}` }),
        el('h2', { id: 'dash-heading', textContent: t.today.title }),
        el('div', { className: 'aqi-badge-row' }, [
          iconForShape(category.iconShape, 24),
          el('span', { className: 'aqi-number', textContent: String(cityData.aqi) }),
          el('span', { className: 'aqi-cat-label', textContent: isHi ? category.labelHi : category.label })
        ]),
        el('p', { className: 'muted-text', textContent: isHi ? category.descriptionHi : category.description })
      ]),
      el('div', { className: 'risk-panel' }, [
        el('div', { className: 'stat-line' }, [
          el('span', { textContent: `${t.today.effectiveAqi}: ` }),
          el('strong', { textContent: String(riskInfo.effectiveAqi) })
        ]),
        el('div', { className: 'stat-line' }, [
          el('span', { textContent: `${t.today.riskTier}: ` }),
          el('strong', { textContent: `Tier ${riskInfo.tier} (${isHi ? riskInfo.labelHi : riskInfo.label})` })
        ]),
        el('div', { className: 'stat-line' }, [
          el('span', { textContent: `${t.today.multiplier}: ` }),
          el('strong', { textContent: `${riskInfo.multiplier}x` })
        ]),
        el('p', { className: 'small-note', textContent: `${t.today.whyMultiplier}: ${(isHi ? riskInfo.reasonsHi : riskInfo.reasons).join('; ')}` })
      ])
    ]),
    el('div', { className: 'window-pills' }, [
      el('span', { className: 'pill pill-good', textContent: `${t.today.cleanestWindow}: ${windows.best.label} (AQI ~${windows.best.avgAqi})` }),
      el('span', { className: 'pill pill-bad', textContent: `${t.today.worstWindow}: ${windows.worst.label} (AQI ~${windows.worst.avgAqi})` }),
      el('span', { className: 'pill', textContent: `${t.today.dominant}: ${cityData.dominantPollutant} · ${t.today.weather}: ${cityData.tempC}°C, ${cityData.humidity}%, ${cityData.windKmh} km/h` })
    ])
  ]);

  // Top 3 actions right now
  const top3 = el('section', { className: 'card' }, [
    el('h2', { textContent: t.today.topActionsTitle }),
    el('ol', { className: 'top-actions-list' }, plan.slice(0, 3).map((block) =>
      el('li', { className: 'action-item' }, [
        el('strong', { textContent: `${block.title} (${block.timeRange}): ` }),
        el('span', { textContent: block.action })
      ])
    ))
  ]);

  // Pollutant breakdown bars
  const pollutants = [
    { name: 'PM2.5', val: cityData.pm25, unit: 'ug/m3', max: 350 },
    { name: 'PM10', val: cityData.pm10, unit: 'ug/m3', max: 450 },
    { name: 'NO2', val: cityData.no2, unit: 'ppb', max: 150 },
    { name: 'O3', val: cityData.o3, unit: 'ppb', max: 120 }
  ];

  const pollCard = el('section', { className: 'card' }, [
    el('h2', { textContent: t.today.pollutantsTitle }),
    el('div', { className: 'pollutant-grid' }, pollutants.map((p) => {
      const pct = Math.min(100, Math.round((p.val / p.max) * 100));
      return el('div', { className: 'pollutant-row' }, [
        el('div', { className: 'pollutant-meta' }, [
          el('span', { textContent: p.name }),
          el('span', { textContent: `${p.val} ${p.unit}` })
        ]),
        el('div', { className: 'bar-track', role: 'progressbar', 'aria-valuenow': p.val, 'aria-valuemin': 0, 'aria-valuemax': p.max, 'aria-label': `${p.name} ${p.val} ${p.unit}` }, [
          el('div', { className: 'bar-fill', style: `width: ${pct}%` })
        ])
      ]);
    }))
  ]);

  const hourlyCard = el('section', { className: 'card' }, [
    el('h2', { textContent: t.today.hourlyTitle }),
    renderHourlyChart(cityData.hourlyAqi, windows, t.today.hourlyTitle, t.today.dataTableSummary)
  ]);

  const outlookCard = el('section', { className: 'card' }, [
    el('h2', { textContent: t.today.outlookTitle }),
    renderOutlookBarChart(cityData.outlook7Day, t.today.outlookTitle, t.today.dataTableSummary)
  ]);

  const frag = document.createDocumentFragment();
  frag.appendChild(hero);
  frag.appendChild(el('div', { className: 'grid-2' }, [top3, pollCard]));
  frag.appendChild(el('div', { className: 'grid-2' }, [hourlyCard, outlookCard]));
  container.appendChild(frag);
}

