import { getCityData } from './data/cities.js';
import { PERSONAS } from './data/personas.js';
import { STRINGS } from './i18n.js';
import { clearState, loadState, saveState } from './state.js';
import { findBestAndWorstWindows, getAqiCategory, getRiskTier } from './engine/aqi.js';
import { generateDailyPlan } from './engine/plan.js';
import { getIndoorRecommendations } from './engine/indoor.js';
import { getSustainableSwaps } from './engine/swaps.js';
import { clearContainer } from './ui/dom.js';

const TAB_LOADERS = {
  today: () => import('./ui/dashboard.js').then((m) => m.renderDashboard),
  plan: () => import('./ui/plan.js').then((m) => m.renderPlan),
  indoor: () => import('./ui/indoor.js').then((m) => m.renderIndoor),
  swaps: () => import('./ui/swaps.js').then((m) => m.renderSwaps),
  impact: () => import('./ui/impact.js').then((m) => m.renderImpact),
  chat: () => import('./ui/chat.js').then((m) => m.renderChat),
  settings: () => import('./ui/settings.js').then((m) => m.renderSettings)
};

let state = loadState();
let aiAvailable = false;
let currentTab = 'today';

const tabRoot = document.getElementById('tab-root');
const announcer = document.getElementById('live-announcer');
const scenarioSelect = document.getElementById('scenario-select');
const langToggle = document.getElementById('lang-toggle');
const themeToggle = document.getElementById('theme-toggle');

function announce(message) {
  if (!announcer) return;
  announcer.textContent = '';
  setTimeout(() => {
    announcer.textContent = String(message || '');
  }, 30);
}

function applyAppearance() {
  const lang = state.profile.language || 'en';
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-theme', state.theme || 'auto');
  document.documentElement.setAttribute('data-text-size', state.textSize || '100');

  const t = STRINGS[lang] || STRINGS.en;
  document.getElementById('skip-link').textContent = t.skipToContent;
  document.getElementById('demo-banner-text').textContent = t.demoBanner;
  document.getElementById('app-tagline').textContent = t.tagline;
  document.getElementById('scenario-label').textContent = t.scenarioLabel;
  document.getElementById('health-disclaimer').textContent = t.healthDisclaimer;
  document.getElementById('ai-status-badge').textContent = aiAvailable ? t.aiBadgeOn : t.aiBadgeOff;

  if (scenarioSelect) {
    scenarioSelect.value = state.scenario;
    for (const opt of scenarioSelect.options) {
      if (t.scenarios[opt.value]) {
        opt.textContent = t.scenarios[opt.value];
      }
    }
  }

  if (langToggle) {
    langToggle.textContent = lang === 'en' ? 'हिन्दी' : 'English';
  }

  const navLinks = document.querySelectorAll('#nav-list a[data-tab]');
  for (const link of navLinks) {
    const key = link.getAttribute('data-tab');
    if (t.tabs[key]) {
      link.textContent = t.tabs[key];
    }
    if (key === currentTab) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function buildRenderContext() {
  const lang = state.profile.language || 'en';
  const t = STRINGS[lang] || STRINGS.en;
  const cityData = getCityData(state.profile.city, state.scenario);
  const category = getAqiCategory(cityData.aqi);
  const riskInfo = getRiskTier(cityData.aqi, state.profile);
  const windows = findBestAndWorstWindows(cityData.hourlyAqi);
  const plan = generateDailyPlan(cityData, state.profile, riskInfo, windows, lang);
  const indoorHacks = getIndoorRecommendations(state.profile, riskInfo, windows, cityData, lang);
  const swaps = getSustainableSwaps(state.profile, riskInfo, lang);

  return {
    state,
    lang,
    t,
    aiAvailable,
    cityData,
    category,
    riskInfo,
    windows,
    plan,
    indoorHacks,
    swaps,
    announce,
    onToggleHack: (hackId, checked) => {
      const next = new Set(state.checkedHacks || []);
      if (checked) next.add(hackId);
      else next.delete(hackId);
      state = { ...state, checkedHacks: [...next] };
      saveState(state);
      renderCurrentTab();
    },
    onUpdateState: (patch) => {
      state = { ...state, ...patch };
      saveState(state);
      applyAppearance();
      renderCurrentTab();
    },
    onLoadPersona: (personaId) => {
      const found = PERSONAS.find((p) => p.id === personaId);
      if (!found) return;
      state = {
        ...state,
        personaId: found.id,
        profile: { ...found.profile, language: state.profile.language }
      };
      saveState(state);
      applyAppearance();
      renderCurrentTab();
    },
    onDeleteData: () => {
      state = clearState();
      applyAppearance();
      renderCurrentTab();
    }
  };
}

async function renderCurrentTab() {
  const loader = TAB_LOADERS[currentTab] || TAB_LOADERS.today;
  const renderFn = await loader();
  const ctx = buildRenderContext();
  clearContainer(tabRoot);
  renderFn(tabRoot, ctx);
}

function syncTabFromHash() {
  const hash = (window.location.hash || '#today').replace('#', '');
  currentTab = TAB_LOADERS[hash] ? hash : 'today';
  applyAppearance();
  renderCurrentTab();
}

async function checkAiHealth() {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      aiAvailable = Boolean(data?.ai);
    }
  } catch {
    aiAvailable = false;
  }
  applyAppearance();
}

if (scenarioSelect) {
  scenarioSelect.addEventListener('change', (e) => {
    state = { ...state, scenario: e.target.value };
    saveState(state);
    renderCurrentTab();
    announce(`${STRINGS[state.profile.language].scenarioLabel}: ${e.target.value}`);
  });
}

if (langToggle) {
  langToggle.addEventListener('click', () => {
    const nextLang = state.profile.language === 'en' ? 'hi' : 'en';
    state = { ...state, profile: { ...state.profile, language: nextLang } };
    saveState(state);
    applyAppearance();
    renderCurrentTab();
  });
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const order = ['auto', 'light', 'dark', 'high-contrast'];
    const idx = order.indexOf(state.theme);
    const nextTheme = order[(idx + 1) % order.length];
    state = { ...state, theme: nextTheme };
    saveState(state);
    applyAppearance();
    announce(`Theme: ${nextTheme}`);
  });
}

window.addEventListener('hashchange', syncTabFromHash);

applyAppearance();
syncTabFromHash();
checkAiHealth();

