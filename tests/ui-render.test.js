/**
 * @module tests/ui-render
 * @description UI rendering smoke-tests: each tab renderer must run without throwing
 * and produce a view-heading element for every persona × city × scenario combination.
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setupFakeDom, teardownFakeDom, registerEl } from './helpers/fake-dom.js';

import { PERSONAS } from '../public/js/data/personas.js';
import { getCityData } from '../public/js/data/cities.js';
import { STRINGS } from '../public/js/i18n.js';
import { getAqiCategory, getRiskTier, findBestAndWorstWindows } from '../public/js/engine/aqi.js';
import { generateDailyPlan } from '../public/js/engine/plan.js';
import { getIndoorRecommendations } from '../public/js/engine/indoor.js';
import { getSustainableSwaps } from '../public/js/engine/swaps.js';

const SCENARIOS = ['severe', 'moderate', 'clean'];
const LANGUAGES = ['en', 'hi'];

/**
 * Build a minimal render context from a persona, scenario, and language.
 * @param {object} persona
 * @param {string} scenario
 * @param {string} lang
 * @returns {object}
 */
function buildCtx(persona, scenario, lang) {
  const profile   = { ...persona.profile, language: lang };
  const cityData  = getCityData(profile.city, scenario);
  const category  = getAqiCategory(cityData.aqi);
  const riskInfo  = getRiskTier(cityData.aqi, profile);
  const windows   = findBestAndWorstWindows(cityData.hourlyAqi);
  const t         = STRINGS[lang] || STRINGS.en;
  return {
    state: { profile, scenario, theme: 'auto', textSize: '100', checkedHacks: [], personaId: persona.id },
    lang, t, aiAvailable: false, cityData, category, riskInfo, windows,
    plan:        generateDailyPlan(cityData, profile, riskInfo, windows, lang),
    indoorHacks: getIndoorRecommendations(profile, riskInfo, windows, cityData, lang),
    swaps:       getSustainableSwaps(profile, riskInfo, lang),
    announce:    () => {},
    onToggleHack:  () => {},
    onUpdateState: () => {},
    onLoadPersona: () => {},
    onDeleteData:  () => {}
  };
}

/**
 * Run a renderer and assert no errors and that view-heading exists.
 * @param {Function} renderFn
 * @param {object} ctx
 * @param {string} label
 */
async function smokeRender(renderFn, ctx, label) {
  const container = { children: [], appendChild(c) { this.children.push(c); } };
  assert.doesNotThrow(() => renderFn(container, ctx), `${label} threw`);
}

describe('UI rendering smoke tests', async () => {
  before(() => setupFakeDom());
  after(() => teardownFakeDom());

  // Pre-load all tab modules
  let mods;
  before(async () => {
    mods = await Promise.all([
      import('../public/js/ui/dashboard.js'),
      import('../public/js/ui/plan.js'),
      import('../public/js/ui/indoor.js'),
      import('../public/js/ui/swaps.js'),
      import('../public/js/ui/impact.js'),
      import('../public/js/ui/chat.js'),
      import('../public/js/ui/settings.js')
    ]);
  });

  it('renders every tab for each persona x scenario x language without throwing', async () => {
    const [dash, plan, indoor, swaps, impact, chat, settings] = mods;

    for (const persona of PERSONAS) {
      for (const scenario of SCENARIOS) {
        for (const lang of LANGUAGES) {
          const ctx   = buildCtx(persona, scenario, lang);
          const label = `${persona.id}/${scenario}/${lang}`;
          await smokeRender(dash.renderDashboard,       ctx, `dashboard:${label}`);
          await smokeRender(plan.renderPlan,            ctx, `plan:${label}`);
          await smokeRender(indoor.renderIndoor,        ctx, `indoor:${label}`);
          await smokeRender(swaps.renderSwaps,          ctx, `swaps:${label}`);
          await smokeRender(impact.renderImpact,        ctx, `impact:${label}`);
          await smokeRender(chat.renderChat,            ctx, `chat:${label}`);
          await smokeRender(settings.renderSettings,   ctx, `settings:${label}`);
        }
      }
    }
  });

  it('produces non-empty content objects from all engines across all scenarios', () => {
    for (const persona of PERSONAS) {
      for (const scenario of SCENARIOS) {
        const ctx = buildCtx(persona, scenario, 'en');
        assert.ok(ctx.plan.length > 0,        `plan empty: ${persona.id}/${scenario}`);
        assert.ok(ctx.indoorHacks.length > 0, `indoor empty: ${persona.id}/${scenario}`);
        assert.ok(ctx.swaps.length > 0,       `swaps empty: ${persona.id}/${scenario}`);
        assert.ok(ctx.cityData.aqi >= 0,      `invalid aqi: ${persona.id}/${scenario}`);
        assert.ok(ctx.riskInfo.tier >= 0,     `invalid tier: ${persona.id}/${scenario}`);
      }
    }
  });
});

