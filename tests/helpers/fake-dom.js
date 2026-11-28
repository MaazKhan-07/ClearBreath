/**
 * @module tests/helpers/fake-dom
 * @description Minimal DOM stub for testing UI modules in Node.js without a browser.
 * Sets up globalThis.document and globalThis.window; call teardown after each test.
 */

/**
 * Create a minimal fake DOM node.
 * @param {string} tag
 * @returns {object}
 */
function makeNode(tag) {
  const node = {
    tag,
    textContent: '',
    className: '',
    children: [],
    attrs: {},
    classList: {
      _set: new Set(),
      add(...cls) { for (const c of cls) node.classList._set.add(c); },
      remove(...cls) { for (const c of cls) node.classList._set.delete(c); },
      contains(c) { return node.classList._set.has(c); },
      toggle(c, force) {
        if (force === true || (force === undefined && !node.classList._set.has(c))) node.classList._set.add(c);
        else node.classList._set.delete(c);
      }
    },
    style: {},
    setAttribute(k, v) { node.attrs[k] = String(v); },
    getAttribute(k) { return node.attrs[k] ?? null; },
    removeAttribute(k) { delete node.attrs[k]; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(node.attrs, k); },
    appendChild(child) { node.children.push(child); return child; },
    removeChild(child) {
      const idx = node.children.indexOf(child);
      if (idx !== -1) node.children.splice(idx, 1);
      return child;
    },
    addEventListener() {},
    removeEventListener() {},
    focus() {},
    get firstChild() { return node.children[0] ?? null; },
    querySelectorAll(sel) {
      // Very limited: match by id (#x) or tag
      const results = [];
      function walk(n) {
        if (!n || !n.children) return;
        for (const c of n.children) {
          if (sel.startsWith('#') && c.attrs?.id === sel.slice(1)) results.push(c);
          else if (!sel.startsWith('#') && !sel.startsWith('.') && c.tag === sel) results.push(c);
          walk(c);
        }
      }
      walk(node);
      return results;
    },
    querySelector(sel) { return node.querySelectorAll(sel)[0] ?? null; }
  };
  return node;
}

/** @type {object} */
let _root;
/** @type {Map<string, object>} */
let _byId;

/**
 * Install the fake DOM into globalThis for the duration of a test block.
 */
export function setupFakeDom() {
  _byId   = new Map();
  _root   = makeNode('html');

  globalThis.document = {
    createElement: (tag) => makeNode(tag),
    createTextNode: (t)  => ({ text: String(t), textContent: String(t) }),
    createElementNS: (_ns, tag) => makeNode(tag),
    createDocumentFragment: () => {
      const frag = makeNode('#document-fragment');
      frag.appendChild = (c) => { frag.children.push(c); return c; };
      return frag;
    },
    getElementById: (id) => _byId.get(id) ?? null,
    querySelectorAll: (sel) => _root.querySelectorAll(sel),
    querySelector:    (sel) => _root.querySelector(sel),
    documentElement: { lang: 'en', setAttribute() {}, getAttribute() { return null; } }
  };

  globalThis.window = { location: { hash: '#today' } };
}

/**
 * Register a fake DOM element so getElementById works.
 * @param {string} id
 * @param {string} [tag]
 * @returns {object}
 */
export function registerEl(id, tag = 'div') {
  const node = makeNode(tag);
  node.attrs.id = id;
  _byId.set(id, node);
  return node;
}

/**
 * Remove the fake DOM from globalThis.
 */
export function teardownFakeDom() {
  delete globalThis.document;
  delete globalThis.window;
}

