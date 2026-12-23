import { StudioConfig, Timeline, TimelineScene } from './types';

function makeNoiseBuffer(ctx: OfflineAudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let seed = (ch + 1) * 9187;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
  }
  return buffer;
}

function scheduleWhoosh(
  ctx: OfflineAudioContext,
  master: AudioNode,
  noise: AudioBuffer,
  time: number,
  duration = 0.42,
  gainPeak = 0.24,
  freqStart = 260,
  freqEnd = 2400
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.8, time);
  filter.frequency.setValueAtTime(freqStart, time);
  filter.frequency.exponentialRampToValueAtTime(freqEnd, time + duration * 0.52);
  filter.frequency.exponentialRampToValueAtTime(Math.max(180, freqStart * 0.8), time + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(gainPeak, time + duration * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(time);
  src.stop(time + duration + 0.02);
}

function scheduleBellChime(
  ctx: OfflineAudioContext,
  master: AudioNode,
  time: number,
  freq = 880,
  gainPeak = 0.14,
  duration = 1.2
) {
  const partials = [
    { mult: 1.0, amp: 1.0, decay: 1.0 },
    { mult: 2.01, amp: 0.42, decay: 0.65 },
    { mult: 2.98, amp: 0.2, decay: 0.45 },
  ];
  for (const p of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * p.mult, time);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak * p.amp, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration * p.decay);

    osc.connect(g);
    g.connect(master);
    osc.start(time);
    osc.stop(time + duration * p.decay + 0.03);
  }
}

function scheduleSubBass(
  ctx: OfflineAudioContext,
  master: AudioNode,
  time: number,
  startFreq = 110,
  endFreq = 46,
  gainPeak = 0.3,
  duration = 0.55
) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.exponentialRampToValueAtTime(endFreq, time + duration * 0.65);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(gainPeak, time + 0.016);
  g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(g);
  g.connect(master);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

function schedulePop(
  ctx: OfflineAudioContext,
  master: AudioNode,
  time: number,
  baseFreq = 480,
  gainPeak = 0.16
) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq * 1.4, time);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, time + 0.09);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(gainPeak, time + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

  osc.connect(g);
  g.connect(master);
  osc.start(time);
  osc.stop(time + 0.13);
}

function scheduleKeyTick(
  ctx: OfflineAudioContext,
  master: AudioNode,
  noise: AudioBuffer,
  time: number
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.setValueAtTime(3200, time);
  hp.Q.setValueAtTime(3.5, time);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(0.06, time + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.028);

  src.connect(hp);
  hp.connect(g);
  g.connect(master);
  src.start(time);
  src.stop(time + 0.04);
}

function scheduleWarmPad(
  ctx: OfflineAudioContext,
  master: AudioNode,
  totalDuration: number
) {
  // Subtle tanpura/pad drone ducked around -18 dBFS
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0.0001, 0);
  padGain.gain.linearRampToValueAtTime(0.085, Math.min(1.6, totalDuration * 0.12));
  padGain.gain.setValueAtTime(0.085, Math.max(0.2, totalDuration - 2.0));
  padGain.gain.linearRampToValueAtTime(0.0001, totalDuration);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(620, 0);
  lpf.Q.setValueAtTime(0.8, 0);

  // D major tanpura-inspired fifth + root + warm octave
  const freqs = [146.83, 220.0, 293.66, 369.99];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(f * (1 + (idx - 1.5) * 0.0022), 0);
    const og = ctx.createGain();
    og.gain.setValueAtTime(idx === 3 ? 0.18 : 0.34, 0);
    osc.connect(og);
    og.connect(lpf);
    osc.start(0);
    osc.stop(totalDuration);
  });

  // Gentle breathing LFO
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.22, 0);
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(190, 0);
  lfo.connect(lfoGain);
  lfoGain.connect(lpf.frequency);
  lfo.start(0);
  lfo.stop(totalDuration);

  lpf.connect(padGain);
  padGain.connect(master);
}

function scheduleSceneSfx(
  ctx: OfflineAudioContext,
  master: AudioNode,
  noise: AudioBuffer,
  scene: TimelineScene
) {
  const s = scene.start;
  const beats = scene.beats;

  switch (scene.id) {
    case 'intro': {
      scheduleSubBass(ctx, master, s + 0.02, 98, 44, 0.32, 0.7);
      scheduleBellChime(ctx, master, s + 0.12, 587.33, 0.13, 1.5);
      scheduleWhoosh(ctx, master, noise, s + Math.min(0.6, scene.duration * 0.25), 0.55, 0.2, 240, 2200);
      if (beats[2]) scheduleBellChime(ctx, master, beats[2], 880, 0.09, 1.0);
      break;
    }
    case 'floatingStyles': {
      scheduleWhoosh(ctx, master, noise, s, 0.4, 0.16, 300, 1800);
      const count = Math.min(18, Math.floor(scene.duration * 2.5));
      for (let i = 0; i < count; i++) {
        scheduleKeyTick(ctx, master, noise, s + 0.35 + i * 0.14);
      }
      beats.slice(1).forEach((b, i) => {
        schedulePop(ctx, master, b, 520 + i * 55, 0.08);
      });
      break;
    }
    case 'themeFlip': {
      beats.forEach((b, i) => {
        scheduleWhoosh(ctx, master, noise, b, 0.36, 0.23, 280, 2600);
        scheduleSubBass(ctx, master, b + 0.08, 120, 52, 0.18, 0.3);
        const notes = [587.33, 659.25, 739.99, 880, 1046.5];
        scheduleBellChime(ctx, master, b + 0.12, notes[i % notes.length], 0.11, 0.85);
      });
      break;
    }
    case 'conveyorTrack': {
      scheduleWhoosh(ctx, master, noise, s, 0.45, 0.15, 220, 1200);
      // 3 scanner arch chimes
      [0.24, 0.46, 0.68].forEach((frac, i) => {
        const t = s + scene.duration * frac;
        scheduleBellChime(ctx, master, t, 659.25 * Math.pow(1.122, i * 2), 0.13, 0.75);
        schedulePop(ctx, master, t, 640 + i * 110, 0.11);
      });
      scheduleSubBass(ctx, master, s + scene.duration * 0.84, 110, 48, 0.24, 0.45);
      break;
    }
    case 'venueMap': {
      scheduleWhoosh(ctx, master, noise, s, 0.48, 0.18, 250, 1600);
      schedulePop(ctx, master, s + scene.duration * 0.22, 440, 0.12);
      scheduleBellChime(ctx, master, s + scene.duration * 0.56, 783.99, 0.13, 1.1);
      schedulePop(ctx, master, s + scene.duration * 0.72, 620, 0.11);
      break;
    }
    case 'envelopeUnbox': {
      // Wax seal pop + silk flap unfold + shimmer
      scheduleSubBass(ctx, master, s + 0.05, 92, 45, 0.24, 0.45);
      schedulePop(ctx, master, s + scene.duration * 0.16, 390, 0.2);
      scheduleWhoosh(ctx, master, noise, s + scene.duration * 0.28, 0.5, 0.22, 320, 2800);
      scheduleBellChime(ctx, master, s + scene.duration * 0.42, 739.99, 0.14, 1.35);
      scheduleBellChime(ctx, master, s + scene.duration * 0.52, 1108.73, 0.11, 1.25);
      beats.slice(3).forEach((b, i) => {
        schedulePop(ctx, master, b, 520 + i * 70, 0.08);
      });
      break;
    }
    case 'bentoGrid': {
      beats.forEach((b, i) => {
        schedulePop(ctx, master, b, 460 + i * 65, 0.15);
        if (i % 2 === 0) {
          scheduleBellChime(ctx, master, b + 0.02, 880 + (i % 3) * 140, 0.055, 0.42);
        }
      });
      break;
    }
    case 'outro': {
      scheduleSubBass(ctx, master, s + 0.02, 110, 46, 0.3, 0.85);
      // Warm major chord chime (D4 - F#4 - A4 - D5)
      scheduleBellChime(ctx, master, s + 0.08, 293.66, 0.12, 2.2);
      scheduleBellChime(ctx, master, s + 0.18, 369.99, 0.1, 2.1);
      scheduleBellChime(ctx, master, s + 0.28, 440.0, 0.1, 2.1);
      scheduleBellChime(ctx, master, s + 0.38, 587.33, 0.12, 2.4);
      scheduleWhoosh(ctx, master, noise, s + scene.duration * 0.55, 0.38, 0.12, 600, 3400);
      break;
    }
  }
}

export async function renderSoundtrack(
  timeline: Timeline,
  config: StudioConfig
): Promise<AudioBuffer> {
  const sampleRate = 48_000;
  const duration = Math.max(1, timeline.totalDuration);
  const frameCount = Math.ceil(duration * sampleRate);
  const ctx = new OfflineAudioContext(2, frameCount, sampleRate);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.88, 0);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, 0);
  compressor.knee.setValueAtTime(10, 0);
  compressor.ratio.setValueAtTime(4, 0);
  compressor.attack.setValueAtTime(0.005, 0);
  compressor.release.setValueAtTime(0.14, 0);

  master.connect(compressor);
  compressor.connect(ctx.destination);

  const noise = makeNoiseBuffer(ctx, 1.0);

  if (config.audioMode === 'sfx_pad') {
    scheduleWarmPad(ctx, master, duration);
  }

  for (const scene of timeline.scenes) {
    scheduleSceneSfx(ctx, master, noise, scene);
  }

  const buffer = await ctx.startRendering();

  // Normalize / soft-limit peak to -1.5 dBFS (~0.841)
  const targetPeak = Math.pow(10, -1.5 / 20);
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
  }
  if (peak > 0.001) {
    const scale = Math.min(1.8, targetPeak / peak);
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.max(-targetPeak, Math.min(targetPeak, data[i] * scale));
      }
    }
  }

  return buffer;
}
