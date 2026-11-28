import { CITY_IDS } from './data/cities.js';
import { DEFAULT_WEEK_LOG, PERSONAS } from './data/personas.js';

export const STORAGE_KEY = 'clearbreath_state_v1';
export const SCHEMA_VERSION = 1;

const ALLOWED_CITIES = new Set(CITY_IDS);
const ALLOWED_COMMUTE = new Set([
  'walk',
  'cycle',
  'two-wheeler',
  'car',
  'auto-cab',
  'bus',
  'metro-train',
  'wfh'
]);
const ALLOWED_FUELS = new Set(['lpg', 'induction', 'biomass', 'png']);
const ALLOWED_EXERCISE = new Set(['none', 'light-walk', 'daily-run']);
const ALLOWED_BUDGET = new Set(['low', 'medium', 'high']);
const ALLOWED_MODE = new Set(['family', 'community']);
const ALLOWED_LANG = new Set(['en', 'hi']);
const ALLOWED_THEME = new Set(['auto', 'light', 'dark', 'high-contrast']);
const ALLOWED_TEXT_SIZE = new Set(['100', '125', '150']);
const ALLOWED_SCENARIO = new Set(['severe', 'moderate', 'clean']);

/**
 * Return a fresh default state seeded with Sharma Family (Delhi) and sample week log.
 */
export function getDefaultState() {
  const defaultProfile = { ...PERSONAS[0].profile };
  return {
    version: SCHEMA_VERSION,
    personaId: 'sharma-delhi',
    scenario: 'severe',
    theme: 'auto',
    textSize: '100',
    profile: defaultProfile,
    checkedHacks: [],
    weekLog: DEFAULT_WEEK_LOG.map((d) => ({ ...d }))
  };
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Validate and sanitize a parsed state object against the current schema.
 * Returns default state if version mismatches or structure is invalid.
 * @param {unknown} raw
 */
export function validateState(raw) {
  const def = getDefaultState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return def;
  }
  if (raw.version !== SCHEMA_VERSION) {
    return def;
  }

  const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const dp = def.profile;

  const profile = {
    city: ALLOWED_CITIES.has(p.city) ? p.city : dp.city,
    childrenUnder12: clampInt(p.childrenUnder12, 0, 20, dp.childrenUnder12),
    adults: clampInt(p.adults, 1, 20, dp.adults),
    elders65Plus: clampInt(p.elders65Plus, 0, 20, dp.elders65Plus),
    asthmaOrCopd: typeof p.asthmaOrCopd === 'boolean' ? p.asthmaOrCopd : dp.asthmaOrCopd,
    heartCondition: typeof p.heartCondition === 'boolean' ? p.heartCondition : dp.heartCondition,
    pregnancy: typeof p.pregnancy === 'boolean' ? p.pregnancy : dp.pregnancy,
    commuteMode: ALLOWED_COMMUTE.has(p.commuteMode) ? p.commuteMode : dp.commuteMode,
    commuteDistanceKm: clampInt(p.commuteDistanceKm, 0, 100, dp.commuteDistanceKm),
    cookingFuel: ALLOWED_FUELS.has(p.cookingFuel) ? p.cookingFuel : dp.cookingFuel,
    hasPurifier: typeof p.hasPurifier === 'boolean' ? p.hasPurifier : dp.hasPurifier,
    hasExhaustFan: typeof p.hasExhaustFan === 'boolean' ? p.hasExhaustFan : dp.hasExhaustFan,
    windowsLeak: typeof p.windowsLeak === 'boolean' ? p.windowsLeak : dp.windowsLeak,
    exerciseHabit: ALLOWED_EXERCISE.has(p.exerciseHabit) ? p.exerciseHabit : dp.exerciseHabit,
    budget: ALLOWED_BUDGET.has(p.budget) ? p.budget : dp.budget,
    mode: ALLOWED_MODE.has(p.mode) ? p.mode : dp.mode,
    language: ALLOWED_LANG.has(p.language) ? p.language : dp.language
  };

  const checkedHacks = Array.isArray(raw.checkedHacks)
    ? raw.checkedHacks.filter((id) => typeof id === 'string' && id.length <= 40).slice(0, 30)
    : [];

  const weekLog =
    Array.isArray(raw.weekLog) && raw.weekLog.length === 7
      ? raw.weekLog.map((d, idx) => ({
          day: DEFAULT_WEEK_LOG[idx].day,
          closedWindows: Boolean(d?.closedWindows),
          maskUsed: Boolean(d?.maskUsed),
          cleanRoom: Boolean(d?.cleanRoom),
          lowEmissionCommute: Boolean(d?.lowEmissionCommute),
          noSmokeIndoors: Boolean(d?.noSmokeIndoors)
        }))
      : def.weekLog;

  return {
    version: SCHEMA_VERSION,
    personaId: typeof raw.personaId === 'string' ? raw.personaId.slice(0, 40) : 'custom',
    scenario: ALLOWED_SCENARIO.has(raw.scenario) ? raw.scenario : def.scenario,
    theme: ALLOWED_THEME.has(raw.theme) ? raw.theme : def.theme,
    textSize: ALLOWED_TEXT_SIZE.has(String(raw.textSize)) ? String(raw.textSize) : def.textSize,
    profile,
    checkedHacks,
    weekLog
  };
}

function getSafeStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

/**
 * Load state from localStorage safely, falling back to default on error/corruption.
 * @param {Storage} [storage]
 */
export function loadState(storage) {
  const store = getSafeStorage(storage);
  if (!store) return getDefaultState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return validateState(parsed);
  } catch {
    return getDefaultState();
  }
}

/**
 * Save state to localStorage safely.
 * @param {object} state
 * @param {Storage} [storage]
 * @returns {boolean}
 */
export function saveState(state, storage) {
  const store = getSafeStorage(storage);
  if (!store) return false;
  try {
    const valid = validateState(state);
    store.setItem(STORAGE_KEY, JSON.stringify(valid));
    return true;
  } catch {
    return false;
  }
}

/**
 * Delete all saved user data from localStorage and return fresh defaults.
 * @param {Storage} [storage]
 */
export function clearState(storage) {
  const store = getSafeStorage(storage);
  if (store) {
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return getDefaultState();
}

