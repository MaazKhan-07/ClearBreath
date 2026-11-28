/**
 * @module state
 * @description Schema-validated client profile store with localStorage persistence.
 */
import {
  ALLOWED_CITIES, ALLOWED_COMMUTE_MODES, ALLOWED_COOKING_FUELS,
  ALLOWED_LANGUAGES, ALLOWED_MODES, ALLOWED_SCENARIOS, ALLOWED_TEXT_SIZES, ALLOWED_THEMES
} from './engine/constants.js';
import { DEFAULT_WEEK_LOG, PERSONAS } from './data/personas.js';
export const STORAGE_KEY = 'clearbreath_state_v1';
export const SCHEMA_VERSION = 1;
const MAX_STORAGE_BYTES = 16_384;
const ALLOWED_EXERCISE = new Set(['none', 'light-walk', 'daily-run']);
const ALLOWED_BUDGET = new Set(['low', 'medium', 'high']);
/**
 * @typedef {Object} Profile
 * @property {string} city
 * @property {number} childrenUnder12
 * @property {number} adults
 * @property {number} elders65Plus
 * @property {boolean} asthmaOrCopd
 * @property {boolean} heartCondition
 * @property {boolean} pregnancy
 * @property {string} commuteMode
 * @property {number} commuteDistanceKm
 * @property {string} cookingFuel
 * @property {boolean} hasPurifier
 * @property {boolean} hasExhaustFan
 * @property {boolean} windowsLeak
 * @property {'none'|'light-walk'|'daily-run'} exerciseHabit
 * @property {'low'|'medium'|'high'} budget
 * @property {'family'|'community'} mode
 * @property {'en'|'hi'} language
 */
/**
 * Return a fresh default state seeded with Sharma Family (Delhi).
 * @returns {object}
 */
export function getDefaultState() {
  return {
    version: SCHEMA_VERSION, personaId: 'sharma-delhi', scenario: 'severe', theme: 'auto', textSize: '100',
    profile: { ...PERSONAS[0].profile }, checkedHacks: [],
    communityPledges: ['comm-carpool', 'comm-no-burn-pledge'],
    weekLog: DEFAULT_WEEK_LOG.map((d) => ({ ...d }))
  };
}
function clampInt(val, min, max, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
}
/**
 * Validate and sanitize a parsed state object against SCHEMA_VERSION.
 * @param {unknown} raw
 * @returns {object}
 */
export function validateState(raw) {
  const def = getDefaultState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.version !== SCHEMA_VERSION) return def;
  const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {}, dp = def.profile;
  const profile = {
    city: ALLOWED_CITIES.has(p.city) ? p.city : dp.city,
    childrenUnder12: clampInt(p.childrenUnder12, 0, 20, dp.childrenUnder12),
    adults: clampInt(p.adults, 1, 20, dp.adults),
    elders65Plus: clampInt(p.elders65Plus, 0, 20, dp.elders65Plus),
    asthmaOrCopd: typeof p.asthmaOrCopd === 'boolean' ? p.asthmaOrCopd : dp.asthmaOrCopd,
    heartCondition: typeof p.heartCondition === 'boolean' ? p.heartCondition : dp.heartCondition,
    pregnancy: typeof p.pregnancy === 'boolean' ? p.pregnancy : dp.pregnancy,
    commuteMode: ALLOWED_COMMUTE_MODES.has(p.commuteMode) ? p.commuteMode : dp.commuteMode,
    commuteDistanceKm: clampInt(p.commuteDistanceKm, 0, 100, dp.commuteDistanceKm),
    cookingFuel: ALLOWED_COOKING_FUELS.has(p.cookingFuel) ? p.cookingFuel : dp.cookingFuel,
    hasPurifier: typeof p.hasPurifier === 'boolean' ? p.hasPurifier : dp.hasPurifier,
    hasExhaustFan: typeof p.hasExhaustFan === 'boolean' ? p.hasExhaustFan : dp.hasExhaustFan,
    windowsLeak: typeof p.windowsLeak === 'boolean' ? p.windowsLeak : dp.windowsLeak,
    exerciseHabit: ALLOWED_EXERCISE.has(p.exerciseHabit) ? p.exerciseHabit : dp.exerciseHabit,
    budget: ALLOWED_BUDGET.has(p.budget) ? p.budget : dp.budget,
    mode: ALLOWED_MODES.has(p.mode) ? p.mode : dp.mode,
    language: ALLOWED_LANGUAGES.has(p.language) ? p.language : dp.language
  };
  const cleanIds = (arr, limit = 30) => Array.isArray(arr) ? arr.filter((id) => typeof id === 'string' && id.length <= 40).slice(0, limit) : [];
  const weekLog = Array.isArray(raw.weekLog) && raw.weekLog.length === 7
    ? raw.weekLog.map((d, idx) => ({
        day: DEFAULT_WEEK_LOG[idx].day, closedWindows: Boolean(d?.closedWindows), maskUsed: Boolean(d?.maskUsed),
        cleanRoom: Boolean(d?.cleanRoom), lowEmissionCommute: Boolean(d?.lowEmissionCommute), noSmokeIndoors: Boolean(d?.noSmokeIndoors)
      }))
    : def.weekLog;
  return {
    version: SCHEMA_VERSION,
    personaId: typeof raw.personaId === 'string' ? raw.personaId.slice(0, 40) : 'custom',
    scenario: ALLOWED_SCENARIOS.has(raw.scenario) ? raw.scenario : def.scenario,
    theme: ALLOWED_THEMES.has(raw.theme) ? raw.theme : def.theme,
    textSize: ALLOWED_TEXT_SIZES.has(String(raw.textSize)) ? String(raw.textSize) : def.textSize,
    profile, checkedHacks: cleanIds(raw.checkedHacks),
    communityPledges: Array.isArray(raw.communityPledges) ? cleanIds(raw.communityPledges) : def.communityPledges,
    weekLog
  };
}
function getSafeStorage(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage; } catch { return null; }
}
/**
 * Load state from localStorage safely, ignoring corrupted or oversized entries.
 * @param {Storage} [storage]
 * @returns {object}
 */
export function loadState(storage) {
  const store = getSafeStorage(storage);
  if (!store) return getDefaultState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw || raw.length > MAX_STORAGE_BYTES) return getDefaultState();
    return validateState(JSON.parse(raw));
  } catch { return getDefaultState(); }
}
/**
 * Save validated state to localStorage safely.
 * @param {object} state
 * @param {Storage} [storage]
 * @returns {boolean}
 */
export function saveState(state, storage) {
  const store = getSafeStorage(storage);
  if (!store) return false;
  try {
    const s = JSON.stringify(validateState(state));
    if (s.length > MAX_STORAGE_BYTES) return false;
    store.setItem(STORAGE_KEY, s);
    return true;
  } catch { return false; }
}
/**
 * Delete all saved user data from localStorage and return fresh defaults.
 * @param {Storage} [storage]
 * @returns {object}
 */
export function clearState(storage) {
  const store = getSafeStorage(storage);
  if (store) { try { store.removeItem(STORAGE_KEY); } catch { /* safe to ignore in restricted storage */ } }
  return getDefaultState();
}
/**
 * Create a lightweight observable state store with get, set, and subscribe.
 * @param {Storage} [storage]
 */
export function createStore(storage) {
  let current = loadState(storage);
  const listeners = new Set();
  return {
    get: () => current,
    set: (patch) => { current = validateState({ ...current, ...patch }); saveState(current, storage); for (const fn of listeners) fn(current); },
    reset: () => { current = clearState(storage); for (const fn of listeners) fn(current); return current; },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); }
  };
}
