import {
  computeSeedCode,
  formatRatioString,
} from './constants';
import {
  computeMaxTime,
  computeProjection,
  drawCurveSegmentRange,
  evaluateHarmonograph,
  interpolateInkColor,
  renderPaperBackground,
} from './harmonograph';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

/**
 * Render and download a high-resolution museum gallery poster PNG.
 * Formats:
 *  - 'portrait': 2400 x 3000 px
 *  - 'square':   2400 x 2400 px
 */
export async function exportPosterPNG({
  params,
  theme,
  title = 'Celestial Rose',
  ratioLabel = 'Harmonic Study',
  format = 'portrait',
  inkGradient = true,
  inkWeight = 1.0,
  showGrid = true,
}) {
  // Ensure web fonts are loaded before drawing caption text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback cleanly to system serif/mono
    }
  }

  const width = 2400;
  const height = format === 'square' ? 2400 : 3000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Museum matte proportions
  const framePad = format === 'square' ? 128 : 148;
  const captionH = format === 'square' ? 260 : 380;
  const artTop = framePad;
  const artHeight = height - framePad - captionH;
  const plateCenter = { x: width * 0.5, y: artTop + artHeight * 0.5 };
  const plateRadius = Math.min(width - framePad * 2.6, artHeight * 0.88) * 0.455;

  // 1. Procedural cotton paper texture + optional faint drafting compass grid
  renderPaperBackground(ctx, width, height, theme, {
    showGrid,
    isPoster: true,
    plateRadius,
    plateCenter,
  });

  // 2. Render full harmonograph curve at crisp native 2400px resolution
  const proj = {
    ...computeProjection(width, height, params, 0.4),
    cx: plateCenter.x,
    cy: plateCenter.y,
    radius: plateRadius,
    scale: plateRadius / Math.max(params.a1 + params.a2, params.a3 + params.a4, 0.5),
  };

  const maxTime = computeMaxTime(params);
  // Crisp high-res sub-stepping (batched by 2 for fast export + velocity-rich pooling)
  drawCurveSegmentRange(ctx, params, theme, proj, 0, maxTime, 0.005, maxTime, {
    inkGradient,
    inkWeight,
    scaleFactor: 2.35,
    batchSize: 2,
  });

  // 3. Museum archival double-hairline matte border & corner registration marks
  ctx.save();
  ctx.strokeStyle = theme.posterBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(framePad, framePad, width - framePad * 2, height - framePad * 2);

  ctx.lineWidth = 1.25;
  const innerInset = 18;
  ctx.strokeRect(
    framePad + innerInset,
    framePad + innerInset,
    width - (framePad + innerInset) * 2,
    height - (framePad + innerInset) * 2
  );

  // Corner brass crosshair registration ticks
  const tickLen = 28;
  const corners = [
    [framePad, framePad, -1, -1],
    [width - framePad, framePad, 1, -1],
    [framePad, height - framePad, -1, 1],
    [width - framePad, height - framePad, 1, 1],
  ];
  ctx.strokeStyle = theme.brass;
  ctx.lineWidth = 2.2;
  for (const [cx0, cy0, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx0, cy0 + sy * 8);
    ctx.lineTo(cx0, cy0 + sy * (8 + tickLen));
    ctx.moveTo(cx0 + sx * 8, cy0);
    ctx.lineTo(cx0 + sx * (8 + tickLen), cy0);
    ctx.stroke();
  }

  // Horizontal archival rule separating plate and caption band
  const dividerY = height - captionH + (format === 'square' ? 12 : 28);
  ctx.strokeStyle = theme.posterBorder;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(framePad + 72, dividerY);
  ctx.lineTo(width - framePad - 72, dividerY);
  ctx.stroke();
  ctx.restore();

  // 4. Museum Exhibition Caption Typography
  const seed = computeSeedCode(params);
  const ratioStr = formatRatioString(params);
  const textLeft = framePad + 76;
  const textRight = width - framePad - 76;
  const baseMid = dividerY + (height - framePad - dividerY) * 0.46;

  // Left: Serif specimen title & subtitle
  ctx.save();
  ctx.fillStyle = theme.posterText;
  ctx.font = `italic 500 ${format === 'square' ? 84 : 108}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const maxTitleWidth = (textRight - textLeft) * 0.52;
  ctx.fillText(title, textLeft, baseMid + (format === 'square' ? 10 : 12), maxTitleWidth);

  ctx.fillStyle = theme.posterMuted;
  ctx.font = `400 ${format === 'square' ? 24 : 26}px "JetBrains Mono", monospace`;
  ctx.fillText(
    `HARMONOGRAPH · ${ratioLabel.toUpperCase()} · ${theme.name.toUpperCase()}`,
    textLeft,
    baseMid + (format === 'square' ? 58 : 68),
    maxTitleWidth
  );

  // Right: Exact frequency ratios, seed code, and decay signature
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.posterText;
  ctx.font = `500 ${format === 'square' ? 26 : 30}px "JetBrains Mono", monospace`;
  ctx.fillText(`f₁:f₂:f₃:f₄  ${ratioStr}`, textRight, baseMid + (format === 'square' ? 4 : 6));

  const meanDamp = ((params.d1 + params.d2 + params.d3 + params.d4) * 0.25).toFixed(4);
  ctx.fillStyle = theme.posterMuted;
  ctx.font = `400 ${format === 'square' ? 22 : 25}px "JetBrains Mono", monospace`;
  ctx.fillText(`SEED ${seed}  ·  DECAY δ̄ ${meanDamp}`, textRight, baseMid + (format === 'square' ? 52 : 62));

  // Top plate micro folio number
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.posterMuted;
  ctx.font = '400 22px "JetBrains Mono", monospace';
  ctx.fillText(`PLATE NO. ${seed.slice(-4)}  —  VIRTUAL PENDULUM DRAFTING MACHINE`, width * 0.5, framePad + 66);
  ctx.restore();

  // Convert to PNG Blob & trigger download
  const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'harmonograph';
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (blob) {
    triggerDownload(blob, `${safeSlug}-${format}-${seed.toLowerCase()}.png`);
  }
  return { seed, filename: `${safeSlug}-${format}-${seed.toLowerCase()}.png` };
}

/**
 * Generate and download a clean, pen-plotter-ready vector SVG file.
 * Splits the path into sequential decay-phase layers so users can plot or color-edit bands easily.
 */
export function exportVectorSVG({
  params,
  theme,
  title = 'Celestial Rose',
  inkGradient = true,
  inkWeight = 1.0,
  includeBackground = false,
}) {
  const size = 1000;
  const cx = size * 0.5;
  const cy = size * 0.5;
  const radius = size * 0.42;
  const maxAmp = Math.max(params.a1 + params.a2, params.a3 + params.a4, 0.5);
  const scale = radius / maxAmp;
  const maxTime = computeMaxTime(params);
  const seed = computeSeedCode(params);
  const ratioStr = formatRatioString(params);

  // Split curve into 12 smooth gradient bands for pen plotters / Illustrator layers
  const bands = inkGradient ? 12 : 1;
  const dt = 0.008;
  const minDistSq = 0.09; // ~0.3px decimation on 1000px viewBox for crisp yet lean SVG

  const paths = [];
  for (let b = 0; b < bands; b++) {
    const t0 = (b / bands) * maxTime;
    const t1 = ((b + 1) / bands) * maxTime;
    const progress = (b + 0.5) / bands;
    const rgb = interpolateInkColor(theme, progress, inkGradient);
    const hex = `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    const opacity = (theme.isDark ? 0.62 : 0.72) * (1 - progress * 0.25);
    const strokeW = (0.55 * inkWeight).toFixed(2);

    let dParts = [];
    let lastX = null;
    let lastY = null;

    for (let t = t0; t <= t1 + 1e-9; t += dt) {
      const pt = evaluateHarmonograph(Math.min(t, maxTime), params);
      const px = cx + pt.x * scale;
      const py = cy + pt.y * scale;
      if (lastX === null) {
        dParts.push(`M${px.toFixed(2)} ${py.toFixed(2)}`);
        lastX = px;
        lastY = py;
      } else {
        const dx = px - lastX;
        const dy = py - lastY;
        if (dx * dx + dy * dy >= minDistSq || t + dt > t1) {
          dParts.push(`L${px.toFixed(2)} ${py.toFixed(2)}`);
          lastX = px;
          lastY = py;
        }
      }
    }

    if (dParts.length > 1) {
      paths.push(
        `    <path id="band-${b + 1}" d="${dParts.join('')}" fill="none" stroke="${hex}" stroke-opacity="${opacity.toFixed(3)}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" />`
      );
    }
  }

  const bgRect = includeBackground
    ? `  <rect width="${size}" height="${size}" fill="${theme.bg}" />\n`
    : '';

  const svg = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    `  <title>${escapeXml(title)} — Harmonograph (${seed})</title>`,
    `  <desc>4-Pendulum Damped Harmonograph | Ratios ${ratioStr} | Seed ${seed}</desc>`,
    bgRect + `  <g id="harmonograph-paths">`,
    paths.join('\n'),
    `  </g>`,
    `</svg>`,
  ].join('\n');

  const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'harmonograph';
  const filename = `${safeSlug}-${seed.toLowerCase()}.svg`;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, filename);
  return { seed, filename };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
