/**
 * Procedural Web Audio synthesizer for the Harmonograph.
 * Zero external audio files:
 *  1. Filtered pink-noise "fountain pen on cotton paper" friction sound
 *     responsive to real-time pen velocity.
 *  2. Subtle harmonic sine-wave chord drone tuned to the active frequency ratio.
 */
class HarmonographAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseSource = null;
    this.noiseFilter = null;
    this.noiseGain = null;
    this.droneGain = null;
    this.droneOscs = [];
    this.droneFilter = null;
    this.enabled = false;
    this.droneEnabled = false;
    this.initialized = false;
  }

  _createPinkNoiseBuffer(ctx) {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Paul Kellet's refined pink-noise filter
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.095;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  _init() {
    if (this.initialized) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // --- Layer 1: Fountain-pen friction pink noise ---
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this._createPinkNoiseBuffer(ctx);
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1800;
    noiseFilter.Q.value = 2.0;

    // Gentle high-shelf softener so it sounds warm like cotton rag paper
    const paperWarmth = ctx.createBiquadFilter();
    paperWarmth.type = 'lowpass';
    paperWarmth.frequency.value = 4600;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.0001;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(paperWarmth);
    paperWarmth.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    // --- Layer 2: Faint harmonic sine drone ---
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 920;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.0001;

    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);

    const droneOscs = [];
    const basePans = [-0.4, 0.4, -0.25, 0.25];
    for (let i = 0; i < 4; i++) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 110 * (i + 1);

      const oscGain = ctx.createGain();
      oscGain.gain.value = i < 2 ? 0.22 : 0.14;

      if (ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = basePans[i];
        osc.connect(oscGain);
        oscGain.connect(panner);
        panner.connect(droneFilter);
      } else {
        osc.connect(oscGain);
        oscGain.connect(droneFilter);
      }
      osc.start();
      droneOscs.push({ osc, oscGain });
    }

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.noiseSource = noiseSource;
    this.noiseFilter = noiseFilter;
    this.noiseGain = noiseGain;
    this.droneFilter = droneFilter;
    this.droneGain = droneGain;
    this.droneOscs = droneOscs;
    this.initialized = true;
    return true;
  }

  _normalizeFreqToRange(ratio, baseHz = 130.81) {
    let hz = baseHz * Math.max(0.25, ratio);
    while (hz < 110) hz *= 2;
    while (hz > 440) hz /= 2;
    return hz;
  }

  setEnabled(enabled, params) {
    this.enabled = enabled;
    if (enabled) {
      if (!this._init()) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.85, now, 0.08);
      if (params) this.updateHarmonics(params);
    } else if (this.initialized) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
  }

  setDroneEnabled(droneEnabled, params) {
    this.droneEnabled = droneEnabled;
    if (this.initialized && params) {
      this.updateHarmonics(params);
    }
  }

  updateHarmonics(params) {
    if (!this.initialized || !params) return;
    const now = this.ctx.currentTime;
    const freqs = [params.f1, params.f2, params.f3, params.f4];
    const amps = [params.a1, params.a2, params.a3, params.a4];
    const baseHz = 130.81; // C3 warm drafting-room drone root

    for (let i = 0; i < 4; i++) {
      const targetHz = this._normalizeFreqToRange(freqs[i], baseHz);
      this.droneOscs[i].osc.frequency.setTargetAtTime(targetHz, now, 0.14);
      this.droneOscs[i].oscGain.gain.setTargetAtTime(0.06 + amps[i] * 0.16, now, 0.14);
    }
  }

  /**
   * Called each frame by the animation loop with normalized pen speed and decay energy.
   */
  updateFrame(isDrawing, normVelocity, energy) {
    if (!this.initialized || !this.enabled || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    if (!isDrawing) {
      this.noiseGain.gain.setTargetAtTime(0.0001, now, 0.06);
      this.droneGain.gain.setTargetAtTime(this.droneEnabled ? 0.015 * energy : 0.0001, now, 0.25);
      return;
    }

    const v = Math.min(2.0, Math.max(0, normVelocity));
    // Slow turns whisper deeply (~950Hz); rapid arcs sing softly (~3600Hz)
    const targetFreq = 950 + v * 1450;
    const targetNoiseGain = (0.012 + v * 0.048) * (0.28 + 0.72 * energy);

    this.noiseFilter.frequency.setTargetAtTime(targetFreq, now, 0.045);
    this.noiseGain.gain.setTargetAtTime(targetNoiseGain, now, 0.045);

    const targetDrone = this.droneEnabled ? 0.078 * (0.15 + 0.85 * energy) : 0.0001;
    this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.18);
    this.droneFilter.frequency.setTargetAtTime(520 + energy * 480, now, 0.18);
  }

  /**
   * Subtle tactile harmonic pluck when flicking the pendulum.
   */
  playFlickChime(intensity = 0.6, params) {
    if (!this.enabled) return;
    if (!this._init()) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const root = params ? this._normalizeFreqToRange(params.f1, 164.81) : 220;
    osc.frequency.setValueAtTime(root, now);
    osc.frequency.exponentialRampToValueAtTime(root * 1.008, now + 0.35);

    const peak = Math.min(0.11, 0.03 + intensity * 0.07);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.initialized = false;
    }
  }
}

export const audioEngine = new HarmonographAudio();
