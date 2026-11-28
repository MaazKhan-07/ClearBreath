/**
 * Pure AQI categorization, household sensitivity multiplier, risk tier,
 * and 24-hour best/worst window calculations.
 */

const memoCache = new Map();

function memoize(key, compute) {
  if (memoCache.has(key)) {
    return memoCache.get(key);
  }
  if (memoCache.size > 200) {
    memoCache.clear();
  }
  const result = compute();
  memoCache.set(key, result);
  return result;
}

const AQI_CATEGORIES = [
  {
    max: 50,
    token: 'good',
    iconShape: 'circle',
    label: 'Good',
    labelHi: 'अच्छा',
    description: 'Air quality is satisfactory with little or no risk.',
    descriptionHi: 'वायु गुणवत्ता संतोषजनक है और जोखिम बहुत कम है।'
  },
  {
    max: 100,
    token: 'moderate',
    iconShape: 'triangle',
    label: 'Moderate',
    labelHi: 'मध्यम',
    description: 'Acceptable air quality, though unusually sensitive people may notice mild effects.',
    descriptionHi: 'वायु गुणवत्ता ठीक है, हालांकि अत्यधिक संवेदनशील लोगों को हल्का असर हो सकता है।'
  },
  {
    max: 150,
    token: 'sensitive',
    iconShape: 'diamond',
    label: 'Unhealthy for Sensitive Groups',
    labelHi: 'संवेदनशील समूहों के लिए अस्वस्थ',
    description: 'Children, elders, pregnant people, and those with heart or lung conditions may be affected.',
    descriptionHi: 'बच्चों, बुज़ुर्गों, गर्भवती महिलाओं और हृदय या फेफड़ों के रोगियों को असर हो सकता है।'
  },
  {
    max: 200,
    token: 'unhealthy',
    iconShape: 'octagon',
    label: 'Unhealthy',
    labelHi: 'अस्वस्थ',
    description: 'Everyone may begin to experience health effects; sensitive groups face greater risk.',
    descriptionHi: 'सभी को स्वास्थ्य प्रभाव महसूस हो सकते हैं; संवेदनशील समूहों को अधिक जोखिम है।'
  },
  {
    max: 300,
    token: 'very-unhealthy',
    iconShape: 'alert',
    label: 'Very Unhealthy',
    labelHi: 'बहुत अस्वस्थ',
    description: 'Health alert: increased risk of respiratory and heart irritation for everyone.',
    descriptionHi: 'स्वास्थ्य चेतावनी: सभी के लिए श्वसन और हृदय संबंधी जलन का जोखिम अधिक है।'
  },
  {
    max: Infinity,
    token: 'hazardous',
    iconShape: 'hazard',
    label: 'Hazardous',
    labelHi: 'खतरनाक',
    description: 'Emergency-level air pollution. Everyone should minimize outdoor exposure.',
    descriptionHi: 'आपातकालीन स्तर का प्रदूषण। सभी को बाहर निकलना न्यूनतम रखना चाहिए।'
  }
];

const TIER_LABELS = [
  { tier: 0, max: 50, label: 'Clean', labelHi: 'स्वच्छ' },
  { tier: 1, max: 100, label: 'Mild', labelHi: 'हल्का' },
  { tier: 2, max: 150, label: 'Caution', labelHi: 'सावधानी' },
  { tier: 3, max: 200, label: 'High', labelHi: 'उच्च' },
  { tier: 4, max: 300, label: 'Very High', labelHi: 'अत्यधिक उच्च' },
  { tier: 5, max: Infinity, label: 'Severe', labelHi: 'गंभीर' }
];

/**
 * Map a numeric US EPA AQI value to its category metadata.
 * @param {number} aqi
 */
export function getAqiCategory(aqi) {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  for (const cat of AQI_CATEGORIES) {
    if (safeAqi <= cat.max) {
      return { ...cat, aqi: Math.round(safeAqi) };
    }
  }
  return { ...AQI_CATEGORIES[AQI_CATEGORIES.length - 1], aqi: Math.round(safeAqi) };
}

/**
 * Compute household sensitivity multiplier (MAX of present groups) and effective risk tier.
 * @param {number} aqi
 * @param {object} profile
 * @returns {{ tier: number, label: string, labelHi: string, effectiveAqi: number, multiplier: number, reasons: string[], reasonsHi: string[] }}
 */
export function getRiskTier(aqi, profile = {}) {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  const sig = JSON.stringify([
    Math.round(safeAqi),
    Number(profile.childrenUnder12 || 0) > 0,
    Number(profile.elders65Plus || 0) > 0,
    Boolean(profile.pregnancy),
    Boolean(profile.asthmaOrCopd),
    Boolean(profile.heartCondition)
  ]);

  return memoize(`tier:${sig}`, () => {
    let multiplier = 1.0;
    const reasons = [];
    const reasonsHi = [];

    if (profile.asthmaOrCopd || profile.heartCondition) {
      multiplier = Math.max(multiplier, 1.5);
      if (profile.asthmaOrCopd) {
        reasons.push('Household member with asthma or COPD (1.5x sensitivity)');
        reasonsHi.push('परिवार में अस्थमा या COPD सदस्य (1.5x संवेदनशीलता)');
      }
      if (profile.heartCondition) {
        reasons.push('Household member with a heart condition (1.5x sensitivity)');
        reasonsHi.push('परिवार में हृदय रोगी सदस्य (1.5x संवेदनशीलता)');
      }
    }

    if (profile.pregnancy) {
      multiplier = Math.max(multiplier, 1.3);
      reasons.push('Pregnancy in household (1.3x sensitivity)');
      reasonsHi.push('परिवार में गर्भावस्था (1.3x संवेदनशीलता)');
    }

    if (Number(profile.childrenUnder12 || 0) > 0) {
      multiplier = Math.max(multiplier, 1.25);
      reasons.push('Children under 12 in household (1.25x sensitivity)');
      reasonsHi.push('12 वर्ष से कम उम्र के बच्चे (1.25x संवेदनशीलता)');
    }

    if (Number(profile.elders65Plus || 0) > 0) {
      multiplier = Math.max(multiplier, 1.25);
      reasons.push('Elders 65+ in household (1.25x sensitivity)');
      reasonsHi.push('65+ बुज़ुर्ग सदस्य (1.25x संवेदनशीलता)');
    }

    if (reasons.length === 0) {
      reasons.push('General adult household baseline (1.0x sensitivity)');
      reasonsHi.push('सामान्य वयस्क आधार (1.0x संवेदनशीलता)');
    }

    const effectiveAqi = Math.round(safeAqi * multiplier);
    const matched =
      TIER_LABELS.find((t) => effectiveAqi <= t.max) ||
      TIER_LABELS[TIER_LABELS.length - 1];

    return {
      tier: matched.tier,
      label: matched.label,
      labelHi: matched.labelHi,
      effectiveAqi,
      multiplier,
      reasons,
      reasonsHi
    };
  });
}

function formatHour(hour) {
  const h = ((hour % 24) + 24) % 24;
  return `${String(h).padStart(2, '0')}:00`;
}

/**
 * Find cleanest and worst contiguous 2-hour windows from a 24-hour AQI array.
 * @param {number[]} hourlyAqi
 */
export function findBestAndWorstWindows(hourlyAqi) {
  if (!Array.isArray(hourlyAqi) || hourlyAqi.length < 2) {
    return {
      best: { startHour: 13, endHour: 15, avgAqi: 0, label: '13:00–15:00' },
      worst: { startHour: 6, endHour: 8, avgAqi: 0, label: '06:00–08:00' }
    };
  }

  const sig = hourlyAqi.join(',');
  return memoize(`win:${sig}`, () => {
    let bestStart = 0;
    let bestAvg = Infinity;
    let worstStart = 0;
    let worstAvg = -Infinity;

    for (let i = 0; i < hourlyAqi.length - 1; i++) {
      const avg = (Number(hourlyAqi[i]) + Number(hourlyAqi[i + 1])) / 2;
      if (avg < bestAvg) {
        bestAvg = avg;
        bestStart = i;
      }
      if (avg > worstAvg) {
        worstAvg = avg;
        worstStart = i;
      }
    }

    return {
      best: {
        startHour: bestStart,
        endHour: bestStart + 2,
        avgAqi: Math.round(bestAvg),
        label: `${formatHour(bestStart)}–${formatHour(bestStart + 2)}`
      },
      worst: {
        startHour: worstStart,
        endHour: worstStart + 2,
        avgAqi: Math.round(worstAvg),
        label: `${formatHour(worstStart)}–${formatHour(worstStart + 2)}`
      }
    };
  });
}

