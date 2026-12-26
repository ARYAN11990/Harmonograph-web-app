import { clamp } from './constants';

/**
 * Evaluate the 4-pendulum damped harmonograph position at time t.
 *   x(t) = A1 * sin(f1*t + p1) * exp(-d1*t) + A2 * sin(f2*t + p2) * exp(-d2*t)
 *   y(t) = A3 * sin(f3*t + p3) * exp(-d3*t) + A4 * sin(f4*t + p4) * exp(-d4*t)
 */
export function evaluateHarmonograph(t, params) {
  const e1 = Math.exp(-params.d1 * t);
  const e2 = Math.exp(-params.d2 * t);
  const e3 = Math.exp(-params.d3 * t);
  const e4 = Math.exp(-params.d4 * t);

  const ph1 = params.f1 * t + params.p1;
  const ph2 = params.f2 * t + params.p2;
  const ph3 = params.f3 * t + params.p3;
  const ph4 = params.f4 * t + params.p4;

  const x1 = params.a1 * Math.sin(ph1) * e1;
  const x2 = params.a2 * Math.sin(ph2) * e2;
  const y1 = params.a3 * Math.sin(ph3) * e3;
  const y2 = params.a4 * Math.sin(ph4) * e4;

  return {
    x: x1 + x2,
    y: y1 + y2,
    x1, x2, y1, y2,
    e1, e2, e3, e4,
    ph1, ph2, ph3, ph4,
    energy: (e1 + e2 + e3 + e4) * 0.25,
  };
}

/**
 * Compute normalization geometry so the curve fits gracefully within any frame.
 */
export function computeProjection(width, height, params, fillRatio = 0.405) {
  const maxX = Math.max(params.a1 + params.a2, 0.25);
  const maxY = Math.max(params.a3 + params.a4, 0.25);
  const maxAmp = Math.max(maxX, maxY, 0.5);
  const radius = Math.min(width, height) * fillRatio;
  return {
    cx: width * 0.5,
    cy: height * 0.5,
    radius,
    scale: radius / maxAmp,
    maxAmp,
    // Reference velocity magnitude (in normalized model units/s) for ink pooling math
    vRef: Math.max(
      1.2,
      (params.a1 * params.f1 + params.a2 * params.f2 + params.a3 * params.f3 + params.a4 * params.f4) * 0.38
    ),
  };
}

/**
 * Determine natural completion time where remaining envelope decays to ~4% of peak.
 */
export function computeMaxTime(params) {
  const minDamp = Math.max(0.0014, Math.min(params.d1, params.d2, params.d3, params.d4));
  // ln(1 / 0.04) ≈ 3.22, plus gentle taper to preserve silky inner rosettes
  const rawMax = 3.28 / minDamp;
  return clamp(rawMax, 95, 340);
}

/**
 * Linearly interpolate RGB ink color between inkStart and inkEnd.
 */
export function interpolateInkColor(theme, progress, gradientEnabled) {
  if (!gradientEnabled) {
    return theme.inkStart;
  }
  const u = clamp(progress, 0, 1);
  // Subtle S-curve ease so start and finish tones both breathe richly
  const s = u * u * (3 - 2 * u);
  return [
    Math.round(theme.inkStart[0] + (theme.inkEnd[0] - theme.inkStart[0]) * s),
    Math.round(theme.inkStart[1] + (theme.inkEnd[1] - theme.inkStart[1]) * s),
    Math.round(theme.inkStart[2] + (theme.inkEnd[2] - theme.inkStart[2]) * s),
  ];
}

/**
 * Velocity-modulated fountain-pen ink stroke calculator.
 * Slow turns pool richly (wider + darker); fast sweeps render fine razor hairlines.
 */
export function computeInkStyle(theme, vNorm, progress, energy, options = {}) {
  const { inkGradient = true, inkWeight = 1.0, scaleFactor = 1.0 } = options;
  const v = clamp(vNorm, 0, 1.8);
  const slowFactor = Math.exp(-v * 1.45); // 1.0 at dead stop, ~0.07 at peak sweep

  const baseAlpha = theme.isDark ? 0.24 : 0.26;
  const poolAlpha = theme.isDark ? 0.36 : 0.44;
  const alpha = clamp((baseAlpha + slowFactor * poolAlpha) * (0.48 + 0.52 * energy), 0.14, 0.78);

  const baseWidth = (0.46 + slowFactor * 0.92) * inkWeight * scaleFactor;
  const width = clamp(baseWidth, 0.28 * scaleFactor, 3.8 * scaleFactor);

  const rgb = interpolateInkColor(theme, progress, inkGradient);
  return {
    strokeStyle: `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`,
    lineWidth: width,
    rgb,
    alpha,
  };
}

/**
 * Draw a deterministic sequence of sub-steps onto a 2D canvas context.
 * Shared across live animation, instant finish, and high-res poster export.
 */
export function drawCurveSegmentRange(ctx, params, theme, proj, tStart, tEnd, dt, maxTime, options = {}) {
  const {
    inkGradient = true,
    inkWeight = 1.0,
    scaleFactor = 1.0,
    batchSize = 1,
    prevPoint = null,
  } = options;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let last = prevPoint || evaluateHarmonograph(tStart, params);
  let lastPx = proj.cx + last.x * proj.scale;
  let lastPy = proj.cy + last.y * proj.scale;
  let lastNormVel = 0;

  let t = tStart + dt;
  let stepsInBatch = 0;
  let batchOpen = false;

  const end = Math.min(tEnd, maxTime);

  while (t <= end + 1e-9) {
    const curr = evaluateHarmonograph(t, params);
    const px = proj.cx + curr.x * proj.scale;
    const py = proj.cy + curr.y * proj.scale;

    const dx = curr.x - last.x;
    const dy = curr.y - last.y;
    const v = Math.hypot(dx, dy) / dt;
    const vNorm = v / proj.vRef;
    lastNormVel = vNorm;

    const progress = clamp(t / maxTime, 0, 1);

    if (batchSize <= 1) {
      const style = computeInkStyle(theme, vNorm, progress, curr.energy, {
        inkGradient,
        inkWeight,
        scaleFactor,
      });
      ctx.beginPath();
      ctx.strokeStyle = style.strokeStyle;
      ctx.lineWidth = style.lineWidth;
      ctx.moveTo(lastPx, lastPy);
      ctx.lineTo(px, py);
      ctx.stroke();
    } else {
      if (!batchOpen) {
        const style = computeInkStyle(theme, vNorm, progress, curr.energy, {
          inkGradient,
          inkWeight,
          scaleFactor,
        });
        ctx.beginPath();
        ctx.strokeStyle = style.strokeStyle;
        ctx.lineWidth = style.lineWidth;
        ctx.moveTo(lastPx, lastPy);
        batchOpen = true;
        stepsInBatch = 0;
      }
      ctx.lineTo(px, py);
      stepsInBatch++;
      if (stepsInBatch >= batchSize) {
        ctx.stroke();
        batchOpen = false;
      }
    }

    last = curr;
    lastPx = px;
    lastPy = py;
    t += dt;
  }

  if (batchOpen) {
    ctx.stroke();
  }

  return {
    t: Math.min(tEnd, maxTime),
    point: last,
    px: lastPx,
    py: lastPy,
    vNorm: lastNormVel,
  };
}

/**
 * Deterministic PRNG (Mulberry32) so procedural cotton rag texture looks archival and consistent.
 */
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Render procedural archival cotton rag paper texture + subtle vintage drafting grid
 * & compass registration marks onto a canvas context.
 */
export function renderPaperBackground(ctx, width, height, theme, options = {}) {
  const { showGrid = true, isPoster = false, plateRadius = null, plateCenter = null } = options;

  // 1. Subtle radial studio lighting wash
  const cx = plateCenter ? plateCenter.x : width * 0.5;
  const cy = plateCenter ? plateCenter.y : height * 0.5;
  const outerR = Math.hypot(width, height) * 0.62;

  const wash = ctx.createRadialGradient(cx, cy * 0.94, Math.min(width, height) * 0.08, cx, cy, outerR);
  wash.addColorStop(0, theme.bg);
  wash.addColorStop(1, theme.bgEdge);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // 2. Seamless tiled procedural paper grain (fast even on 2400×3000 posters)
  const tileSize = 256;
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = tileSize;
  tileCanvas.height = tileSize;
  const tctx = tileCanvas.getContext('2d');
  const imgData = tctx.createImageData(tileSize, tileSize);
  const data = imgData.data;
  const rng = createRng(theme.isDark ? 90421 : 48173);
  const alphaScale = theme.grainAlpha * 255;

  for (let i = 0; i < data.length; i += 4) {
    const n = (rng() + rng() - 1) * 1.15;
    const tone = n >= 0 ? 255 : 0;
    data[i] = tone;
    data[i + 1] = tone;
    data[i + 2] = tone;
    data[i + 3] = Math.min(255, Math.abs(n) * alphaScale * 1.7);
  }
  tctx.putImageData(imgData, 0, 0);

  // Organic cotton rag micro-fibers inside tile
  const [fr, fg, fb] = theme.fiberColor;
  tctx.lineWidth = 0.65;
  for (let i = 0; i < 62; i++) {
    const x = rng() * tileSize;
    const y = rng() * tileSize;
    const len = 4 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    const bend = (rng() - 0.5) * 4;
    const a = theme.fiberAlpha * (0.35 + rng() * 0.65);
    tctx.strokeStyle = `rgba(${fr},${fg},${fb},${a.toFixed(3)})`;
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
      y + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    tctx.stroke();
  }

  const pattern = ctx.createPattern(tileCanvas, 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Faint scientific drafting grid & compass rings
  if (showGrid) {
    const r = plateRadius || Math.min(width, height) * 0.405;
    const scaleUnit = isPoster ? width / 1200 : 1;
    const step = Math.max(24, Math.round((r / 6) * 2) / 2);
    const majorEvery = 3;

    ctx.save();
    // Minor / Major orthogonal grid radiating softly from plate center
    ctx.lineWidth = Math.max(0.6, 0.75 * scaleUnit);
    for (let i = -30; i <= 30; i++) {
      const gx = cx + i * step;
      if (gx >= 0 && gx <= width) {
        ctx.strokeStyle = i % majorEvery === 0 ? theme.gridMajor : theme.gridColor;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      const gy = cy + i * step;
      if (gy >= 0 && gy <= height) {
        ctx.strokeStyle = i % majorEvery === 0 ? theme.gridMajor : theme.gridColor;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
    }

    // Concentric drafting compass rings
    const ringScales = [0.35, 0.7, 1.0, 1.075];
    for (let idx = 0; idx < ringScales.length; idx++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * ringScales[idx], 0, Math.PI * 2);
      ctx.strokeStyle = idx === 3 ? theme.ringColor : theme.gridMajor;
      ctx.lineWidth = (idx === 3 ? 1.0 : 0.75) * scaleUnit;
      if (idx === 1) ctx.setLineDash([4 * scaleUnit, 6 * scaleUnit]);
      else ctx.setLineDash([]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Protractor degree ticks around outer plate ring
    const outerRing = r * 1.075;
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const isCardinal = deg % 90 === 0;
      const isMajor = deg % 30 === 0;
      const isMid = deg % 15 === 0;
      const tickLen = (isCardinal ? 11 : isMajor ? 7.5 : isMid ? 5 : 2.8) * scaleUnit;

      ctx.strokeStyle = isMajor ? theme.tickColor : theme.gridMajor;
      ctx.lineWidth = (isCardinal ? 1.2 : 0.75) * scaleUnit;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * outerRing, cy + Math.sin(rad) * outerRing);
      ctx.lineTo(cx + Math.cos(rad) * (outerRing + tickLen), cy + Math.sin(rad) * (outerRing + tickLen));
      ctx.stroke();
    }

    // Delicate center registration crosshair
    const ch = 12 * scaleUnit;
    ctx.strokeStyle = theme.tickColor;
    ctx.lineWidth = 0.85 * scaleUnit;
    ctx.beginPath();
    ctx.moveTo(cx - ch, cy);
    ctx.lineTo(cx + ch, cy);
    ctx.moveTo(cx, cy - ch);
    ctx.lineTo(cx, cy + ch);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draw the live articulated 19th-century brass harmonograph mechanism overlay (Layer 2).
 */
export function renderMechanismOverlay(ctx, width, height, params, state, theme, proj, opacity) {
  if (opacity <= 0.005 || !state) return;

  const { cx, cy, radius } = proj;
  const px = proj.cx + state.x * proj.scale;
  const py = proj.cy + state.y * proj.scale;

  ctx.save();
  ctx.globalAlpha = clamp(opacity, 0, 1);

  // Compute tasteful gimbal pivot anchor positions inside viewport edges
  const margin = Math.max(42, Math.min(72, width * 0.06));
  const xPivotX = Math.max(margin, cx - Math.min(radius * 1.38, width * 0.43));
  const xPivotY = cy;

  const topMargin = Math.max(66, Math.min(92, height * 0.1));
  const yPivotX = cx;
  const yPivotY = Math.max(topMargin, cy - Math.min(radius * 1.28, height * 0.40));

  const gimbalR = clamp(radius * 0.105, 22, 34);

  // --- Helper: brass gimbal housing with concentric phase rings ---
  const drawGimbal = (gx, gy, phPrimary, phSecondary, ePrimary, eSecondary, amp1, amp2, label, valText) => {
    // Subtle outer bracket halo
    ctx.beginPath();
    ctx.arc(gx, gy, gimbalR * 1.22, 0, Math.PI * 2);
    ctx.strokeStyle = theme.gridMajor;
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2.5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Primary brass ring
    ctx.beginPath();
    ctx.arc(gx, gy, gimbalR, 0, Math.PI * 2);
    ctx.strokeStyle = theme.brass;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Inner secondary ring
    ctx.beginPath();
    ctx.arc(gx, gy, gimbalR * 0.62, 0, Math.PI * 2);
    ctx.strokeStyle = theme.brassDark;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Primary pendulum arm & bob
    const r1 = gimbalR * (0.45 + 0.52 * Math.max(0.1, ePrimary * amp1));
    const b1x = gx + Math.cos(phPrimary) * r1;
    const b1y = gy + Math.sin(phPrimary) * r1;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(b1x, b1y);
    ctx.strokeStyle = theme.brassLight;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(b1x, b1y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = theme.brassLight;
    ctx.fill();
    ctx.strokeStyle = theme.brassDark;
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // Secondary epicycle arm & bob
    const r2 = gimbalR * 0.56 * Math.max(0.12, eSecondary * amp2);
    const b2x = b1x + Math.cos(phSecondary) * r2;
    const b2y = b1y + Math.sin(phSecondary) * r2;
    ctx.beginPath();
    ctx.moveTo(b1x, b1y);
    ctx.lineTo(b2x, b2y);
    ctx.strokeStyle = theme.brass;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(b2x, b2y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();

    // Center jewel pivot
    ctx.beginPath();
    ctx.arc(gx, gy, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = theme.brass;
    ctx.fill();

    // Micro label
    ctx.font = '400 9px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.isDark ? 'rgba(235, 228, 214, 0.58)' : 'rgba(26, 36, 52, 0.52)';
    ctx.textAlign = 'center';
    ctx.fillText(label, gx, gy + gimbalR * 1.62);
    ctx.fillStyle = theme.brass;
    ctx.fillText(valText, gx, gy + gimbalR * 1.98);

    return { bx: b2x, by: b2y };
  };

  // --- Draw faint axis projection guide lines ---
  ctx.save();
  ctx.strokeStyle = theme.gridMajor;
  ctx.lineWidth = 0.7;
  ctx.setLineDash([3, 6]);
  ctx.beginPath();
  ctx.moveTo(px, yPivotY + gimbalR);
  ctx.lineTo(px, py);
  ctx.moveTo(xPivotX + gimbalR, py);
  ctx.lineTo(px, py);
  ctx.stroke();
  ctx.restore();

  // --- Draw Left (X) & Top (Y) Brass Gimbal Pendulum Stations ---
  const xBob = drawGimbal(
    xPivotX,
    xPivotY,
    state.ph1,
    state.ph2,
    state.e1,
    state.e2,
    params.a1,
    params.a2,
    'X₁+X₂',
    state.x.toFixed(2)
  );
  const yBob = drawGimbal(
    yPivotX,
    yPivotY,
    state.ph3,
    state.ph4,
    state.e3,
    state.e4,
    params.a3,
    params.a4,
    'Y₁+Y₂',
    state.y.toFixed(2)
  );

  // --- Articulated Brass Push-Rods connecting bobs to the pen carriage ---
  const drawPushRod = (x1, y1, x2, y2) => {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, theme.brassDark);
    grad.addColorStop(0.5, theme.brassLight);
    grad.addColorStop(1, theme.brass);

    // Delicate double-shadow drafting rod
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = theme.isDark ? 'rgba(0,0,0,0.35)' : 'rgba(25,20,10,0.12)';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.35;
    ctx.stroke();

    // Decorative mid-sleeve ferrule collar
    const mx = x1 + (x2 - x1) * 0.42;
    const my = y1 + (y2 - y1) * 0.42;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.fillStyle = theme.brass;
    ctx.fillRect(-5, -2, 10, 4);
    ctx.restore();
  };

  // Elbow slide bearings keep push-rods feeling authentically mechanical
  const xSlideY = py * 0.25 + xBob.by * 0.75;
  const xElbowX = xPivotX + gimbalR * 1.48;
  drawPushRod(xBob.bx, xBob.by, xElbowX, xSlideY);
  drawPushRod(xElbowX, xSlideY, px, py);

  const ySlideX = px * 0.25 + yBob.bx * 0.75;
  const yElbowY = yPivotY + gimbalR * 1.48;
  drawPushRod(yBob.bx, yBob.by, ySlideX, yElbowY);
  drawPushRod(ySlideX, yElbowY, px, py);

  // Brass pin rivets at elbow joints
  for (const [jx, jy] of [[xElbowX, xSlideY], [ySlideX, yElbowY]]) {
    ctx.beginPath();
    ctx.arc(jx, jy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = theme.bg;
    ctx.fill();
    ctx.strokeStyle = theme.brass;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(jx, jy, 1.0, 0, Math.PI * 2);
    ctx.fillStyle = theme.brassLight;
    ctx.fill();
  }

  // --- Vernier Polar Indicator on outer plate ring ---
  const polarAng = Math.atan2(py - cy, px - cx);
  const vR = radius * 1.075;
  const vx = cx + Math.cos(polarAng) * vR;
  const vy = cy + Math.sin(polarAng) * vR;
  ctx.beginPath();
  ctx.arc(vx, vy, 3.0, 0, Math.PI * 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  // --- Fountain-Pen Nib Carriage at exact ink contact point (px, py) ---
  // Outer ambient metallic halo
  const halo = ctx.createRadialGradient(px, py, 0, px, py, 20);
  halo.addColorStop(0, theme.nibGlow);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(px, py, 20, 0, Math.PI * 2);
  ctx.fill();

  // Machined brass collar ring
  ctx.beginPath();
  ctx.arc(px, py, 9.5, 0, Math.PI * 2);
  ctx.strokeStyle = theme.brassLight;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(px, py, 6.2, 0, Math.PI * 2);
  ctx.strokeStyle = theme.brassDark;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Crosshair micro-reticle ticks on carriage
  ctx.strokeStyle = theme.brass;
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(a) * 6.5, py + Math.sin(a) * 6.5);
    ctx.lineTo(px + Math.cos(a) * 12.5, py + Math.sin(a) * 12.5);
    ctx.stroke();
  }

  // Ink-filled fountain nib tip bead
  ctx.beginPath();
  ctx.arc(px, py, 2.7, 0, Math.PI * 2);
  ctx.fillStyle = theme.nibInk;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px - 0.7, py - 0.7, 0.85, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();

  ctx.restore();
}

/**
 * Derive new harmonograph parameters from an interactive user "flick" drag vector.
 * Keeps harmonic ratios close to musical consonance so every flick makes gallery-grade art.
 */
export function paramsFromFlick(dx, dy, baseParams, plateRadius) {
  const dist = Math.hypot(dx, dy);
  const normMag = clamp(dist / Math.max(120, plateRadius * 0.92), 0.16, 1.0);
  const angle = Math.atan2(dy, dx);
  const normAngle = (angle + Math.PI * 2) % (Math.PI * 2);

  // Subtle harmonic detune nudged by the flick direction & strength
  const microShift = (normMag - 0.5) * 0.012;
  const phase2 = ((normAngle + Math.PI * 0.5) % (Math.PI * 2));
  const phase4 = ((normAngle * 1.5 + Math.PI * 0.25) % (Math.PI * 2));

  const primaryAmp = +clamp(0.48 + normMag * 0.52, 0.42, 1.0).toFixed(2);
  const secondaryAmp = +clamp(0.32 + Math.abs(Math.sin(angle * 2)) * 0.62, 0.28, 0.94).toFixed(2);

  return {
    ...baseParams,
    f1: +clamp(baseParams.f1 + microShift * 0.65, 0.5, 6.0).toFixed(3),
    f4: +clamp(baseParams.f4 - microShift * 0.45, 0.5, 6.0).toFixed(3),
    p1: +normAngle.toFixed(2),
    p2: +phase2.toFixed(2),
    p3: +((normAngle + Math.PI / 2) % (Math.PI * 2)).toFixed(2),
    p4: +phase4.toFixed(2),
    a1: primaryAmp,
    a2: secondaryAmp,
    a3: +clamp(primaryAmp * (0.9 + 0.1 * Math.cos(angle)), 0.40, 1.0).toFixed(2),
    a4: +clamp(secondaryAmp * (0.85 + 0.15 * Math.sin(angle)), 0.26, 0.96).toFixed(2),
  };
}

/**
 * Render the interactive Flick drag tension vector and a translucent ghost preview curve.
 */
export function renderFlickPreview(ctx, dragState, previewParams, theme, proj) {
  if (!dragState || !previewParams) return;
  const { startX, startY, currX, currY } = dragState;
  const dx = currX - startX;
  const dy = currY - startY;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) return;

  ctx.save();

  // 1. Live ghost preview of the first ~24s of the flicked curve
  ctx.beginPath();
  const dt = 0.04;
  const previewEnd = 26;
  for (let t = 0; t <= previewEnd; t += dt) {
    const pt = evaluateHarmonograph(t, previewParams);
    const gx = proj.cx + pt.x * proj.scale;
    const gy = proj.cy + pt.y * proj.scale;
    if (t === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  }
  ctx.strokeStyle = theme.isDark ? 'rgba(230, 210, 165, 0.30)' : 'rgba(27, 54, 93, 0.24)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 2. Origin drafting anchor
  ctx.beginPath();
  ctx.arc(startX, startY, 12, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.0;
  ctx.setLineDash([3, 3]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(startX, startY, 3, 0, Math.PI * 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  // 3. Taut brass tension vector line
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(currX, currY);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Arrowhead on release direction (inverse pull, like a slingshot!)
  const ang = Math.atan2(dy, dx);
  const head = 9;
  ctx.beginPath();
  ctx.moveTo(currX, currY);
  ctx.lineTo(currX - Math.cos(ang - 0.42) * head, currY - Math.sin(ang - 0.42) * head);
  ctx.moveTo(currX, currY);
  ctx.lineTo(currX - Math.cos(ang + 0.42) * head, currY - Math.sin(ang + 0.42) * head);
  ctx.stroke();

  // 4. Compact telemetry readout pill next to cursor
  const deg = Math.round(((ang * 180) / Math.PI + 360) % 360);
  const magPct = Math.round(clamp(dist / Math.max(120, proj.radius * 0.92), 0.16, 1.0) * 100);
  const text = `θ ${String(deg).padStart(3, '0')}°  ·  A ${magPct}%`;

  ctx.font = '500 10px "JetBrains Mono", monospace';
  const tw = ctx.measureText(text).width;
  const bx = currX + 16;
  const by = currY - 12;
  ctx.fillStyle = theme.isDark ? 'rgba(10, 14, 20, 0.85)' : 'rgba(248, 244, 236, 0.92)';
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.roundRect(bx - 7, by - 11, tw + 14, 20, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.isDark ? '#F5F0E6' : '#1A2434';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx, by - 1);

  ctx.restore();
}
