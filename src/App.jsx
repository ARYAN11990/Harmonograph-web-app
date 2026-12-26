import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PRESETS,
  THEMES,
  computeSeedCode,
  formatRatioString,
  generateHarmonicRandom,
  hydrateFromURL,
  serializeToQuery,
} from './engine/constants';
import { audioEngine } from './engine/audio';
import { exportPosterPNG, exportVectorSVG } from './engine/exporter';
import HarmonographCanvas from './components/HarmonographCanvas';
import TopBar from './components/TopBar';
import ControlPanel from './components/ControlPanel';
import PlaybackBar from './components/PlaybackBar';
import ExportModal from './components/ExportModal';

export default function App() {
  // Hydrate initial state from URL share params if present
  const hydrated = useMemo(() => hydrateFromURL(), []);

  const [themeId, setThemeId] = useState(hydrated?.themeId || 'parchment');
  const [presetId, setPresetId] = useState(hydrated?.presetId || PRESETS[0].id);
  const [title, setTitle] = useState(hydrated?.title || PRESETS[0].name);
  const [ratioLabel, setRatioLabel] = useState(hydrated?.ratioLabel || PRESETS[0].ratioLabel);
  const [params, setParams] = useState(hydrated?.params || PRESETS[0].params);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(6);
  const [showMechanism, setShowMechanism] = useState(true);
  const [showGrid, setShowGrid] = useState(hydrated?.showGrid ?? true);
  const [inkGradient, setInkGradient] = useState(hydrated?.inkGradient ?? true);
  const [inkWeight, setInkWeight] = useState(hydrated?.inkWeight ?? 1.0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [droneEnabled, setDroneEnabled] = useState(hydrated?.droneEnabled ?? false);

  const [panelOpen, setPanelOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const [telemetry, setTelemetry] = useState({
    t: 0,
    maxTime: 240,
    progress: 0,
    x: 0,
    y: 0,
    energy: 1,
    finished: false,
  });

  const canvasRef = useRef(null);
  const toastTimerRef = useRef(null);

  const theme = THEMES[themeId] || THEMES.parchment;
  const seedCode = useMemo(() => computeSeedCode(params), [params]);
  const ratioStr = useMemo(() => formatRatioString(params), [params]);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Auto-fade onboarding hint after 6.5s
  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 6500);
    return () => clearTimeout(timer);
  }, []);

  // Clean up audio context on unmount
  useEffect(() => {
    return () => {
      audioEngine.dispose();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    setShowHint(false);
    if (telemetry.finished) {
      canvasRef.current?.clearAndRestart();
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [telemetry.finished]);

  const handleSelectPreset = useCallback((preset) => {
    setShowHint(false);
    setPresetId(preset.id);
    setTitle(preset.name);
    setRatioLabel(preset.ratioLabel);
    setParams({ ...preset.params });
    setIsPlaying(true);
  }, []);

  const handleRandomize = useCallback(() => {
    setShowHint(false);
    const next = generateHarmonicRandom();
    setPresetId('custom');
    setTitle(next.name);
    setRatioLabel(next.ratioLabel);
    setParams(next.params);
    setIsPlaying(true);
    showToast(`Tuned ${next.ratioLabel}`);
  }, [showToast]);

  const handleChangeParam = useCallback((key, value) => {
    setShowHint(false);
    setPresetId('custom');
    setRatioLabel('Custom Tuning');
    setParams((prev) => ({ ...prev, [key]: value }));
    setIsPlaying(true);
  }, []);

  const handleMirrorXY = useCallback(() => {
    setShowHint(false);
    setPresetId('custom');
    setRatioLabel('Symmetric Study');
    setParams((prev) => ({
      ...prev,
      f3: prev.f2,
      f4: prev.f1,
      a3: prev.a1,
      a4: prev.a2,
      d3: prev.d1,
      d4: prev.d2,
      p3: +((prev.p1 + Math.PI / 2) % (Math.PI * 2)).toFixed(2),
      p4: +((prev.p2 + Math.PI / 2) % (Math.PI * 2)).toFixed(2),
    }));
    setIsPlaying(true);
    showToast('Mirrored X → Y');
  }, [showToast]);

  const handleFlickComplete = useCallback(
    (nextParams) => {
      setShowHint(false);
      setPresetId('custom');
      setTitle('Flick Study');
      setRatioLabel('Kinetic Impulse');
      setParams(nextParams);
      setIsPlaying(true);
      showToast('Pendulum released');
    },
    [showToast]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      audioEngine.setEnabled(next, params);
      if (next) {
        audioEngine.setDroneEnabled(droneEnabled, params);
        showToast('Paper acoustics enabled');
      } else {
        showToast('Audio muted');
      }
      return next;
    });
  }, [params, droneEnabled, showToast]);

  const handleToggleDrone = useCallback(() => {
    setDroneEnabled((prev) => {
      const next = !prev;
      audioEngine.setDroneEnabled(next, params);
      if (next && !soundEnabled) {
        setSoundEnabled(true);
        audioEngine.setEnabled(true, params);
        showToast('Harmonic drone enabled');
      } else {
        showToast(next ? 'Harmonic drone on' : 'Harmonic drone off');
      }
      return next;
    });
  }, [params, soundEnabled, showToast]);

  const handleClear = useCallback(() => {
    setShowHint(false);
    canvasRef.current?.clearAndRestart();
    setIsPlaying(true);
  }, []);

  const handleInstantComplete = useCallback(() => {
    setShowHint(false);
    canvasRef.current?.instantComplete();
  }, []);

  const handleCopyLink = useCallback(async () => {
    const query = serializeToQuery({
      params,
      themeId,
      presetId,
      title,
      inkGradient,
      inkWeight,
      showGrid,
      droneEnabled,
    });
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    try {
      window.history.replaceState(null, '', `?${query}`);
    } catch {
      // Ignore history restriction in sandboxed environments
    }

    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      // Legacy fallback
      const input = document.createElement('textarea');
      input.value = url;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(input);
    }

    if (ok) {
      setCopied(true);
      showToast('Share link copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } else {
      showToast('URL updated in address bar');
    }
  }, [params, themeId, presetId, title, inkGradient, inkWeight, showGrid, droneEnabled, showToast]);

  const handleDownloadPNG = useCallback(
    async ({ title: exportTitle, format, showGrid: gridFlag }) => {
      const res = await exportPosterPNG({
        params,
        theme,
        title: exportTitle,
        ratioLabel,
        format,
        inkGradient,
        inkWeight,
        showGrid: gridFlag,
      });
      showToast(`Exported ${format === 'square' ? '2400×2400' : '2400×3000'} PNG · ${res.seed}`);
    },
    [params, theme, ratioLabel, inkGradient, inkWeight, showToast]
  );

  const handleDownloadSVG = useCallback(
    ({ title: exportTitle = title, includeBackground = false } = {}) => {
      const res = exportVectorSVG({
        params,
        theme,
        title: exportTitle,
        inkGradient,
        inkWeight,
        includeBackground,
      });
      showToast(`Exported plotter SVG · ${res.seed}`);
    },
    [params, theme, title, inkGradient, inkWeight, showToast]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      if (e.code === 'Escape') {
        if (exportOpen) setExportOpen(false);
        else if (panelOpen) setPanelOpen(false);
        return;
      }

      if (exportOpen) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          handleTogglePlay();
          break;
        case 'KeyR':
          e.preventDefault();
          handleRandomize();
          break;
        case 'KeyC':
          e.preventDefault();
          handleClear();
          break;
        case 'KeyM':
          e.preventDefault();
          setShowMechanism((v) => !v);
          break;
        case 'KeyF':
          e.preventDefault();
          handleInstantComplete();
          break;
        case 'KeyA':
          e.preventDefault();
          handleToggleSound();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    exportOpen,
    panelOpen,
    handleTogglePlay,
    handleRandomize,
    handleClear,
    handleInstantComplete,
    handleToggleSound,
  ]);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      style={{
        ...theme.css,
        backgroundColor: theme.bg,
        color: theme.css['--ui-text'],
      }}
    >
      {/* Full-Viewport 3-Layer HiDPI Harmonograph Stage */}
      <HarmonographCanvas
        ref={canvasRef}
        params={params}
        theme={theme}
        isPlaying={isPlaying}
        speed={speed}
        showMechanism={showMechanism}
        showGrid={showGrid}
        inkGradient={inkGradient}
        inkWeight={inkWeight}
        onTelemetry={setTelemetry}
        onFlickComplete={handleFlickComplete}
        onFirstInteraction={() => setShowHint(false)}
      />

      {/* Minimal Top Masthead & Export Toolbar */}
      <TopBar
        title={title}
        ratioLabel={ratioLabel}
        panelOpen={panelOpen}
        onTogglePanel={() => {
          setShowHint(false);
          setPanelOpen((v) => !v);
        }}
        onOpenPoster={() => setExportOpen(true)}
        onExportSVG={() => handleDownloadSVG({ title, includeBackground: false })}
        onCopyLink={handleCopyLink}
        copied={copied}
      />

      {/* Collapsible Floating Instrument Panel (Sidebar on desktop, Drawer on mobile) */}
      <ControlPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        themeId={themeId}
        onSelectTheme={setThemeId}
        presetId={presetId}
        onSelectPreset={handleSelectPreset}
        onRandomize={handleRandomize}
        params={params}
        onChangeParam={handleChangeParam}
        onMirrorXY={handleMirrorXY}
        inkGradient={inkGradient}
        onToggleInkGradient={() => setInkGradient((v) => !v)}
        inkWeight={inkWeight}
        onChangeInkWeight={setInkWeight}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        droneEnabled={droneEnabled}
        onToggleDrone={handleToggleDrone}
      />

      {/* Subtle Bottom-Right Archival Telemetry Plate (Desktop) */}
      <div
        className="pointer-events-none fixed right-5 bottom-5 z-10 hidden flex-col items-end gap-0.5 font-mono-tech text-[9.5px] tracking-[0.08em] uppercase opacity-60 transition-opacity duration-300 lg:flex"
        style={{ color: 'var(--ui-text)' }}
      >
        <div>{ratioStr}</div>
        <div style={{ color: 'var(--ui-muted)' }}>
          {seedCode} · ({telemetry.x >= 0 ? '+' : ''}
          {telemetry.x.toFixed(2)}, {telemetry.y >= 0 ? '+' : ''}
          {telemetry.y.toFixed(2)})
        </div>
      </div>

      {/* Auto-fading Onboarding Hint */}
      {showHint && (
        <div
          className="pointer-events-none fixed bottom-[76px] left-1/2 z-20 -translate-x-1/2 animate-fade-hint whitespace-nowrap rounded-full px-4 py-1.5 archival-panel"
        >
          <p className="font-serif-display text-[15px] italic tracking-[0.01em] opacity-90">
            Drag anywhere to flick the pendulum, or pick a harmonic preset.
          </p>
        </div>
      )}

      {/* Floating Bottom Playback Pill */}
      <PlaybackBar
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        speed={speed}
        onChangeSpeed={setSpeed}
        onInstantComplete={handleInstantComplete}
        onClear={handleClear}
        showMechanism={showMechanism}
        onToggleMechanism={() => setShowMechanism((v) => !v)}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        progress={telemetry.progress}
        finished={telemetry.finished}
      />

      {/* Toast Notification Pill */}
      {toast && (
        <div
          className="pointer-events-none fixed bottom-[76px] left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-1.5 archival-panel animate-fade-hint md:top-5 md:bottom-auto"
        >
          <span className="font-mono-tech text-[10px] tracking-[0.1em] uppercase whitespace-nowrap">
            {toast}
          </span>
        </div>
      )}

      {/* Museum Poster PNG & Vector SVG Export Modal */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        params={params}
        theme={theme}
        initialTitle={title}
        ratioLabel={ratioLabel}
        inkGradient={inkGradient}
        inkWeight={inkWeight}
        showGridDefault={showGrid}
        onDownloadPNG={handleDownloadPNG}
        onDownloadSVG={handleDownloadSVG}
      />
    </div>
  );
}
