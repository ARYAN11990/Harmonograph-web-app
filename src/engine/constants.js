export const THEMES = {
  parchment: {
    id: 'parchment',
    name: 'Archival Parchment',
    shortName: 'Parchment',
    isDark: false,
    bg: '#F5F1E8',
    bgEdge: '#E8DFCC',
    inkStart: [27, 54, 93],   // Prussian Indigo
    inkEnd: [142, 111, 62],   // Antique Brass
    inkStartHex: '#1B365D',
    inkEndHex: '#8E6F3E',
    accent: '#8E6F3E',
    accentAlt: '#1B365D',
    gridColor: 'rgba(27, 54, 93, 0.068)',
    gridMajor: 'rgba(27, 54, 93, 0.115)',
    ringColor: 'rgba(130, 102, 62, 0.16)',
    tickColor: 'rgba(27, 54, 93, 0.22)',
    brass: '#967647',
    brassLight: '#CBB082',
    brassDark: '#4D391D',
    nibInk: '#1B365D',
    nibGlow: 'rgba(142, 111, 62, 0.34)',
    grainAlpha: 0.044,
    fiberAlpha: 0.055,
    fiberColor: [118, 96, 66],
    posterBorder: 'rgba(27, 54, 93, 0.28)',
    posterText: '#1A2434',
    posterMuted: 'rgba(26, 36, 52, 0.62)',
    css: {
      '--ui-bg': 'rgba(247, 243, 234, 0.82)',
      '--ui-bg-solid': '#F4EFE4',
      '--ui-border': 'rgba(27, 54, 93, 0.14)',
      '--ui-border-strong': 'rgba(27, 54, 93, 0.28)',
      '--ui-text': '#1A2434',
      '--ui-muted': '#5D6675',
      '--ui-accent': '#8E6F3E',
      '--ui-accent-alt': '#1B365D',
      '--ui-pill': 'rgba(27, 54, 93, 0.06)',
      '--ui-pill-active': '#1B365D',
      '--ui-pill-active-text': '#F5F1E8',
      '--ui-shadow': '0 14px 40px rgba(27, 36, 48, 0.12)',
    },
  },
  blueprint: {
    id: 'blueprint',
    name: 'Blueprint Drafting',
    shortName: 'Blueprint',
    isDark: true,
    bg: '#0F233A',
    bgEdge: '#081626',
    inkStart: [244, 242, 234], // Glowing Ivory
    inkEnd: [92, 225, 230],    // Drafting Cyan
    inkStartHex: '#F4F2EA',
    inkEndHex: '#5CE1E6',
    accent: '#5CE1E6',
    accentAlt: '#F4F2EA',
    gridColor: 'rgba(154, 214, 240, 0.072)',
    gridMajor: 'rgba(154, 214, 240, 0.135)',
    ringColor: 'rgba(92, 225, 230, 0.17)',
    tickColor: 'rgba(200, 235, 248, 0.28)',
    brass: '#7EC4D9',
    brassLight: '#D8F5FA',
    brassDark: '#2E5E75',
    nibInk: '#5CE1E6',
    nibGlow: 'rgba(92, 225, 230, 0.45)',
    grainAlpha: 0.032,
    fiberAlpha: 0.028,
    fiberColor: [158, 212, 235],
    posterBorder: 'rgba(165, 220, 242, 0.34)',
    posterText: '#F0F5F9',
    posterMuted: 'rgba(195, 224, 240, 0.68)',
    css: {
      '--ui-bg': 'rgba(11, 28, 46, 0.80)',
      '--ui-bg-solid': '#0D2035',
      '--ui-border': 'rgba(145, 210, 238, 0.18)',
      '--ui-border-strong': 'rgba(92, 225, 230, 0.42)',
      '--ui-text': '#EFF5F9',
      '--ui-muted': '#8BAAC2',
      '--ui-accent': '#5CE1E6',
      '--ui-accent-alt': '#F4F2EA',
      '--ui-pill': 'rgba(154, 214, 240, 0.08)',
      '--ui-pill-active': '#5CE1E6',
      '--ui-pill-active-text': '#091A2C',
      '--ui-shadow': '0 16px 44px rgba(2, 10, 20, 0.48)',
    },
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Gold',
    shortName: 'Obsidian',
    isDark: true,
    bg: '#111214',
    bgEdge: '#070709',
    inkStart: [200, 117, 68],  // Luminous Copper
    inkEnd: [230, 194, 122],   // Liquid Gold
    inkStartHex: '#C87544',
    inkEndHex: '#E6C27A',
    accent: '#E6C27A',
    accentAlt: '#C87544',
    gridColor: 'rgba(230, 194, 122, 0.048)',
    gridMajor: 'rgba(230, 194, 122, 0.095)',
    ringColor: 'rgba(230, 194, 122, 0.14)',
    tickColor: 'rgba(230, 194, 122, 0.24)',
    brass: '#C9A45C',
    brassLight: '#F3DEB0',
    brassDark: '#694F22',
    nibInk: '#E6C27A',
    nibGlow: 'rgba(230, 194, 122, 0.46)',
    grainAlpha: 0.04,
    fiberAlpha: 0.024,
    fiberColor: [218, 190, 134],
    posterBorder: 'rgba(230, 194, 122, 0.30)',
    posterText: '#F2ECE0',
    posterMuted: 'rgba(214, 198, 168, 0.65)',
    css: {
      '--ui-bg': 'rgba(20, 21, 24, 0.80)',
      '--ui-bg-solid': '#16171A',
      '--ui-border': 'rgba(230, 194, 122, 0.16)',
      '--ui-border-strong': 'rgba(230, 194, 122, 0.38)',
      '--ui-text': '#F2ECE0',
      '--ui-muted': '#9E9686',
      '--ui-accent': '#E6C27A',
      '--ui-accent-alt': '#C87544',
      '--ui-pill': 'rgba(230, 194, 122, 0.08)',
      '--ui-pill-active': '#E6C27A',
      '--ui-pill-active-text': '#111214',
      '--ui-shadow': '0 16px 46px rgba(0, 0, 0, 0.56)',
    },
  },
  vermilion: {
    id: 'vermilion',
    name: 'Vermilion Editorial',
    shortName: 'Vermilion',
    isDark: false,
    bg: '#FAF9F6',
    bgEdge: '#EFEAE0',
    inkStart: [26, 26, 26],    // Sumi Black
    inkEnd: [209, 56, 42],     // Vermilion Red
    inkStartHex: '#1A1A1A',
    inkEndHex: '#D1382A',
    accent: '#D1382A',
    accentAlt: '#1A1A1A',
    gridColor: 'rgba(26, 26, 26, 0.048)',
    gridMajor: 'rgba(26, 26, 26, 0.09)',
    ringColor: 'rgba(209, 56, 42, 0.13)',
    tickColor: 'rgba(26, 26, 26, 0.22)',
    brass: '#8A3028',
    brassLight: '#D15B4F',
    brassDark: '#361B19',
    nibInk: '#D1382A',
    nibGlow: 'rgba(209, 56, 42, 0.35)',
    grainAlpha: 0.036,
    fiberAlpha: 0.044,
    fiberColor: [88, 80, 72],
    posterBorder: 'rgba(26, 26, 26, 0.24)',
    posterText: '#171615',
    posterMuted: 'rgba(23, 22, 21, 0.58)',
    css: {
      '--ui-bg': 'rgba(252, 250, 247, 0.84)',
      '--ui-bg-solid': '#F8F6F1',
      '--ui-border': 'rgba(26, 26, 26, 0.12)',
      '--ui-border-strong': 'rgba(209, 56, 42, 0.36)',
      '--ui-text': '#171615',
      '--ui-muted': '#6B655E',
      '--ui-accent': '#D1382A',
      '--ui-accent-alt': '#1A1A1A',
      '--ui-pill': 'rgba(26, 26, 26, 0.055)',
      '--ui-pill-active': '#1A1A1A',
      '--ui-pill-active-text': '#FAF9F6',
      '--ui-shadow': '0 14px 40px rgba(20, 18, 16, 0.10)',
    },
  },
};

export const THEME_LIST = Object.values(THEMES);

export const MUSICAL_RATIOS = [
  { label: '1', value: 1, name: 'Unison' },
  { label: '5:4', value: 1.25, name: 'Maj 3rd' },
  { label: '4:3', value: 1.333, name: '4th' },
  { label: '3:2', value: 1.5, name: '5th' },
  { label: 'φ', value: 1.618, name: 'Golden' },
  { label: '2', value: 2, name: 'Octave' },
  { label: '3', value: 3, name: 'Twelfth' },
  { label: '4', value: 4, name: '2 Oct' },
  { label: '5', value: 5, name: 'Maj 17th' },
];

export const PENDULUM_META = [
  { key: 1, label: 'X₁', axis: 'X', desc: 'Primary Lateral' },
  { key: 2, label: 'X₂', axis: 'X', desc: 'Secondary Lateral' },
  { key: 3, label: 'Y₁', axis: 'Y', desc: 'Primary Transverse' },
  { key: 4, label: 'Y₂', axis: 'Y', desc: 'Secondary Transverse' },
];

export const PRESETS = [
  {
    id: 'celestial-rose',
    name: 'Celestial Rose',
    ratioLabel: '3:2 Fifth',
    subtitle: 'Near-fifth counter-rotary weave',
    params: {
      f1: 3.004, f2: 2.001, f3: 2.000, f4: 3.002,
      p1: 0.00, p2: 1.57, p3: 1.57, p4: 0.00,
      d1: 0.0050, d2: 0.0060, d3: 0.0050, d4: 0.0060,
      a1: 1.00, a2: 0.58, a3: 1.00, a4: 0.58,
    },
  },
  {
    id: 'the-nautilus',
    name: 'The Nautilus',
    ratioLabel: '2:1 Octave',
    subtitle: 'Differential-decay chamber spiral',
    params: {
      f1: 2.002, f2: 1.000, f3: 2.000, f4: 1.004,
      p1: 0.00, p2: 0.38, p3: 1.57, p4: 1.84,
      d1: 0.0085, d2: 0.0038, d3: 0.0082, d4: 0.0040,
      a1: 0.85, a2: 0.90, a3: 0.85, a4: 0.90,
    },
  },
  {
    id: 'cathedral-web',
    name: 'Cathedral Web',
    ratioLabel: '4:3 Fourth',
    subtitle: 'Gothic rose-window interference',
    params: {
      f1: 4.006, f2: 3.001, f3: 3.003, f4: 4.000,
      p1: 0.785, p2: 0.00, p3: 0.00, p4: 1.57,
      d1: 0.0048, d2: 0.0052, d3: 0.0050, d4: 0.0045,
      a1: 0.92, a2: 0.88, a3: 0.92, a4: 0.88,
    },
  },
  {
    id: 'golden-drift',
    name: 'Golden Drift',
    ratioLabel: 'φ : 1 Ratio',
    subtitle: 'Quasi-periodic phyllotaxis lattice',
    params: {
      f1: 1.618, f2: 1.002, f3: 1.621, f4: 1.000,
      p1: 0.22, p2: 1.57, p3: 1.57, p4: 0.12,
      d1: 0.0046, d2: 0.0042, d3: 0.0048, d4: 0.0040,
      a1: 1.00, a2: 0.72, a3: 1.00, a4: 0.72,
    },
  },
  {
    id: 'double-vortex',
    name: 'Double Vortex',
    ratioLabel: '2:1 Detuned',
    subtitle: 'Twin harmonic lemniscate ribbons',
    params: {
      f1: 2.008, f2: 2.000, f3: 1.001, f4: 3.005,
      p1: 0.00, p2: 1.047, p3: 1.57, p4: 0.00,
      d1: 0.0055, d2: 0.0045, d3: 0.0050, d4: 0.0065,
      a1: 0.95, a2: 0.65, a3: 0.95, a4: 0.60,
    },
  },
  {
    id: 'quantum-knot',
    name: 'Quantum Knot',
    ratioLabel: '5:4 Maj 3rd',
    subtitle: 'Luminous torus-knot moiré',
    params: {
      f1: 5.004, f2: 4.000, f3: 4.003, f4: 5.001,
      p1: 0.00, p2: 1.57, p3: 0.785, p4: 1.57,
      d1: 0.0046, d2: 0.0050, d3: 0.0048, d4: 0.0044,
      a1: 0.88, a2: 0.84, a3: 0.88, a4: 0.84,
    },
  },
];

export const PARAM_LIMITS = {
  f: { min: 0.5, max: 6.0, step: 0.001 },
  p: { min: 0, max: +(Math.PI * 2).toFixed(3), step: 0.01 },
  d: { min: 0.0015, max: 0.025, step: 0.0002 },
  a: { min: 0.0, max: 1.0, step: 0.01 },
};

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function sanitizeParams(raw = {}) {
  const fallback = PRESETS[0].params;
  const out = {};
  for (const k of [1, 2, 3, 4]) {
    const f = Number(raw[`f${k}`]);
    const p = Number(raw[`p${k}`]);
    const d = Number(raw[`d${k}`]);
    const a = Number(raw[`a${k}`]);
    out[`f${k}`] = Number.isFinite(f) ? clamp(f, PARAM_LIMITS.f.min, PARAM_LIMITS.f.max) : fallback[`f${k}`];
    out[`p${k}`] = Number.isFinite(p) ? clamp(p, PARAM_LIMITS.p.min, PARAM_LIMITS.p.max) : fallback[`p${k}`];
    out[`d${k}`] = Number.isFinite(d) ? clamp(d, PARAM_LIMITS.d.min, PARAM_LIMITS.d.max) : fallback[`d${k}`];
    out[`a${k}`] = Number.isFinite(a) ? clamp(a, PARAM_LIMITS.a.min, PARAM_LIMITS.a.max) : fallback[`a${k}`];
  }
  return out;
}

/**
 * Computes a deterministic archival specimen seed code from pendulum parameters.
 * Format: HRM-XXX-YYYY
 */
export function computeSeedCode(params) {
  const str = [
    params.f1.toFixed(3), params.f2.toFixed(3), params.f3.toFixed(3), params.f4.toFixed(3),
    params.p1.toFixed(2), params.p2.toFixed(2), params.p3.toFixed(2), params.p4.toFixed(2),
    params.d1.toFixed(4), params.d2.toFixed(4), params.d3.toFixed(4), params.d4.toFixed(4),
    params.a1.toFixed(2), params.a2.toFixed(2), params.a3.toFixed(2), params.a4.toFixed(2),
  ].join('|');

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c + (i << 1);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  const partA = (h1 & 0xfff).toString(16).toUpperCase().padStart(3, '0');
  const partB = (h2 & 0xffff).toString(16).toUpperCase().padStart(4, '0');
  return `HRM-${partA}-${partB}`;
}

export function formatRatioString(params) {
  return `${params.f1.toFixed(3)} : ${params.f2.toFixed(3)} : ${params.f3.toFixed(3)} : ${params.f4.toFixed(3)}`;
}

export function generateHarmonicRandom() {
  const intervals = [
    [1, 1, '1:1 Unison'],
    [2, 1, '2:1 Octave'],
    [3, 2, '3:2 Fifth'],
    [4, 3, '4:3 Fourth'],
    [5, 4, '5:4 Maj 3rd'],
    [5, 3, '5:3 Maj 6th'],
    [3, 1, '3:1 Twelfth'],
    [1.618, 1, 'φ:1 Golden'],
    [4, 2, '4:2 Double'],
    [5, 2, '5:2 Tenth'],
  ];

  const pair = intervals[Math.floor(Math.random() * intervals.length)];
  const detune = () => {
    const mag = 0.002 + Math.random() * 0.013;
    return Math.random() < 0.5 ? -mag : mag;
  };

  const swap = Math.random() < 0.5;
  const hi = pair[0];
  const lo = pair[1];
  const f1 = clamp(+( (swap ? lo : hi) + detune() ).toFixed(3), 0.5, 6);
  const f2 = clamp(+( (swap ? hi : lo) + detune() ).toFixed(3), 0.5, 6);
  const f3 = clamp(+( (Math.random() < 0.75 ? lo : hi) + detune() ).toFixed(3), 0.5, 6);
  const f4 = clamp(+( (Math.random() < 0.75 ? hi : lo) + detune() ).toFixed(3), 0.5, 6);

  const phases = [0, Math.PI / 6, Math.PI / 4, Math.PI / 3, Math.PI / 2, (2 * Math.PI) / 3, Math.PI];
  const pickPhase = () => {
    const base = phases[Math.floor(Math.random() * phases.length)];
    const jitter = (Math.random() - 0.5) * 0.14;
    return +((base + jitter + Math.PI * 2) % (Math.PI * 2)).toFixed(2);
  };

  const baseDamp = 0.0036 + Math.random() * 0.0038;
  const damp = (scale = 1) => +clamp(baseDamp * scale + (Math.random() - 0.5) * 0.0014, 0.0025, 0.011).toFixed(4);

  const primaryAmp = +(0.82 + Math.random() * 0.18).toFixed(2);
  const secondaryAmp = +(0.48 + Math.random() * 0.44).toFixed(2);

  // Subtle asymmetry option for sculptural spirals
  const asymmetric = Math.random() < 0.35;

  return {
    name: `Study No. ${String(Math.floor(100 + Math.random() * 899))}`,
    ratioLabel: pair[2],
    params: {
      f1, f2, f3, f4,
      p1: pickPhase(),
      p2: pickPhase(),
      p3: pickPhase(),
      p4: pickPhase(),
      d1: damp(asymmetric ? 1.35 : 1),
      d2: damp(asymmetric ? 0.78 : 1.05),
      d3: damp(asymmetric ? 1.32 : 1),
      d4: damp(asymmetric ? 0.80 : 1.02),
      a1: primaryAmp,
      a2: secondaryAmp,
      a3: +(primaryAmp * (0.94 + Math.random() * 0.06)).toFixed(2),
      a4: +(secondaryAmp * (0.92 + Math.random() * 0.08)).toFixed(2),
    },
  };
}

export function serializeToQuery({ params, themeId, presetId, title, inkGradient, inkWeight, showGrid, droneEnabled }) {
  const sp = new URLSearchParams();
  sp.set('t', themeId);
  if (presetId) sp.set('pr', presetId);
  if (title) sp.set('title', title);
  for (const k of [1, 2, 3, 4]) {
    sp.set(`f${k}`, params[`f${k}`].toFixed(3));
    sp.set(`p${k}`, params[`p${k}`].toFixed(2));
    sp.set(`d${k}`, params[`d${k}`].toFixed(4));
    sp.set(`a${k}`, params[`a${k}`].toFixed(2));
  }
  sp.set('g', inkGradient ? '1' : '0');
  sp.set('w', inkWeight.toFixed(2));
  sp.set('gr', showGrid ? '1' : '0');
  if (droneEnabled) sp.set('dr', '1');
  return sp.toString();
}

export function hydrateFromURL() {
  if (typeof window === 'undefined') return null;
  const sp = new URLSearchParams(window.location.search);
  const hasParams = ['f1', 'f2', 'f3', 'f4', 't', 'pr'].some((k) => sp.has(k));
  if (!hasParams) return null;

  const themeId = THEMES[sp.get('t')] ? sp.get('t') : 'parchment';
  const presetId = sp.get('pr') || 'custom';
  const matchedPreset = PRESETS.find((p) => p.id === presetId);

  const rawParams = { ...(matchedPreset ? matchedPreset.params : PRESETS[0].params) };
  for (const k of [1, 2, 3, 4]) {
    if (sp.has(`f${k}`)) rawParams[`f${k}`] = sp.get(`f${k}`);
    if (sp.has(`p${k}`)) rawParams[`p${k}`] = sp.get(`p${k}`);
    if (sp.has(`d${k}`)) rawParams[`d${k}`] = sp.get(`d${k}`);
    if (sp.has(`a${k}`)) rawParams[`a${k}`] = sp.get(`a${k}`);
  }

  return {
    themeId,
    presetId: matchedPreset ? matchedPreset.id : 'custom',
    title: sp.get('title') || (matchedPreset ? matchedPreset.name : 'Custom Harmonic'),
    ratioLabel: matchedPreset ? matchedPreset.ratioLabel : 'Custom Tuning',
    params: sanitizeParams(rawParams),
    inkGradient: sp.has('g') ? sp.get('g') !== '0' : true,
    inkWeight: sp.has('w') ? clamp(Number(sp.get('w')) || 1.0, 0.45, 2.2) : 1.0,
    showGrid: sp.has('gr') ? sp.get('gr') !== '0' : true,
    droneEnabled: sp.get('dr') === '1',
  };
}
