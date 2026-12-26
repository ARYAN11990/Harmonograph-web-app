import { useEffect, useRef, useState } from 'react';
import { Download, FileCode2, X } from 'lucide-react';
import { computeSeedCode, formatRatioString } from '../engine/constants';
import {
  computeMaxTime,
  computeProjection,
  drawCurveSegmentRange,
  renderPaperBackground,
} from '../engine/harmonograph';

export default function ExportModal({
  open,
  onClose,
  params,
  theme,
  initialTitle,
  ratioLabel,
  inkGradient,
  inkWeight,
  showGridDefault,
  onDownloadPNG,
  onDownloadSVG,
}) {
  const [format, setFormat] = useState('portrait');
  const [posterTitle, setPosterTitle] = useState(initialTitle);
  const [includeGrid, setIncludeGrid] = useState(showGridDefault);
  const [svgBg, setSvgBg] = useState(false);
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    if (open) {
      setPosterTitle(initialTitle);
      setIncludeGrid(showGridDefault);
    }
  }, [open, initialTitle, showGridDefault]);

  // Render live crisp miniature poster preview inside the modal
  useEffect(() => {
    if (!open || !previewRef.current) return;
    const canvas = previewRef.current;
    const w = 480;
    const h = format === 'square' ? 480 : 600;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${Math.round(w * 0.56)}px`;
    canvas.style.height = `${Math.round(h * 0.56)}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = 26;
    const capH = format === 'square' ? 54 : 74;
    const artH = h - pad - capH;
    const center = { x: w * 0.5, y: pad + artH * 0.5 };
    const plateR = Math.min(w - pad * 2.5, artH * 0.88) * 0.455;

    renderPaperBackground(ctx, w, h, theme, {
      showGrid: includeGrid,
      isPoster: true,
      plateRadius: plateR,
      plateCenter: center,
    });

    const proj = {
      ...computeProjection(w, h, params, 0.4),
      cx: center.x,
      cy: center.y,
      radius: plateR,
      scale: plateR / Math.max(params.a1 + params.a2, params.a3 + params.a4, 0.5),
    };
    const maxTime = computeMaxTime(params);
    drawCurveSegmentRange(ctx, params, theme, proj, 0, maxTime, 0.025, maxTime, {
      inkGradient,
      inkWeight,
      scaleFactor: 0.48,
      batchSize: 3,
    });

    ctx.strokeStyle = theme.posterBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    const divY = h - capH + 4;
    ctx.beginPath();
    ctx.moveTo(pad + 14, divY);
    ctx.lineTo(w - pad - 14, divY);
    ctx.stroke();

    const seed = computeSeedCode(params);
    ctx.fillStyle = theme.posterText;
    ctx.font = `italic 500 ${format === 'square' ? 18 : 22}px "Cormorant Garamond", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText(posterTitle || 'Untitled Harmonic', pad + 14, divY + (format === 'square' ? 24 : 30));

    ctx.fillStyle = theme.posterMuted;
    ctx.font = '400 7.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(seed, w - pad - 14, divY + (format === 'square' ? 22 : 28));
  }, [open, format, includeGrid, posterTitle, params, theme, inkGradient, inkWeight]);

  if (!open) return null;

  const seed = computeSeedCode(params);
  const ratioStr = formatRatioString(params);

  const handlePNG = async () => {
    setExporting(true);
    try {
      await onDownloadPNG({
        title: posterTitle.trim() || 'Untitled Harmonic',
        format,
        showGrid: includeGrid,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="archival-panel animate-modal-in grid w-full max-w-[680px] grid-cols-1 gap-6 overflow-hidden rounded-2xl p-6 sm:grid-cols-[auto_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Live Miniature Poster Preview */}
        <div className="flex items-center justify-center rounded-xl bg-black/5 p-3">
          <canvas
            ref={previewRef}
            className="rounded shadow-lg"
          />
        </div>

        {/* Right: Export Settings */}
        <div className="flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.16em] uppercase" style={{ color: 'var(--ui-muted)' }}>
                  Archival Edition
                </p>
                <h2 className="font-serif-display text-2xl font-medium italic">
                  Export Plate
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close export modal"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Specimen Title Input */}
            <div className="space-y-1.5">
              <label className="font-mono-tech text-[9.5px] tracking-[0.12em] uppercase" style={{ color: 'var(--ui-muted)' }}>
                Specimen Title
              </label>
              <input
                type="text"
                value={posterTitle}
                maxLength={38}
                onChange={(e) => setPosterTitle(e.target.value)}
                className="font-serif-display w-full rounded-lg border bg-transparent px-3 py-2 text-lg focus:outline-none"
                style={{ borderColor: 'var(--ui-border-strong)' }}
                placeholder="Celestial Rose"
              />
            </div>

            {/* Format Selector */}
            <div className="space-y-1.5">
              <span className="font-mono-tech text-[9.5px] tracking-[0.12em] uppercase" style={{ color: 'var(--ui-muted)' }}>
                Poster Dimensions
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'portrait', label: 'Portrait', dims: '2400 × 3000 px' },
                  { id: 'square', label: 'Square', dims: '2400 × 2400 px' },
                ].map((opt) => {
                  const active = format === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormat(opt.id)}
                      className="flex cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors"
                      style={{
                        borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                        backgroundColor: active ? 'var(--ui-pill)' : 'transparent',
                      }}
                    >
                      <span className="font-mono-tech text-[11px] font-medium">{opt.label}</span>
                      <span className="font-mono-tech text-[9.5px]" style={{ color: 'var(--ui-muted)' }}>
                        {opt.dims}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Options */}
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="font-mono-tech flex cursor-pointer items-center gap-2 text-[10px]">
                <input
                  type="checkbox"
                  checked={includeGrid}
                  onChange={(e) => setIncludeGrid(e.target.checked)}
                  className="accent-[var(--ui-accent)]"
                />
                Include Drafting Grid
              </label>
              <label className="font-mono-tech flex cursor-pointer items-center gap-2 text-[10px]">
                <input
                  type="checkbox"
                  checked={svgBg}
                  onChange={(e) => setSvgBg(e.target.checked)}
                  className="accent-[var(--ui-accent)]"
                />
                SVG Paper Fill
              </label>
            </div>

            {/* Metadata Strip */}
            <div
              className="rounded-lg border px-3 py-2 font-mono-tech text-[9.5px] leading-relaxed"
              style={{ borderColor: 'var(--ui-border)', color: 'var(--ui-muted)' }}
            >
              <div>{ratioLabel} · {ratioStr}</div>
              <div>SEED {seed}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={exporting}
              onClick={handlePNG}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-medium transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: 'var(--ui-pill-active)',
                color: 'var(--ui-pill-active-text)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="font-mono-tech tracking-[0.06em] uppercase">
                {exporting ? 'Rendering 2400px…' : 'Download PNG'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onDownloadSVG({ title: posterTitle.trim() || 'Untitled Harmonic', includeBackground: svgBg })}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-[11px] transition-colors hover:opacity-85"
              style={{ borderColor: 'var(--ui-border-strong)' }}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span className="font-mono-tech tracking-[0.06em] uppercase">SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
