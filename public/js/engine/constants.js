/**
 * @module constants
 * @description Single source of truth for numeric constants, allowlists and AQI categories.
 */
export const AQI_CATEGORIES = Object.freeze([
  { max: 50, token: 'good', iconShape: 'circle', label: 'Good', labelHi: 'अच्छा', description: 'Air quality is satisfactory with little or no risk.', descriptionHi: 'वायु गुणवत्ता संतोषजनक है; जोखिम बहुत कम है।' },
  { max: 100, token: 'moderate', iconShape: 'triangle', label: 'Moderate', labelHi: 'मध्यम', description: 'Acceptable air quality; unusually sensitive people may notice mild effects.', descriptionHi: 'वायु गुणवत्ता ठीक है; संवेदनशील लोगों को हल्का असर हो सकता है।' },
  { max: 150, token: 'sensitive', iconShape: 'diamond', label: 'Unhealthy for Sensitive Groups', labelHi: 'संवेदनशील समूहों के लिए अस्वस्थ', description: 'Children, elders, pregnancy, and heart/lung conditions may be affected.', descriptionHi: 'बच्चों, बुज़ुर्गों, गर्भवती महिलाओं व हृदय/फेफड़ों के रोगियों को असर।' },
  { max: 200, token: 'unhealthy', iconShape: 'octagon', label: 'Unhealthy', labelHi: 'अस्वस्थ', description: 'Everyone may experience effects; sensitive groups face greater risk.', descriptionHi: 'सभी को स्वास्थ्य प्रभाव हो सकते हैं; संवेदनशील को अधिक जोखिम।' },
  { max: 300, token: 'very-unhealthy', iconShape: 'alert', label: 'Very Unhealthy', labelHi: 'बहुत अस्वस्थ', description: 'Health alert: increased respiratory and heart irritation risk.', descriptionHi: 'स्वास्थ्य चेतावनी: श्वसन व हृदय जलन का अधिक जोखिम।' },
  { max: Infinity, token: 'hazardous', iconShape: 'hazard', label: 'Hazardous', labelHi: 'खतरनाक', description: 'Emergency-level air pollution. Minimize outdoor exposure.', descriptionHi: 'आपातकालीन प्रदूषण। बाहर निकलना न्यूनतम रखें।' }
]);
export const TIER_DEFINITIONS = Object.freeze([
  { tier: 0, max: 50, label: 'Clean', labelHi: 'स्वच्छ' },
  { tier: 1, max: 100, label: 'Mild', labelHi: 'हल्का' },
  { tier: 2, max: 150, label: 'Caution', labelHi: 'सावधानी' },
  { tier: 3, max: 200, label: 'High', labelHi: 'उच्च' },
  { tier: 4, max: 300, label: 'Very High', labelHi: 'अत्यधिक उच्च' },
  { tier: 5, max: Infinity, label: 'Severe', labelHi: 'गंभीर' }
]);
export const SENSITIVITY_MULTIPLIERS = Object.freeze({ generalAdult: 1.0, childUnder12: 1.25, elder65Plus: 1.25, pregnancy: 1.3, asthmaOrCopdOrHeart: 1.5 });
export const EMISSION_FACTORS = Object.freeze({ car: 0.17, 'two-wheeler': 0.05, 'auto-cab': 0.10, bus: 0.05, 'metro-train': 0.03, 'electric-car': 0.08, walk: 0, cycle: 0, wfh: 0 });
export const DEFAULT_CARPOOL_OCCUPANTS = 2;
export const EXPOSURE_FACTORS = Object.freeze({ infiltrationOpenOrLeaky: 0.9, infiltrationSealed: 0.6, purifierRunning: 0.4, purifierOff: 1.0, maskNone: 1.0, maskClothOrSurgical: 0.7, maskN95: 0.2 });
export const DEFAULT_WORKING_DAYS = 5;
export const WINDOW_SIZE_HOURS = 2;
export const MAX_AQI_VALUE = 1000;
export const SCORE_WEIGHTS = Object.freeze({ closedWindows: 20, maskUsed: 25, cleanRoom: 25, lowEmissionCommute: 15, noSmokeIndoors: 15 });
export const ALLOWED_CITIES = Object.freeze(new Set(['delhi', 'ghaziabad', 'lucknow', 'kolkata', 'mumbai', 'pune', 'bengaluru']));
export const ALLOWED_COMMUTE_MODES = Object.freeze(new Set(['walk', 'cycle', 'two-wheeler', 'car', 'auto-cab', 'bus', 'metro-train', 'wfh']));
export const ALLOWED_COOKING_FUELS = Object.freeze(new Set(['lpg', 'induction', 'biomass', 'png']));
export const ALLOWED_MODES = Object.freeze(new Set(['family', 'community']));
export const ALLOWED_LANGUAGES = Object.freeze(new Set(['en', 'hi']));
export const ALLOWED_THEMES = Object.freeze(new Set(['auto', 'light', 'dark', 'high-contrast']));
export const ALLOWED_TEXT_SIZES = Object.freeze(new Set(['100', '125', '150']));
export const ALLOWED_SCENARIOS = Object.freeze(new Set(['severe', 'moderate', 'clean']));
