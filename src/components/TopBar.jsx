import { Check, Download, FileCode2, Link2, SlidersHorizontal } from 'lucide-react';

export default function TopBar({
  title,
  ratioLabel,
  panelOpen,
  onTogglePanel,
  onOpenPoster,
  onExportSVG,
  onCopyLink,
  copied,
}) {
  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 flex items-start justify-between p-4 sm:p-5">
      {/* Top-Left: Subtle Editorial Masthead & Sidebar Toggle */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          onClick={onTogglePanel}
          aria-label={panelOpen ? 'Collapse controls' : 'Open controls'}
          title={panelOpen ? 'Collapse controls' : 'Open controls'}
          className="archival-panel flex h-10 w-10 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105 active:scale-95"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
        </button>

        <div className="archival-panel flex items-center gap-3 rounded-full px-4 py-2">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-serif-display text-xl font-medium tracking-[0.02em] italic leading-none sm:text-[22px]">
              Harmonograph
            </h1>
            <span
              className="hidden h-3 w-px sm:inline-block"
              style={{ backgroundColor: 'var(--ui-border-strong)' }}
            />
            <span
              className="font-mono-tech hidden text-[10px] tracking-[0.14em] uppercase sm:inline-block"
              style={{ color: 'var(--ui-muted)' }}
            >
              {title} · {ratioLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Top-Right: Export & Share Toolbar */}
      <div className="pointer-events-auto archival-panel flex items-center gap-1 rounded-full p-1">
        <button
          type="button"
          onClick={onOpenPoster}
          title="Export Museum Poster (PNG)"
          className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors hover:opacity-85"
          style={{
            backgroundColor: 'var(--ui-pill-active)',
            color: 'var(--ui-pill-active-text)',
          }}
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span className="font-mono-tech tracking-[0.06em] uppercase">Poster</span>
        </button>

        <button
          type="button"
          onClick={onExportSVG}
          title="Export Plotter-Ready Vector (SVG)"
          className="flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] transition-opacity hover:opacity-70"
          style={{ color: 'var(--ui-text)' }}
        >
          <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span className="font-mono-tech hidden tracking-[0.06em] uppercase sm:inline">SVG</span>
        </button>

        <span
          className="h-4 w-px"
          style={{ backgroundColor: 'var(--ui-border)' }}
        />

        <button
          type="button"
          onClick={onCopyLink}
          title="Copy Share Link"
          className="flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] transition-colors"
          style={{ color: copied ? 'var(--ui-accent)' : 'var(--ui-text)' }}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          )}
          <span className="font-mono-tech hidden tracking-[0.06em] uppercase sm:inline">
            {copied ? 'Copied' : 'Share'}
          </span>
        </button>
      </div>
    </header>
  );
}
