import {
  Compass,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

export default function PlaybackBar({
  isPlaying,
  onTogglePlay,
  speed,
  onChangeSpeed,
  onInstantComplete,
  onClear,
  showMechanism,
  onToggleMechanism,
  soundEnabled,
  onToggleSound,
  progress,
  finished,
}) {
  return (
    <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-20 flex justify-center px-3 sm:bottom-5">
      <div className="pointer-events-auto archival-panel relative flex items-center gap-1.5 overflow-hidden rounded-full px-2 py-1.5 sm:gap-2 sm:px-3">
        {/* Ultra-fine top decay progress line */}
        <div
          className="pointer-events-none absolute top-0 left-0 h-[1.5px] transition-all duration-150"
          style={{
            width: `${Math.round(progress * 100)}%`,
            backgroundColor: 'var(--ui-accent)',
            opacity: progress > 0.01 ? 0.85 : 0,
          }}
        />

        {/* Play / Pause (Space) */}
        <button
          type="button"
          onClick={onTogglePlay}
          title={finished ? 'Replay (Space)' : isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          aria-label={finished ? 'Replay' : isPlaying ? 'Pause' : 'Play'}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
          style={{
            backgroundColor: 'var(--ui-pill-active)',
            color: 'var(--ui-pill-active-text)',
          }}
        >
          {isPlaying && !finished ? (
            <Pause className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={2} />
          )}
        </button>

        {/* Speed Control (1x to 25x) */}
        <div className="flex items-center gap-2 px-1.5 sm:px-2">
          <span
            className="font-mono-tech hidden text-[9.5px] tracking-[0.1em] uppercase sm:inline"
            style={{ color: 'var(--ui-muted)' }}
          >
            Speed
          </span>
          <input
            type="range"
            className="draft-slider !w-[68px] sm:!w-[88px]"
            min={1}
            max={25}
            step={1}
            value={speed}
            onChange={(e) => onChangeSpeed(parseInt(e.target.value, 10))}
            aria-label="Draw Speed"
          />
          <span className="font-mono-tech w-[26px] text-right text-[10.5px] font-medium">
            {speed}x
          </span>
        </div>

        <span className="h-4 w-px" style={{ backgroundColor: 'var(--ui-border)' }} />

        {/* Instant Complete (F) */}
        <BarIconButton
          onClick={onInstantComplete}
          title="Instant Complete (F)"
          ariaLabel="Instant Complete"
          icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />}
        />

        {/* Clear / Restart (C) */}
        <BarIconButton
          onClick={onClear}
          title="Clear & Restart (C)"
          ariaLabel="Clear and Restart"
          icon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.7} />}
        />

        <span className="h-4 w-px" style={{ backgroundColor: 'var(--ui-border)' }} />

        {/* Toggle Mechanical Overlay (M) */}
        <BarIconButton
          onClick={onToggleMechanism}
          active={showMechanism}
          title="Toggle Mechanism Overlay (M)"
          ariaLabel="Toggle Mechanism Overlay"
          icon={<Compass className="h-3.5 w-3.5" strokeWidth={1.7} />}
        />

        {/* Toggle Sound (A) */}
        <BarIconButton
          onClick={onToggleSound}
          active={soundEnabled}
          title="Toggle Fountain-Pen Audio (A)"
          ariaLabel="Toggle Sound"
          icon={
            soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.7} />
            ) : (
              <VolumeX className="h-3.5 w-3.5" strokeWidth={1.7} />
            )
          }
        />
      </div>
    </div>
  );
}

function BarIconButton({ onClick, active, title, ariaLabel, icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all hover:opacity-100 active:scale-95"
      style={{
        borderColor: active ? 'var(--ui-accent)' : 'transparent',
        backgroundColor: active ? 'var(--ui-pill)' : 'transparent',
        color: active ? 'var(--ui-accent)' : 'var(--ui-text)',
      }}
    >
      {icon}
    </button>
  );
}
