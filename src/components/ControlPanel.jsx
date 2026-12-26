import { useState } from 'react';
import {
  AudioLines,
  Copy,
  Grid,
  Minus,
  Palette,
  Plus,
  Shuffle,
  X,
} from 'lucide-react';
import {
  MUSICAL_RATIOS,
  PARAM_LIMITS,
  PENDULUM_META,
  PRESETS,
  THEME_LIST,
  clamp,
} from '../engine/constants';

export default function ControlPanel({
  open,
  onClose,
  themeId,
  onSelectTheme,
  presetId,
  onSelectPreset,
  onRandomize,
  params,
  onChangeParam,
  onMirrorXY,
  inkGradient,
  onToggleInkGradient,
  inkWeight,
  onChangeInkWeight,
  showGrid,
  onToggleGrid,
  droneEnabled,
  onToggleDrone,
}) {
  const [activeTab, setActiveTab] = useState(1);

  const fKey = `f${activeTab}`;
  const pKey = `p${activeTab}`;
  const dKey = `d${activeTab}`;
  const aKey = `a${activeTab}`;
  const activeMeta = PENDULUM_META.find((m) => m.key === activeTab);

  const nudgeFreq = (delta) => {
    const next = clamp(+(params[fKey] + delta).toFixed(3), PARAM_LIMITS.f.min, PARAM_LIMITS.f.max);
    onChangeParam(fKey, next);
  };

  const snapRatio = (ratioVal) => {
    // Keep subtle micro-detune (0.002) only if already exact integer? Snap cleanly first for precision.
    onChangeParam(fKey, +clamp(ratioVal, PARAM_LIMITS.f.min, PARAM_LIMITS.f.max).toFixed(3));
  };

  return (
    <>
      {/* Subtle mobile scrim when drawer is open */}
      <div
        className={`fixed inset-0 z-20 bg-black/20 backdrop-blur-[1px] transition-opacity duration-200 md:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />

      <aside
        aria-label="Harmonograph Controls"
        className={`archival-panel fixed z-30 flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          right-3 bottom-20 left-3 max-h-[68vh] rounded-2xl
          md:top-[72px] md:right-auto md:bottom-6 md:left-5 md:max-h-none md:w-[292px] md:rounded-2xl
          ${
            open
              ? 'pointer-events-auto translate-y-0 opacity-100 md:translate-x-0'
              : 'pointer-events-none translate-y-[115%] opacity-0 md:translate-x-[-115%] md:translate-y-0'
          }`}
      >
        {/* Header Bar */}
        <div
          className="flex shrink-0 items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--ui-border)' }}
        >
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase" style={{ color: 'var(--ui-muted)' }}>
              Instrument Deck
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close controls"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="archival-scroll flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {/* 1. Studio Paper & Ink Themes */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-mono-tech text-[10px] tracking-[0.15em] uppercase" style={{ color: 'var(--ui-muted)' }}>
                Paper &amp; Ink
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {THEME_LIST.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    className="group flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-all"
                    style={{
                      backgroundColor: active ? 'var(--ui-pill)' : 'transparent',
                      borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                    }}
                  >
                    <span
                      className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border"
                      style={{
                        backgroundColor: t.bg,
                        borderColor: active ? t.accent : 'rgba(128,128,128,0.35)',
                      }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          background: `linear-gradient(135deg, ${t.inkStartHex} 0%, ${t.inkEndHex} 100%)`,
                        }}
                      />
                    </span>
                    <span className="font-mono-tech truncate text-[10.5px] tracking-[0.02em]">
                      {t.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr style={{ borderColor: 'var(--ui-border)' }} />

          {/* 2. Curated Harmonic Presets + Smart Randomize */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-mono-tech text-[10px] tracking-[0.15em] uppercase" style={{ color: 'var(--ui-muted)' }}>
                Harmonic Presets
              </h2>
              <button
                type="button"
                onClick={onRandomize}
                title="Harmonic Randomize (R)"
                className="flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] transition-all hover:opacity-85 active:scale-95"
                style={{
                  backgroundColor: 'var(--ui-pill-active)',
                  color: 'var(--ui-pill-active-text)',
                  borderColor: 'transparent',
                }}
              >
                <Shuffle className="h-3 w-3" strokeWidth={1.8} />
                <span className="font-mono-tech tracking-[0.08em] uppercase">Random</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {PRESETS.map((preset) => {
                const active = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    className="flex cursor-pointer flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-all hover:opacity-90"
                    style={{
                      backgroundColor: active ? 'var(--ui-pill)' : 'transparent',
                      borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                    }}
                  >
                    <span className="font-serif-display text-[14.5px] font-medium leading-tight">
                      {preset.name}
                    </span>
                    <span
                      className="font-mono-tech mt-0.5 text-[9px] tracking-[0.06em] uppercase"
                      style={{ color: active ? 'var(--ui-accent)' : 'var(--ui-muted)' }}
                    >
                      {preset.ratioLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr style={{ borderColor: 'var(--ui-border)' }} />

          {/* 3. Pendulum Tuning (X1, X2, Y1, Y2) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-mono-tech text-[10px] tracking-[0.15em] uppercase" style={{ color: 'var(--ui-muted)' }}>
                Pendulum Tuning
              </h2>
              <button
                type="button"
                onClick={onMirrorXY}
                title="Mirror X amplitudes & decay onto Y with quadrature phase"
                className="font-mono-tech flex cursor-pointer items-center gap-1 text-[9.5px] tracking-[0.06em] uppercase opacity-75 transition-opacity hover:opacity-100"
                style={{ color: 'var(--ui-accent)' }}
              >
                <Copy className="h-2.5 w-2.5" />
                Sym X→Y
              </button>
            </div>

            {/* X1 X2 Y1 Y2 Selector Pill */}
            <div
              className="grid grid-cols-4 gap-1 rounded-lg p-1"
              style={{ backgroundColor: 'var(--ui-pill)' }}
            >
              {PENDULUM_META.map((m) => {
                const active = m.key === activeTab;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setActiveTab(m.key)}
                    className="font-mono-tech cursor-pointer rounded-md py-1.5 text-[11px] font-medium transition-all"
                    style={{
                      backgroundColor: active ? 'var(--ui-pill-active)' : 'transparent',
                      color: active ? 'var(--ui-pill-active-text)' : 'var(--ui-text)',
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* Active Pendulum Descriptor & Musical Ratio Snap Buttons */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[9.5px]" style={{ color: 'var(--ui-muted)' }}>
                  {activeMeta?.desc}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => nudgeFreq(-0.002)}
                    title="Detune −0.002"
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors"
                    style={{ borderColor: 'var(--ui-border)' }}
                  >
                    <Minus className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeFreq(0.002)}
                    title="Detune +0.002"
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors"
                    style={{ borderColor: 'var(--ui-border)' }}
                  >
                    <Plus className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {MUSICAL_RATIOS.map((ratio) => {
                  const isNear = Math.abs(params[fKey] - ratio.value) < 0.025;
                  return (
                    <button
                      key={ratio.label}
                      type="button"
                      onClick={() => snapRatio(ratio.value)}
                      title={`Snap to ${ratio.name} (${ratio.value})`}
                      className="font-mono-tech cursor-pointer rounded border px-1.5 py-0.5 text-[9.5px] transition-all hover:opacity-100"
                      style={{
                        borderColor: isNear ? 'var(--ui-accent)' : 'var(--ui-border)',
                        color: isNear ? 'var(--ui-accent)' : 'var(--ui-muted)',
                        backgroundColor: isNear ? 'var(--ui-pill)' : 'transparent',
                      }}
                    >
                      {ratio.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3 pt-0.5">
              <SliderControl
                label="Frequency"
                valueDisplay={`${params[fKey].toFixed(3)} Hz`}
                min={PARAM_LIMITS.f.min}
                max={PARAM_LIMITS.f.max}
                step={PARAM_LIMITS.f.step}
                value={params[fKey]}
                onChange={(v) => onChangeParam(fKey, v)}
              />
              <SliderControl
                label="Phase"
                valueDisplay={`${(params[pKey] / Math.PI).toFixed(2)}π`}
                min={PARAM_LIMITS.p.min}
                max={PARAM_LIMITS.p.max}
                step={PARAM_LIMITS.p.step}
                value={params[pKey]}
                onChange={(v) => onChangeParam(pKey, v)}
              />
              <SliderControl
                label="Damping"
                valueDisplay={params[dKey].toFixed(4)}
                min={PARAM_LIMITS.d.min}
                max={PARAM_LIMITS.d.max}
                step={PARAM_LIMITS.d.step}
                value={params[dKey]}
                onChange={(v) => onChangeParam(dKey, v)}
              />
              <SliderControl
                label="Amplitude"
                valueDisplay={`${Math.round(params[aKey] * 100)}%`}
                min={PARAM_LIMITS.a.min}
                max={PARAM_LIMITS.a.max}
                step={PARAM_LIMITS.a.step}
                value={params[aKey]}
                onChange={(v) => onChangeParam(aKey, v)}
              />
            </div>
          </section>

          <hr style={{ borderColor: 'var(--ui-border)' }} />

          {/* 4. Ink & Acoustics */}
          <section className="space-y-3">
            <h2 className="font-mono-tech text-[10px] tracking-[0.15em] uppercase" style={{ color: 'var(--ui-muted)' }}>
              Ink &amp; Acoustics
            </h2>

            <SliderControl
              label="Nib Weight"
              valueDisplay={`${inkWeight.toFixed(2)}×`}
              min={0.45}
              max={2.1}
              step={0.05}
              value={inkWeight}
              onChange={onChangeInkWeight}
            />

            <div className="grid grid-cols-3 gap-1.5">
              <ToggleChip
                active={inkGradient}
                onClick={onToggleInkGradient}
                icon={<Palette className="h-3.5 w-3.5" strokeWidth={1.6} />}
                label="Gradient"
              />
              <ToggleChip
                active={showGrid}
                onClick={onToggleGrid}
                icon={<Grid className="h-3.5 w-3.5" strokeWidth={1.6} />}
                label="Grid"
              />
              <ToggleChip
                active={droneEnabled}
                onClick={onToggleDrone}
                icon={<AudioLines className="h-3.5 w-3.5" strokeWidth={1.6} />}
                label="Drone"
              />
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}

function SliderControl({ label, valueDisplay, min, max, step, value, onChange }) {
  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between">
        <label className="font-mono-tech text-[10px] tracking-[0.06em] uppercase" style={{ color: 'var(--ui-muted)' }}>
          {label}
        </label>
        <span className="font-mono-tech text-[10.5px] font-medium">
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        className="draft-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

function ToggleChip({ active, onClick, icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border py-2 transition-all"
      style={{
        backgroundColor: active ? 'var(--ui-pill)' : 'transparent',
        borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
        color: active ? 'var(--ui-accent)' : 'var(--ui-muted)',
      }}
    >
      {icon}
      <span className="font-mono-tech text-[9px] tracking-[0.06em] uppercase">
        {label}
      </span>
    </button>
  );
}
