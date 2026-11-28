/**
 * @module dom
 * @description Safe DOM element creation helpers. Never uses innerHTML.
 */

/**
 * Create an HTML element with attributes, event listeners, and children.
 * @param {string} tag
 * @param {Record<string, unknown>} [attrs]
 * @param {Array<Node|string|number|null|undefined|false>|Node|string} [children]
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'className') node.className = String(value);
    else if (key === 'textContent') node.textContent = String(value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, String(value));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return node;
}

/**
 * Create an SVG element in the SVG namespace.
 * @param {string} tag
 * @param {Record<string, unknown>} [attrs]
 * @param {Array<Node|string|null|undefined>|Node|string} [children]
 * @returns {SVGElement}
 */
export function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined && value !== null) node.setAttribute(key, String(value));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (!child) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

/**
 * Remove all child nodes from a container element.
 * @param {HTMLElement} container
 */
export function clearContainer(container) {
  while (container.firstChild) container.removeChild(container.firstChild);
}

/**
 * Create a decorative geometric SVG icon representing an AQI category shape.
 * @param {string} shape
 * @param {number} [size]
 * @returns {SVGElement}
 */
export function iconForShape(shape, size = 20) {
  const s = svgEl('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'aqi-shape-icon' });
  if (shape === 'circle') s.appendChild(svgEl('circle', { cx: 12, cy: 12, r: 9, fill: 'currentColor' }));
  else if (shape === 'triangle') s.appendChild(svgEl('polygon', { points: '12,3 22,20 2,20', fill: 'currentColor' }));
  else if (shape === 'diamond') s.appendChild(svgEl('polygon', { points: '12,2 22,12 12,22 2,12', fill: 'currentColor' }));
  else if (shape === 'octagon') s.appendChild(svgEl('polygon', { points: '7,2 17,2 22,7 22,17 17,22 7,22 2,17 2,7', fill: 'currentColor' }));
  else {
    s.appendChild(svgEl('polygon', { points: '12,2 22,20 2,20', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5 }));
    s.appendChild(svgEl('line', { x1: 12, y1: 8, x2: 12, y2: 14, stroke: 'currentColor', 'stroke-width': 2.5 }));
    s.appendChild(svgEl('circle', { cx: 12, cy: 17.5, r: 1.3, fill: 'currentColor' }));
  }
  return s;
}
