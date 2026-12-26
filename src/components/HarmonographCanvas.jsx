import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  computeMaxTime,
  computeProjection,
  drawCurveSegmentRange,
  evaluateHarmonograph,
  paramsFromFlick,
  renderFlickPreview,
  renderMechanismOverlay,
  renderPaperBackground,
} from '../engine/harmonograph';
import { audioEngine } from '../engine/audio';

const BASE_DT = 0.004;

const HarmonographCanvas = forwardRef(function HarmonographCanvas(
  {
    params,
    theme,
    isPlaying,
    speed,
    showMechanism,
    showGrid,
    inkGradient,
    inkWeight,
    onTelemetry,
    onFlickComplete,
    onFirstInteraction,
    onComplete,
  },
  ref
) {
  const containerRef = useRef(null);
  const paperRef = useRef(null);
  const artRef = useRef(null);
  const overlayRef = useRef(null);

  // Latest props kept in refs so the 60fps loop stays completely outside React reconciliation
  const propsRef = useRef({
    params,
    theme,
    isPlaying,
    speed,
    showMechanism,
    showGrid,
    inkGradient,
    inkWeight,
    onTelemetry,
    onFlickComplete,
    onFirstInteraction,
    onComplete,
  });
  propsRef.current = {
    params,
    theme,
    isPlaying,
    speed,
    showMechanism,
    showGrid,
    inkGradient,
    inkWeight,
    onTelemetry,
    onFlickComplete,
    onFirstInteraction,
    onComplete,
  };

  // Mutable simulation state
  const simRef = useRef({
    width: 1280,
    height: 720,
    dpr: 1,
    t: 0,
    maxTime: computeMaxTime(params),
    proj: computeProjection(1280, 720, params),
    lastPoint: evaluateHarmonograph(0, params),
    lastVel: 0,
    mechOpacity: showMechanism ? 1 : 0,
    finished: false,
    dragState: null,
    previewParams: null,
    lastTelemetryAt: 0,
    paramsKey: JSON.stringify(params),
    themeId: theme.id,
    showGrid,
    inkGradient,
    inkWeight,
  });

  // Helper: configure all 3 canvases with capped HiDPI resolution
  const resizeCanvases = (preserveArt = true) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(300, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const sim = simRef.current;
    sim.width = width;
    sim.height = height;
    sim.dpr = dpr;
    sim.proj = computeProjection(width, height, propsRef.current.params);

    for (const canvas of [paperRef.current, artRef.current, overlayRef.current]) {
      if (!canvas) continue;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    drawPaper();
    if (preserveArt && sim.t > 0) {
      redrawArtUpTo(sim.t);
    } else {
      clearArt();
    }
  };

  const drawPaper = () => {
    const canvas = paperRef.current;
    if (!canvas) return;
    const sim = simRef.current;
    const { theme: th, showGrid: grid } = propsRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, sim.width, sim.height);
    renderPaperBackground(ctx, sim.width, sim.height, th, {
      showGrid: grid,
      plateRadius: sim.proj.radius,
      plateCenter: { x: sim.proj.cx, y: sim.proj.cy },
    });
  };

  const clearArt = () => {
    const canvas = artRef.current;
    if (!canvas) return;
    const sim = simRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, sim.width, sim.height);
  };

  const redrawArtUpTo = (targetT) => {
    const canvas = artRef.current;
    if (!canvas) return;
    const sim = simRef.current;
    const { params: p, theme: th, inkGradient: grad, inkWeight: iw } = propsRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, sim.width, sim.height);

    const endT = Math.min(targetT, sim.maxTime);
    if (endT <= 0) {
      sim.lastPoint = evaluateHarmonograph(0, p);
      return;
    }

    const res = drawCurveSegmentRange(ctx, p, th, sim.proj, 0, endT, BASE_DT * 1.25, sim.maxTime, {
      inkGradient: grad,
      inkWeight: iw,
      scaleFactor: 1.0,
      batchSize: 3,
    });
    sim.lastPoint = res.point;
    sim.lastVel = res.vNorm;
  };

  const emitTelemetry = (force = false) => {
    const now = performance.now();
    const sim = simRef.current;
    if (!force && now - sim.lastTelemetryAt < 95) return;
    sim.lastTelemetryAt = now;

    if (propsRef.current.onTelemetry) {
      propsRef.current.onTelemetry({
        t: sim.t,
        maxTime: sim.maxTime,
        progress: Math.min(1, sim.t / sim.maxTime),
        x: sim.lastPoint.x,
        y: sim.lastPoint.y,
        energy: sim.lastPoint.energy,
        finished: sim.finished,
      });
    }
  };

  const resetSimulation = (newParams = propsRef.current.params) => {
    const sim = simRef.current;
    sim.t = 0;
    sim.maxTime = computeMaxTime(newParams);
    sim.proj = computeProjection(sim.width, sim.height, newParams);
    sim.lastPoint = evaluateHarmonograph(0, newParams);
    sim.lastVel = 0;
    sim.finished = false;
    sim.paramsKey = JSON.stringify(newParams);
    clearArt();
    drawPaper();
    emitTelemetry(true);
  };

  const instantComplete = () => {
    const sim = simRef.current;
    const { params: p, theme: th, inkGradient: grad, inkWeight: iw } = propsRef.current;
    const ctx = artRef.current?.getContext('2d');
    if (!ctx) return;

    if (sim.t >= sim.maxTime - 0.01) {
      // Already complete: redraw fresh cleanly
      clearArt();
      sim.t = 0;
      sim.lastPoint = evaluateHarmonograph(0, p);
    }

    const res = drawCurveSegmentRange(ctx, p, th, sim.proj, sim.t, sim.maxTime, BASE_DT * 1.25, sim.maxTime, {
      inkGradient: grad,
      inkWeight: iw,
      scaleFactor: 1.0,
      batchSize: 3,
      prevPoint: sim.lastPoint,
    });
    sim.t = sim.maxTime;
    sim.lastPoint = res.point;
    sim.lastVel = 0;
    sim.finished = true;
    emitTelemetry(true);
    audioEngine.updateFrame(false, 0, sim.lastPoint.energy);
    propsRef.current.onComplete?.();
  };

  useImperativeHandle(ref, () => ({
    instantComplete,
    clearAndRestart: () => resetSimulation(propsRef.current.params),
  }));

  // Initial mount + ResizeObserver + main 60fps animation loop
  useEffect(() => {
    resizeCanvases(false);

    const observer = new ResizeObserver(() => {
      resizeCanvases(true);
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    let rafId = 0;
    const frame = () => {
      const sim = simRef.current;
      const {
        params: p,
        theme: th,
        isPlaying: playing,
        speed: spd,
        showMechanism: showMech,
      } = propsRef.current;

      // 1. Advance ink curve on Layer 1 when playing and not actively dragging
      const activelyDrawing = playing && !sim.finished && !sim.dragState;
      if (activelyDrawing) {
        const artCtx = artRef.current?.getContext('2d');
        if (artCtx) {
          // 1x = ~12 micro-steps/frame (serene drafting pace); 25x = ~240 micro-steps/frame
          const steps = Math.max(8, Math.round(spd * 9.6));
          const tEnd = Math.min(sim.t + steps * BASE_DT, sim.maxTime);
          const res = drawCurveSegmentRange(
            artCtx,
            p,
            th,
            sim.proj,
            sim.t,
            tEnd,
            BASE_DT,
            sim.maxTime,
            {
              inkGradient: propsRef.current.inkGradient,
              inkWeight: propsRef.current.inkWeight,
              scaleFactor: 1.0,
              batchSize: spd > 12 ? 2 : 1,
              prevPoint: sim.lastPoint,
            }
          );
          sim.t = res.t;
          sim.lastPoint = res.point;
          sim.lastVel = res.vNorm;

          if (sim.t >= sim.maxTime - 1e-6) {
            sim.finished = true;
            emitTelemetry(true);
            propsRef.current.onComplete?.();
          } else {
            emitTelemetry(false);
          }
        }
      }

      // 2. Smoothly fade mechanism overlay in / out
      const targetOpacity = showMech && !sim.dragState ? 1 : 0;
      sim.mechOpacity += (targetOpacity - sim.mechOpacity) * 0.14;
      if (Math.abs(targetOpacity - sim.mechOpacity) < 0.004) {
        sim.mechOpacity = targetOpacity;
      }

      // 3. Render Layer 2 (Live Brass Mechanism or Flick Drag Preview)
      const overlayCtx = overlayRef.current?.getContext('2d');
      if (overlayCtx) {
        overlayCtx.clearRect(0, 0, sim.width, sim.height);
        if (sim.dragState && sim.previewParams) {
          renderFlickPreview(overlayCtx, sim.dragState, sim.previewParams, th, sim.proj);
        } else if (sim.mechOpacity > 0.005) {
          renderMechanismOverlay(
            overlayCtx,
            sim.width,
            sim.height,
            p,
            sim.lastPoint,
            th,
            sim.proj,
            sim.mechOpacity
          );
        }
      }

      // 4. Update procedural Web Audio synth
      audioEngine.updateFrame(activelyDrawing, sim.lastVel, sim.lastPoint.energy);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // React to pendulum parameter changes -> reset and draw fresh curve
  useEffect(() => {
    const sim = simRef.current;
    const nextKey = JSON.stringify(params);
    if (nextKey !== sim.paramsKey) {
      resetSimulation(params);
      audioEngine.updateHarmonics(params);
    }
  }, [params]);

  // React to theme / ink style / grid changes -> transform live artwork cleanly without resetting progress
  useEffect(() => {
    const sim = simRef.current;
    const themeChanged = theme.id !== sim.themeId;
    const gridChanged = showGrid !== sim.showGrid;
    const inkChanged = inkGradient !== sim.inkGradient || inkWeight !== sim.inkWeight;

    if (themeChanged || gridChanged) {
      sim.themeId = theme.id;
      sim.showGrid = showGrid;
      drawPaper();
    }
    if (themeChanged || inkChanged) {
      sim.inkGradient = inkGradient;
      sim.inkWeight = inkWeight;
      redrawArtUpTo(sim.t);
    }
  }, [theme.id, showGrid, inkGradient, inkWeight]);

  // Interactive Pointer "Flick" handlers on Layer 2
  const getCanvasPoint = (e) => {
    const rect = overlayRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    propsRef.current.onFirstInteraction?.();
    const pt = getCanvasPoint(e);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const sim = simRef.current;
    sim.dragState = {
      pointerId: e.pointerId,
      startX: pt.x,
      startY: pt.y,
      currX: pt.x,
      currY: pt.y,
    };
    sim.previewParams = null;
  };

  const handlePointerMove = (e) => {
    const sim = simRef.current;
    if (!sim.dragState || sim.dragState.pointerId !== e.pointerId) return;
    const pt = getCanvasPoint(e);
    sim.dragState.currX = pt.x;
    sim.dragState.currY = pt.y;
    const dx = pt.x - sim.dragState.startX;
    const dy = pt.y - sim.dragState.startY;
    if (Math.hypot(dx, dy) >= 8) {
      sim.previewParams = paramsFromFlick(dx, dy, propsRef.current.params, sim.proj.radius);
    }
  };

  const handlePointerUp = (e) => {
    const sim = simRef.current;
    if (!sim.dragState || sim.dragState.pointerId !== e.pointerId) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    const dx = sim.dragState.currX - sim.dragState.startX;
    const dy = sim.dragState.currY - sim.dragState.startY;
    const dist = Math.hypot(dx, dy);
    const nextParams = dist >= 14 ? sim.previewParams : null;

    sim.dragState = null;
    sim.previewParams = null;

    if (nextParams) {
      const intensity = Math.min(1, dist / Math.max(120, sim.proj.radius));
      audioEngine.playFlickChime(intensity, nextParams);
      propsRef.current.onFlickComplete?.(nextParams);
    }
  };

  const handlePointerCancel = () => {
    const sim = simRef.current;
    sim.dragState = null;
    sim.previewParams = null;
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-full w-full overflow-hidden"
      style={{ backgroundColor: theme.bg }}
    >
      {/* Layer 0: Cached archival cotton paper texture & drafting compass grid */}
      <canvas ref={paperRef} className="pointer-events-none absolute inset-0" />
      {/* Layer 1: Accumulating fountain-pen ink canvas */}
      <canvas ref={artRef} className="pointer-events-none absolute inset-0" />
      {/* Layer 2: Live brass mechanical overlay & interactive flick input surface */}
      <canvas
        ref={overlayRef}
        className="absolute inset-0 cursor-crosshair touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      />
    </div>
  );
});

export default HarmonographCanvas;
