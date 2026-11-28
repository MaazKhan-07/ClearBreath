// Application bootstrap: lazy tab routing, focus management, and header controls.

import { getCityData } from './data/cities.js';
import { PERSONAS } from './data/personas.js';
import { STRINGS } from './i18n.js';
import { createStore } from './state.js';
import { findBestAndWorstWindows, getAqiCategory, getRiskTier } from './engine/aqi.js';
import { generateDailyPlan } from './engine/plan.js';
import { getIndoorRecommendations } from './engine/indoor.js';
import { getSustainableSwaps } from './engine/swaps.js';
import { clearContainer } from './ui/dom.js';

const TAB_LOADERS = {
  today:    () => import('./ui/dashboard.js').then((m) => m.renderDashboard),
  plan:     () => import('./ui/plan.js').then((m) => m.renderPlan),
  indoor:   () => import('./ui/indoor.js').then((m) => m.renderIndoor),
  swaps:    () => import('./ui/swaps.js').then((m) => m.renderSwaps),
  impact:   () => import('./ui/impact.js').then((m) => m.renderImpact),
  chat:     () => import('./ui/chat.js').then((m) => m.renderChat),
  settings: () => import('./ui/settings.js').then((m) => m.renderSettings)
};

const store = createStore();
let aiAvailable = false;
let currentTab = 'today';

const tabRoot = document.getElementById('tab-root');
const announcer = document.getElementById('live-announcer');
const scenarioSelect = document.getElementById('scenario-select');
const langToggle = document.getElementById('lang-toggle');
const themeToggle = document.getElementById('theme-toggle');

/**
 * Announce a message politely via the screen-reader live region.
 * @param {string} message
 */
function announce(message) {
  if (!announcer) return;
  announcer.textContent = '';
  setTimeout(() => { announcer.textContent = String(message || ''); }, 30);
}

function applyAppearance() {
  const state = store.get();
  const lang = state.profile.language || 'en';
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-theme', state.theme || 'auto');
  document.documentElement.setAttribute('data-text-size', state.textSize || '100');

  const t = STRINGS[lang] || STRINGS.en;
  document.title = `${t.appName} — ${t.tabs[currentTab] || t.tabs.today}`;
  document.getElementById('skip-link').textContent = t.skipToContent;
  document.getElementById('demo-banner-text').textContent = t.demoBanner;
  document.getElementById('app-tagline').textContent = t.tagline;
  document.getElementById('scenario-label').textContent = t.scenarioLabel;
  document.getElementById('health-disclaimer').textContent = t.healthDisclaimer;
  document.getElementById('ai-status-badge').textContent = aiAvailable ? t.aiBadgeOn : t.aiBadgeOff;

  if (scenarioSelect) {
    scenarioSelect.value = state.scenario;
    for (const opt of scenarioSelect.options) {
      if (t.scenarios[opt.value]) opt.textContent = t.scenarios[opt.value];
    }
  }
  if (langToggle) {
    const span = langToggle.querySelector('span');
    (span || langToggle).textContent = lang === 'en' ? 'हिन्दी' : 'English';
    if (span) span.setAttribute('lang', lang === 'en' ? 'hi' : 'en');
    langToggle.setAttribute('aria-pressed', String(lang === 'hi'));
    langToggle.setAttribute('aria-label', lang === 'en' ? 'Switch to Hindi' : 'Switch to English');
  }

  const navLinks = document.querySelectorAll('#nav-list a[data-tab]');
  for (const link of navLinks) {
    const key = link.getAttribute('data-tab');
    if (t.tabs[key]) link.textContent = t.tabs[key];
    if (key === currentTab) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function buildRenderContext() {
  const state = store.get();
  const lang = state.profile.language || 'en';
  const t = STRINGS[lang] || STRINGS.en;
  const cityData = getCityData(state.profile.city, state.scenario);
  const category = getAqiCategory(cityData.aqi);
  const riskInfo = getRiskTier(cityData.aqi, state.profile);
  const windows = findBestAndWorstWindows(cityData.hourlyAqi);

  return {
    state, lang, t, aiAvailable, cityData, category, riskInfo, windows,
    plan:        generateDailyPlan(cityData, state.profile, riskInfo, windows, lang),
    indoorHacks: getIndoorRecommendations(state.profile, riskInfo, windows, cityData, lang),
    swaps:       getSustainableSwaps(state.profile, riskInfo, lang),
    announce,
    onToggleHack: (hackId, checked) => {
      const next = new Set(store.get().checkedHacks || []);
      if (checked) next.add(hackId);
      else next.delete(hackId);
      store.set({ checkedHacks: [...next] });
    },
    onUpdateState: (patch) => store.set(patch),
    onLoadPersona: (personaId) => {
      const found = PERSONAS.find((p) => p.id === personaId);
      if (!found) return;
      store.set({ personaId: found.id, profile: { ...found.profile, language: store.get().profile.language } });
    },
    onDeleteData: () => {
      store.reset();
      const heading = document.getElementById('view-heading');
      if (heading) heading.focus();
    }
  };
}

async function renderCurrentTab(moveFocus = false) {
  try {
    const loader = TAB_LOADERS[currentTab] || TAB_LOADERS.today;
    const renderFn = await loader();
    const ctx = buildRenderContext();
    clearContainer(tabRoot);
    renderFn(tabRoot, ctx);
    if (moveFocus) {
      const heading = document.getElementById('view-heading');
      if (heading) heading.focus();
    }
  } catch {
    announce('Unable to render this view. Please reload.');
  }
}

function syncTabFromHash(moveFocus = false) {
  const hash = (window.location.hash || '#today').replace('#', '');
  currentTab = TAB_LOADERS[hash] ? hash : 'today';
  applyAppearance();
  renderCurrentTab(moveFocus);
}

async function checkAiHealth() {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (res.ok) aiAvailable = Boolean((await res.json())?.ai);
  } catch {
    // Static hosting without /api: offline local engine remains active.
    aiAvailable = false;
  }
  applyAppearance();
}

store.subscribe(() => {
  applyAppearance();
  renderCurrentTab(false);
});

if (scenarioSelect) {
  scenarioSelect.addEventListener('change', (e) => {
    store.set({ scenario: e.target.value });
    announce(`${STRINGS[store.get().profile.language].scenarioLabel}: ${e.target.value}`);
  });
}

if (langToggle) {
  langToggle.addEventListener('click', () => {
    const cur = store.get();
    const nextLang = cur.profile.language === 'en' ? 'hi' : 'en';
    store.set({ profile: { ...cur.profile, language: nextLang } });
  });
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const order = ['auto', 'light', 'dark', 'high-contrast'];
    const nextTheme = order[(order.indexOf(store.get().theme) + 1) % order.length];
    store.set({ theme: nextTheme });
    themeToggle.setAttribute('aria-pressed', nextTheme !== 'auto' ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', `Toggle color theme: currently ${nextTheme}`);
    announce(`Theme: ${nextTheme}`);
  });
}

window.addEventListener('hashchange', () => syncTabFromHash(true));

applyAppearance();
syncTabFromHash(false);
checkAiHealth();
