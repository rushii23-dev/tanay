// Preliminary, rule-based disease-risk index.
// This is NOT a trained or validated prediction model. It scores how closely a set of
// average weather conditions matches the conditions commonly reported as favourable for
// each disease in plant-pathology literature, on a 0–100 scale.
//
//   score = 100 × T × (wH × H + wR × R)
//   T = temperature suitability (trapezoid: 0 outside [min, max], 1 inside the optimum band)
//   H = humidity suitability    (linear ramp from `hum[0]` to `hum[1]` % relative humidity)
//   R = rainfall suitability    (linear ramp on monthly rainfall, or a suppression curve)

export const DISEASES = [
  {
    id: 'rice-blast',
    name: 'Rice blast',
    crop: 'Rice',
    pathogen: 'Magnaporthe oryzae (fungus)',
    temp: [18, 24, 28, 32],
    hum: [60, 90],
    rain: { type: 'ramp', from: 50, to: 200 },
    weights: [0.6, 0.4],
    favoured: 'Warm days, cool humid nights and long periods of leaf wetness.',
    signs: 'Spindle-shaped grey lesions with brown edges on leaves; neck rot at heading.',
    symptoms: [
      'Diamond- or spindle-shaped spots with grey centres and dark brown borders on leaves',
      'Drying of leaf tips or whole leaves when lesions coalesce',
      'Darkening and rotting at the panicle neck (neck blast), causing unfilled white ears',
    ],
    management: [
      'Grow blast-resistant varieties recommended for the area',
      'Avoid excess nitrogen fertiliser, apply it in split doses',
      'Treat seed before sowing and destroy infected stubble',
    ],
    precautions: {
      good: [
        'Use blast-resistant rice varieties and treat seed before sowing',
        'Apply nitrogen in balanced split doses to prevent lush, susceptible foliage',
        'Carry out routine weekly field walks during tillering and panicle initiation',
      ],
      warning: [
        'Monitor leaves regularly for early spindle-shaped grey lesions with brown margins',
        'Avoid excessive nitrogen fertiliser and split remaining top-dressings',
        'Keep field bunds weed-free and maintain uniform shallow water without stagnation',
      ],
      serious: [
        'Inspect upper leaves and leaf collars every 2–3 days for blast symptoms',
        'Avoid excessive nitrogen fertiliser immediately while humidity remains high',
        'Use blast-resistant varieties in upcoming plantings and destroy infected stubble',
        'Consult your local agricultural university or Krishi Vigyan Kendra about protective fungicide sprays before heading',
      ],
      critical: [
        'Scout fields daily for spindle lesions and neck-rot symptoms at booting/heading',
        'Stop any extra nitrogen top-dressing and avoid draining fields completely dry (which stresses plants and worsens blast)',
        'Prioritise blast-resistant varieties next season and seek immediate KVK guidance on targeted fungicide application',
      ],
    },
  },
  {
    id: 'bacterial-blight',
    name: 'Bacterial leaf blight',
    crop: 'Rice',
    pathogen: 'Xanthomonas oryzae pv. oryzae (bacterium)',
    temp: [20, 25, 34, 38],
    hum: [65, 90],
    rain: { type: 'ramp', from: 100, to: 300 },
    weights: [0.5, 0.5],
    favoured: 'Hot, humid weather with heavy, wind-driven rain and flooded fields.',
    signs: 'Yellow, wavy-edged stripes from the leaf tip that turn straw-coloured.',
    symptoms: [
      'Water-soaked stripes along leaf margins starting from the tip and moving downward',
      'Yellow to straw-coloured wavy margins on older leaves',
      'Milky bacterial ooze droplets on young lesions in humid mornings; seedling wilting (kresek)',
    ],
    management: [
      'Grow resistant varieties',
      'Use balanced nitrogen and keep field bunds clean',
      'Avoid letting water flow from infected fields into healthy ones',
    ],
    precautions: {
      good: [
        'Grow locally recommended resistant rice varieties',
        'Use balanced nitrogen and potash fertiliser from the start of the season',
        'Keep irrigation channels and bunds free of grassy weeds that harbour bacteria',
      ],
      warning: [
        'Monitor leaf tips and edges after windy rain for yellow wavy stripes',
        'Avoid walking or moving tools through wet foliage to limit mechanical spread',
        'Prevent irrigation water from draining directly from affected plots into healthy fields',
      ],
      serious: [
        'Inspect fields frequently for water-soaked leaf streaks and morning bacterial ooze',
        'Hold back excess nitrogen top-dressing and ensure proper field drainage after heavy rain',
        'Isolate affected plots by blocking field-to-field water overflow',
      ],
      critical: [
        'Check crops closely every 2–3 days for rapid yellowing or kresek wilting in young hills',
        'Drain excess standing water if safe for the crop stage and stop nitrogen application',
        'Avoid spraying high-pressure water or touching wet leaves; consult local KVK for bactericide/management advice',
      ],
    },
  },
  {
    id: 'yellow-rust',
    name: 'Yellow rust',
    crop: 'Wheat',
    pathogen: 'Puccinia striiformis f. sp. tritici (fungus)',
    temp: [5, 10, 15, 20],
    hum: [55, 85],
    rain: { type: 'ramp', from: 10, to: 60 },
    weights: [0.6, 0.4],
    favoured: 'Cool weather with dew, fog or light rain.',
    signs: 'Yellow powdery pustules in stripes along the leaf veins.',
    symptoms: [
      'Bright yellow-orange powdery pustules arranged in narrow linear stripes between leaf veins',
      'Yellow dust rubbing off onto fingers or clothes when brushing past infected leaves',
      'Premature leaf drying and shrivelled grain if upper flag leaves are affected',
    ],
    management: [
      'Sow resistant varieties at the recommended time',
      'Scout fields closely in January–February',
      'Spray only when advised by local experts on seeing first stripes',
    ],
    precautions: {
      good: [
        'Sow yellow-rust-resistant wheat varieties at the recommended sowing window',
        'Inspect shaded field borders and early-sown patches during cool spells',
        'Remove volunteer wheat plants and grassy weeds before planting',
      ],
      warning: [
        'Carry out regular leaf inspections in cool, dewy mornings for yellow stripe pustules',
        'Pay special attention to dense canopies and fields near trees where dew lingers longer',
        'Avoid excess nitrogen and prepare to consult local advisors if first stripes appear',
      ],
      serious: [
        'Inspect wheat leaves twice a week for linear yellow powdery stripes along veins',
        'Mark and monitor infection foci (hotspots) to stop spread across the field',
        'Follow local agricultural university or KVK guidance for timely, targeted fungicide spraying on first appearance',
      ],
      critical: [
        'Scout every field immediately—especially flag leaves—for yellow rust stripes',
        'Contact your local KVK or extension officer promptly for recommended fungicide intervention before spores spread',
        'Record affected varieties so resistant cultivars can replace susceptible ones next season',
      ],
    },
  },
  {
    id: 'leaf-rust',
    name: 'Leaf rust',
    crop: 'Wheat',
    pathogen: 'Puccinia triticina (fungus)',
    temp: [10, 15, 25, 30],
    hum: [55, 85],
    rain: { type: 'ramp', from: 10, to: 60 },
    weights: [0.6, 0.4],
    favoured: 'Mild temperatures with dew or light rain on the leaves.',
    signs: 'Small, round orange-brown pustules scattered on the upper leaf surface.',
    symptoms: [
      'Small, round to oval orange-brown powdery pustules scattered irregularly on the upper leaf surface',
      'Pustules turning dark brown to black late in the season',
      'Yellow halo around pustules leading to early leaf senescence',
    ],
    management: [
      'Use resistant varieties',
      'Remove volunteer wheat plants that carry the fungus between seasons',
      'Spray when advised once pustules appear',
    ],
    precautions: {
      good: [
        'Choose leaf-rust-resistant wheat varieties suited to your zone',
        'Destroy volunteer wheat plants between crop seasons to break the spore cycle',
        'Check lower and middle leaves occasionally during mild weather',
      ],
      warning: [
        'Inspect upper leaf surfaces regularly for scattered orange-brown pustules',
        'Avoid over-irrigation that prolongs overnight leaf wetness and dew',
        'Use balanced fertiliser so leaves do not stay overly succulent late in the season',
      ],
      serious: [
        'Conduct regular leaf inspections across the field, focusing on upper leaves',
        'Monitor pustule density closely during mild temperatures and morning dew',
        'Consult local agricultural experts on whether threshold-based fungicide protection is needed',
      ],
      critical: [
        'Scout fields every 2–3 days for expanding orange-brown pustules on the flag leaf',
        'Seek immediate local KVK advice on approved fungicide control to protect grain filling',
        'Plan resistant variety rotation for the following rabi season',
      ],
    },
  },
  {
    id: 'late-blight',
    name: 'Late blight',
    crop: 'Potato, tomato',
    pathogen: 'Phytophthora infestans (oomycete)',
    temp: [10, 18, 22, 27],
    hum: [70, 95],
    rain: { type: 'ramp', from: 30, to: 150 },
    weights: [0.6, 0.4],
    favoured: 'Cool, very humid, overcast weather with frequent rain.',
    signs: 'Water-soaked dark patches on leaves with white growth underneath.',
    symptoms: [
      'Irregular, water-soaked dark green to brown-black patches on leaf tips and margins',
      'White, cottony spore growth around the underside of lesions during humid mornings',
      'Dark brown stem lesions and firm, reddish-brown rotting on potato tubers or tomato fruit',
    ],
    management: [
      'Plant healthy, certified seed tubers',
      'Avoid overhead irrigation and remove infected plants early',
      'Protective spray before cool, wet spells, as advised locally',
    ],
    precautions: {
      good: [
        'Plant healthy, certified disease-free seed tubers or transplants',
        'Earth up potato ridges well and maintain good field drainage',
        'Keep routine checks on lower shaded leaves after light showers',
      ],
      warning: [
        'Monitor lower and inner canopy leaves for dark water-soaked patches',
        'Avoid overhead sprinkler irrigation and water early in the day so foliage dries fast',
        'Remove and destroy isolated infected leaves or volunteer cull piles promptly',
      ],
      serious: [
        'Inspect fields every 2–3 days for dark lesions and white downy growth under leaves',
        'Stop overhead irrigation, improve drainage between ridges, and rogue out infected plants early',
        'Apply locally recommended protective sprays ahead of forecast cool, rainy spells',
      ],
      critical: [
        'Scout fields daily—late blight can defoliate a crop rapidly in cool, wet, overcast weather',
        'Remove severely infected haulms away from healthy rows and avoid harvesting wet tubers',
        'Follow urgent KVK / agricultural university fungicide schedules immediately',
      ],
    },
  },
  {
    id: 'powdery-mildew',
    name: 'Powdery mildew',
    crop: 'Pea, wheat, cucurbits',
    pathogen: 'Erysiphales (fungi)',
    temp: [15, 20, 25, 30],
    hum: [45, 75],
    rain: { type: 'suppress', from: 20, to: 150 },
    weights: [0.7, 0.3],
    favoured: 'Warm, dry days with humid nights. Heavy rain washes spores off.',
    signs: 'White, flour-like patches on leaves and stems.',
    symptoms: [
      'White, powdery flour-like spots on the upper surface of older leaves, stems and pods',
      'Patches merging to coat entire leaves, followed by yellowing and curling',
      'Stunted pod or fruit fill if infection spreads onto young shoots',
    ],
    management: [
      'Grow tolerant varieties',
      'Space plants for good air flow',
      'Use sulphur-based or other recommended fungicides at first sign',
    ],
    precautions: {
      good: [
        'Select tolerant varieties and maintain recommended row spacing for airflow',
        'Avoid excessive shade and overly dense plant canopies',
        'Check lower, shaded leaves periodically during dry, warm spells',
      ],
      warning: [
        'Monitor upper surfaces of older leaves for faint white powdery spots',
        'Prune overcrowded lower foliage where practical to improve air circulation',
        'Avoid excess nitrogen which promotes soft, mildew-prone new growth',
      ],
      serious: [
        'Inspect leaves and stems twice weekly for spreading white flour-like patches',
        'Remove heavily coated older leaves carefully without shaking spores onto clean plants',
        'Apply sulphur-based or locally recommended fungicides at first clear sign, avoiding hot midday hours',
      ],
      critical: [
        'Scout crops every 2–3 days during dry, warm days with humid nights',
        'Initiate locally recommended protective treatment promptly to protect pods, flowers and upper foliage',
        'Rotate resistant cultivars and destroy post-harvest crop debris',
      ],
    },
  },
];

export const MANAGEMENT = Object.fromEntries(DISEASES.map((d) => [d.id, d.management]));

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export function tempSuit(t, [min, lo, hi, max]) {
  if (t <= min || t >= max) return 0;
  if (t < lo) return (t - min) / (lo - min);
  if (t <= hi) return 1;
  return (max - t) / (max - hi);
}
export const humSuit = (h, [a, b]) => clamp01((h - a) / (b - a));
export function rainSuit(r, rain) {
  const x = clamp01((r - rain.from) / (rain.to - rain.from));
  return rain.type === 'suppress' ? 1 - 0.7 * x : x;
}

export function level(score) {
  if (score < 25) return { key: 'good', label: 'Low' };
  if (score < 50) return { key: 'warning', label: 'Moderate' };
  if (score < 75) return { key: 'serious', label: 'High' };
  return { key: 'critical', label: 'Very high' };
}

function rawScore(d, { temperature, humidity, rainfall }) {
  const T = tempSuit(temperature, d.temp);
  const H = humSuit(humidity, d.hum);
  const R = rainSuit(rainfall, d.rain);
  return 100 * T * (d.weights[0] * H + d.weights[1] * R);
}

export function scoreDisease(d, { temperature, humidity, rainfall }) {
  const T = tempSuit(temperature, d.temp);
  const H = humSuit(humidity, d.hum);
  const R = rainSuit(rainfall, d.rain);
  const score = Math.round(100 * T * (d.weights[0] * H + d.weights[1] * R));
  return { score, T, H, R, level: level(score) };
}

const PRECAUTION_SUMMARY = {
  good: 'Current conditions are unfavourable for this disease. Maintain routine preventive care.',
  warning: 'Conditions are moderately supportive. Start regular scouting and reduce stress that favours spread.',
  serious: 'Conditions strongly favour this disease. Inspect fields closely and apply preventive measures.',
  critical: 'Conditions are near ideal for rapid development. Daily inspection and local expert guidance are recommended.',
};

export function getPrecautions(d, score) {
  const lv = level(score);
  return {
    level: lv,
    summary: PRECAUTION_SUMMARY[lv.key],
    actions: d.precautions[lv.key] || d.management,
  };
}

/** Exact 3-factor Shapley attribution of how temperature, humidity and rainfall changed the score. */
function factorContributions(d, prevCond, nextCond) {
  const evalSub = (useT, useH, useR) => rawScore(d, {
    temperature: useT ? nextCond.temperature : prevCond.temperature,
    humidity: useH ? nextCond.humidity : prevCond.humidity,
    rainfall: useR ? nextCond.rainfall : prevCond.rainfall,
  });
  const base = evalSub(false, false, false);
  const tOnly = evalSub(true, false, false);
  const hOnly = evalSub(false, true, false);
  const rOnly = evalSub(false, false, true);
  const th = evalSub(true, true, false);
  const tr = evalSub(true, false, true);
  const hr = evalSub(false, true, true);
  const full = evalSub(true, true, true);

  return {
    temperature: ((tOnly - base) + (full - hr)) / 3 + ((th - hOnly) + (tr - rOnly)) / 6,
    humidity: ((hOnly - base) + (full - tr)) / 3 + ((th - tOnly) + (hr - rOnly)) / 6,
    rainfall: ((rOnly - base) + (full - th)) / 3 + ((tr - tOnly) + (hr - hOnly)) / 6,
  };
}

function describeDriver(d, factor, increased) {
  const { key, prevVal, nextVal, prevFit, nextFit } = factor;
  const f = (x) => x.toFixed(2);
  if (key === 'temperature') {
    const dir = nextVal > prevVal ? 'rose' : 'dropped';
    if (increased) {
      return `Temperature ${dir} from ${prevVal} °C to ${nextVal} °C, moving into the favourable ${d.temp[1]}–${d.temp[2]} °C range (fit ${f(prevFit)} → ${f(nextFit)}).`;
    }
    return `Temperature ${dir} from ${prevVal} °C to ${nextVal} °C, moving away from the favourable ${d.temp[1]}–${d.temp[2]} °C range (fit ${f(prevFit)} → ${f(nextFit)}).`;
  }
  if (key === 'humidity') {
    if (increased) {
      return `High humidity (${nextVal}%, up from ${prevVal}%) is favouring ${d.name.toLowerCase()} (humidity fit ${f(prevFit)} → ${f(nextFit)}).`;
    }
    return `Lower humidity (${nextVal}%, down from ${prevVal}%) makes conditions less favourable for ${d.name.toLowerCase()} (humidity fit ${f(prevFit)} → ${f(nextFit)}).`;
  }
  if (d.rain.type === 'suppress') {
    if (increased) {
      return `Lower rainfall (${nextVal} mm, down from ${prevVal} mm) reduces spore wash-off and favours ${d.name.toLowerCase()} (rainfall fit ${f(prevFit)} → ${f(nextFit)}).`;
    }
    return `Heavier rainfall (${nextVal} mm, up from ${prevVal} mm) washes spores off leaves and suppresses ${d.name.toLowerCase()} (rainfall fit ${f(prevFit)} → ${f(nextFit)}).`;
  }
  if (increased) {
    return `Higher rainfall (${nextVal} mm, up from ${prevVal} mm) increases leaf wetness and moisture suitability (rainfall fit ${f(prevFit)} → ${f(nextFit)}).`;
  }
  return `Reduced rainfall (${nextVal} mm, down from ${prevVal} mm) makes the current conditions less favourable for ${d.name.toLowerCase()} (rainfall fit ${f(prevFit)} → ${f(nextFit)}).`;
}

export function explainRiskChange(d, prevCond, nextCond) {
  const prev = scoreDisease(d, prevCond);
  const next = scoreDisease(d, nextCond);
  const delta = next.score - prev.score;
  const direction = delta > 0 ? 'increased' : delta < 0 ? 'decreased' : 'unchanged';
  const contrib = factorContributions(d, prevCond, nextCond);

  const factors = [
    {
      key: 'temperature',
      label: 'Temperature',
      unit: '°C',
      prevVal: prevCond.temperature,
      nextVal: nextCond.temperature,
      prevFit: prev.T,
      nextFit: next.T,
      contribution: contrib.temperature,
    },
    {
      key: 'humidity',
      label: 'Humidity',
      unit: '%',
      prevVal: prevCond.humidity,
      nextVal: nextCond.humidity,
      prevFit: prev.H,
      nextFit: next.H,
      contribution: contrib.humidity,
    },
    {
      key: 'rainfall',
      label: 'Rainfall',
      unit: 'mm',
      prevVal: prevCond.rainfall,
      nextVal: nextCond.rainfall,
      prevFit: prev.R,
      nextFit: next.R,
      contribution: contrib.rainfall,
    },
  ].map((item) => ({
    ...item,
    inputDelta: Math.round((item.nextVal - item.prevVal) * 10) / 10,
    changed: Math.abs(item.nextVal - item.prevVal) > 1e-6,
  }));

  const changed = factors.filter((x) => x.changed);
  let headline;
  let reasons = [];
  let primaryDriver = null;

  if (changed.length === 0) {
    headline = `Baseline conditions (${next.score} / 100 · ${next.level.label})`;
    reasons = [
      `No environmental factor has changed from the starting conditions. Move the temperature, humidity or rainfall sliders to simulate how weather shifts affect ${d.name.toLowerCase()}.`,
    ];
  } else if (delta > 0) {
    const pos = [...changed].filter((x) => x.contribution > 0.25).sort((a, b) => b.contribution - a.contribution);
    const drivers = pos.length ? pos : [[...changed].sort((a, b) => b.contribution - a.contribution)[0]];
    primaryDriver = drivers[0];
    headline = `Risk increased by ${delta} ${delta === 1 ? 'point' : 'points'} (${prev.score} → ${next.score})`;
    reasons = drivers.map((drv) => describeDriver(d, drv, true));
  } else if (delta < 0) {
    const neg = [...changed].filter((x) => x.contribution < -0.25).sort((a, b) => a.contribution - b.contribution);
    const drivers = neg.length ? neg : [[...changed].sort((a, b) => a.contribution - b.contribution)[0]];
    primaryDriver = drivers[0];
    const abs = Math.abs(delta);
    headline = `Risk reduced by ${abs} ${abs === 1 ? 'point' : 'points'} (${prev.score} → ${next.score})`;
    reasons = drivers.map((drv) => describeDriver(d, drv, false));
  } else {
    headline = `Risk unchanged at ${next.score} / 100`;
    if (next.T === 0) {
      reasons = [
        `Temperature (${nextCond.temperature} °C) lies outside the ${d.temp[0]}–${d.temp[3]} °C range where ${d.name.toLowerCase()} can develop, so changing other factors keeps the score at 0.`,
      ];
    } else {
      reasons = [
        `Adjusted ${changed.map((x) => x.label.toLowerCase()).join(' and ')}, but the suitability values remained in the same plateau (score stays ${next.score} / 100).`,
      ];
    }
  }

  return {
    prev,
    next,
    delta,
    direction,
    factors,
    changed,
    primaryDriver,
    headline,
    reasons,
    precautions: getPrecautions(d, next.score),
  };
}

export const diseaseById = Object.fromEntries(DISEASES.map((d) => [d.id, d]));
