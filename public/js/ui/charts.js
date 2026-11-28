import { el, svgEl } from './dom.js';

/**
 * Render 24-hour hourly AQI SVG line/area chart with cleanest and worst 2-hr windows highlighted,
 * plus an accessible data table alternative.
 */
export function renderHourlyChart(hourlyAqi, windows, titleText, tableToggleLabel) {
  const width = 640;
  const height = 200;
  const padL = 38;
  const padR = 14;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(100, ...hourlyAqi) * 1.1;
  const xFor = (hr) => padL + (hr / 23) * plotW;
  const yFor = (val) => padT + plotH - (val / maxVal) * plotH;

  const points = hourlyAqi.map((v, i) => `${xFor(i).toFixed(1)},${yFor(v).toFixed(1)}`).join(' ');

  const bestX = xFor(windows.best.startHour);
  const bestW = xFor(Math.min(23, windows.best.endHour)) - bestX;
  const worstX = xFor(windows.worst.startHour);
  const worstW = xFor(Math.min(23, windows.worst.endHour)) - worstX;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    class: 'chart-svg'
  }, [
    svgEl('title', {}, titleText),
    svgEl('desc', {}, `24-hour simulated AQI chart. Cleanest window: ${windows.best.label} (avg ${windows.best.avgAqi}). Worst window: ${windows.worst.label} (avg ${windows.worst.avgAqi}).`),
    svgEl('rect', {
      x: bestX,
      y: padT,
      width: Math.max(16, bestW),
      height: plotH,
      class: 'chart-window-best'
    }),
    svgEl('rect', {
      x: worstX,
      y: padT,
      width: Math.max(16, worstW),
      height: plotH,
      class: 'chart-window-worst'
    }),
    svgEl('line', { x1: padL, y1: padT + plotH, x2: width - padR, y2: padT + plotH, class: 'chart-axis' }),
    svgEl('line', { x1: padL, y1: padT, x2: padL, y2: padT + plotH, class: 'chart-axis' }),
    svgEl('polyline', { fill: 'none', points, class: 'chart-line' })
  ]);

  for (const hr of [0, 6, 12, 15, 18, 23]) {
    svg.appendChild(
      svgEl('text', { x: xFor(hr), y: height - 8, 'text-anchor': 'middle', class: 'chart-label' }, `${String(hr).padStart(2, '0')}:00`)
    );
  }
  for (const val of [0, Math.round(maxVal / 2), Math.round(maxVal)]) {
    svg.appendChild(
      svgEl('text', { x: padL - 6, y: yFor(val) + 4, 'text-anchor': 'end', class: 'chart-label' }, String(val))
    );
  }

  const rows = hourlyAqi.map((val, hr) =>
    el('tr', {}, [
      el('td', { textContent: `${String(hr).padStart(2, '0')}:00` }),
      el('td', { textContent: String(val) })
    ])
  );

  const tableDetails = el('details', { className: 'chart-table-details' }, [
    el('summary', { textContent: tableToggleLabel }),
    el('table', { className: 'data-table' }, [
      el('thead', {}, el('tr', {}, [el('th', { textContent: 'Hour' }), el('th', { textContent: 'Simulated AQI' })])),
      el('tbody', {}, rows)
    ])
  ]);

  return el('div', { className: 'chart-wrap' }, [svg, tableDetails]);
}

/**
 * Render 7-day simulated AQI bar chart with accessible summary table.
 */
export function renderOutlookBarChart(outlook7Day, titleText, tableToggleLabel) {
  const days = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
  const width = 420;
  const height = 160;
  const padL = 34;
  const padB = 26;
  const padT = 16;
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const maxVal = Math.max(100, ...outlook7Day) * 1.15;
  const barSlot = plotW / outlook7Day.length;
  const barW = Math.min(34, barSlot * 0.65);

  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    class: 'chart-svg'
  }, [
    svgEl('title', {}, titleText),
    svgEl('desc', {}, `7-day simulated AQI outlook: ${outlook7Day.map((v, i) => `${days[i]} ${v}`).join(', ')}.`)
  ]);

  outlook7Day.forEach((val, idx) => {
    const h = (val / maxVal) * plotH;
    const x = padL + idx * barSlot + (barSlot - barW) / 2;
    const y = padT + plotH - h;
    svg.appendChild(svgEl('rect', { x, y, width: barW, height: h, rx: 4, class: 'chart-bar' }));
    svg.appendChild(svgEl('text', { x: x + barW / 2, y: Math.max(12, y - 4), 'text-anchor': 'middle', class: 'chart-label' }, String(val)));
    svg.appendChild(svgEl('text', { x: x + barW / 2, y: height - 8, 'text-anchor': 'middle', class: 'chart-label' }, days[idx]));
  });

  const tableDetails = el('details', { className: 'chart-table-details' }, [
    el('summary', { textContent: tableToggleLabel }),
    el('table', { className: 'data-table' }, [
      el('thead', {}, el('tr', {}, [el('th', { textContent: 'Day' }), el('th', { textContent: 'Simulated AQI' })])),
      el('tbody', {}, outlook7Day.map((v, i) => el('tr', {}, [el('td', { textContent: days[i] }), el('td', { textContent: String(v) })])))
    ])
  ]);

  return el('div', { className: 'chart-wrap' }, [svg, tableDetails]);
}

