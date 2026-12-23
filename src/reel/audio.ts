import { StudioConfig, Timeline, TimelineScene } from './types';

function makePinkishNoiseBuffer(ctx: OfflineAudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let seed = (ch + 1) * 18433;
    // Paul Kellet pink-noise approximation for silky warm air instead of harsh white hiss
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 4294967296) * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }
  return buffer;
}

function scheduleSilkWhoosh(
  ctx: OfflineAudioContext,
  master: AudioNode,
  noise: AudioBuffer,
  time: number,
  duration = 0.56,
  gainPeak = 0.22,
  panStart = -0.45,
  panEnd = 0.45
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.15, time);
  filter.frequency.setValueAtTime(190, time);
  filter.frequency.exponentialRampToValueAtTime(1150, time + duration * 0.48);
  filter.frequency.exponentialRampToValueAtTime(220, time + duration);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(2200, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(gainPeak, time + duration * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(panStart, time);
  panner.pan.linearRampToValueAtTime(panEnd, time + duration);

  src.connect(filter);
  filter.connect(lpf);
  lpf.connect(gain);
  gain.connect(panner);
  panner.connect(master);
  src.start(time);
  src.stop(time + duration + 0.04);

  // Subtle low-end velvet swell beneath transition cut
  const swell = ctx.createOscillator();
  swell.type = 'sine';
  swell.frequency.setValueAtTime(92, time);
  swell.frequency.exponentialRampToValueAtTime(52, time + duration * 0.85);
  const sg = ctx.createGain();
  sg.gain.setValueAtTime(0.0001, time);
  sg.gain.linearRampToValueAtTime(gainPeak * 0.58, time + duration * 0.35);
  sg.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  swell.connect(sg);
  sg.connect(master);
  swell.start(time);
  swell.stop(time + duration + 0.04);
}

function scheduleFeltBell(
  ctx: OfflineAudioContext,
  master: AudioNode,
  time: number,
  freq = 587.33,
  gainPeak = 0.13,
  duration = 1.45,
  pan = 0
) {
  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(pan, time);
  panner.connect(master);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(Math.min(2800, freq * 3.8), time);
  lpf.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 1.4), time + duration * 0.7);
  lpf.connect(panner);

  // Warm layered felt-bell partials (soft fundamental + subtle 2nd & 3rd harmonics)
  const partials = [
    { mult: 1.0, amp: 1.0, decay: 1.0 },
    { mult: 2.0, amp: 0.28, decay: 0.62 },
    { mult: 3.01, amp: 0.1, decay: 0.42 },
  ];
  for (const p of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * p.mult, time);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak * p.amp, time + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration * p.decay);

    osc.connect(g);
    g.connect(lpf);
    osc.start(time);
    osc.stop(time + duration * p.decay + 0.05);
  }
}

function scheduleTactileTick(
  ctx: OfflineAudioContext,
  master: AudioNode,
  noise: AudioBuffer,
  time: number,
  centerFreq = 860,
  gainPeak = 0.11,
  pan = 0
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(centerFreq, time);
  bp.Q.setValueAtTime(2.6, time);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(gainPeak, time + 0.0025);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.016); // ultra-short 16ms warm click

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(pan, time);

  src.connect(bp);
  bp.connect(g);
  g.connect(panner);
  panner.connect(master);
  src.start(time);
  src.stop(time + 0.024);
}

function scheduleEvolvingChordPad(
  ctx: OfflineAudioContext,
  master: AudioNode,
  totalDuration: number
) {
  // Slowly evolving warm cinema progression: Dmaj9 -> Bm7 -> Gmaj7 -> Aadd9
  const chords = [
    [146.83, 185.0, 220.0, 277.18, 329.63], // Dmaj9
    [123.47, 185.0, 220.0, 293.66],         // Bm7
    [196.0, 246.94, 293.66, 369.99],        // Gmaj7
    [110.0, 164.81, 220.0, 246.94, 277.18], // Aadd9
  ];
  const segmentSec = 11.0;

  const padBus = ctx.createGain();
  padBus.gain.setValueAtTime(0.0001, 0);
  padBus.gain.linearRampToValueAtTime(0.11, Math.min(2.2, totalDuration * 0.14));
  padBus.gain.setValueAtTime(0.11, Math.max(0.4, totalDuration - 2.4));
  padBus.gain.linearRampToValueAtTime(0.0001, totalDuration);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(430, 0);
  lpf.Q.setValueAtTime(0.75, 0);

  // Subtle slow breathing cutoff motion around ~450Hz
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.11, 0);
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(95, 0);
  lfo.connect(lfoGain);
  lfoGain.connect(lpf.frequency);
  lfo.start(0);
  lfo.stop(totalDuration);

  let cursor = 0;
  let chordIdx = 0;
  while (cursor < totalDuration) {
    const segStart = Math.max(0, cursor - (chordIdx > 0 ? 1.8 : 0));
    const segEnd = Math.min(totalDuration, cursor + segmentSec + 1.8);
    const notes = chords[chordIdx % chords.length];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq, segStart);
      osc.detune.setValueAtTime((i - 2) * 3.5, segStart);

      const g = ctx.createGain();
      const peak = i === 0 ? 0.22 : 0.14;
      g.gain.setValueAtTime(0.0001, segStart);
      g.gain.linearRampToValueAtTime(peak, segStart + Math.min(2.2, (segEnd - segStart) * 0.35));
      g.gain.setValueAtTime(peak, Math.max(segStart + 0.1, segEnd - 2.2));
      g.gain.linearRampToValueAtTime(0.0001, segEnd);

      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime((i / Math.max(1, notes.length - 1) - 0.5) * 0.55, segStart);

      osc.connect(g);
      g.connect(panner);
      panner.connect(lpf);
      osc.start(segStart);
      osc.stop(segEnd + 0.05);
    });

    cursor += segmentSec;
    chordIdx++;
  }

  lpf.connect(padBus);
  padBus.connect(master);
}

function scheduleSceneAudio(
  ctx: OfflineAudioContext,
  master: AudioNode,
  noise: AudioBuffer,
  scene: TimelineScene
) {
  const s = scene.start;
  const d = scene.duration;
  const beats = scene.beats;

  switch (scene.id) {
    case 'intro': {
      scheduleSilkWhoosh(ctx, master, noise, s + 0.04, 0.72, 0.2, -0.35, 0.35);
      scheduleFeltBell(ctx, master, s + 0.14, 293.66, 0.14, 1.85, -0.1);
      scheduleFeltBell(ctx, master, s + 0.36, 440.0, 0.11, 1.65, 0.15);
      if (beats[2]) {
        scheduleSilkWhoosh(ctx, master, noise, beats[2] - 0.15, 0.45, 0.14, 0.3, -0.2);
      }
      break;
    }

    case 'floatingStyles': {
      scheduleSilkWhoosh(ctx, master, noise, s, 0.5, 0.16, -0.4, 0.4);
      // Warm tactile keyboard clicks
      const clickCount = Math.min(18, Math.floor(d * 2.4));
      for (let i = 0; i < clickCount; i++) {
        scheduleTactileTick(
          ctx,
          master,
          noise,
          s + 0.4 + i * 0.16,
          740 + (i % 4) * 85,
          0.09,
          (i % 2 === 0 ? -0.18 : 0.18)
        );
      }
      beats.slice(1).forEach((b, i) => {
        scheduleFeltBell(ctx, master, b, [587.33, 659.25, 739.99][i % 3], 0.065, 0.9, i % 2 === 0 ? -0.25 : 0.25);
      });
      break;
    }

    case 'themeFlip': {
      const notes = [440, 493.88, 554.37, 587.33, 659.25];
      beats.forEach((b, i) => {
        const dir = i % 2 === 0 ? -0.55 : 0.55;
        scheduleSilkWhoosh(ctx, master, noise, b, 0.46, 0.22, dir, -dir);
        scheduleFeltBell(ctx, master, b + 0.1, notes[i % notes.length], 0.12, 1.15, -dir * 0.35);
      });
      break;
    }

    case 'conveyorTrack': {
      scheduleSilkWhoosh(ctx, master, noise, s, 0.5, 0.15, -0.5, 0.5);
      // 3 crisp glass check pill chimes as cards pass the center gold light beam
      [0.24, 0.48, 0.72].forEach((frac, i) => {
        const t = s + d * frac;
        scheduleTactileTick(ctx, master, noise, t, 960, 0.14, 0);
        scheduleFeltBell(ctx, master, t + 0.02, [587.33, 659.25, 739.99][i], 0.12, 1.05, (i - 1) * 0.25);
      });
      break;
    }

    case 'venueMap': {
      scheduleSilkWhoosh(ctx, master, noise, s, 0.52, 0.17, 0.4, -0.4);
      scheduleTactileTick(ctx, master, noise, s + d * 0.22, 820, 0.12, -0.15);
      scheduleFeltBell(ctx, master, s + d * 0.58, 587.33, 0.12, 1.35, 0.2);
      scheduleFeltBell(ctx, master, s + d * 0.72, 880.0, 0.08, 1.1, 0.15);
      break;
    }

    case 'envelopeUnbox': {
      // Soft wax-seal lift + silk flap unfold + warm major chord shimmer
      scheduleSilkWhoosh(ctx, master, noise, s, 0.48, 0.16, -0.3, 0.3);
      scheduleTactileTick(ctx, master, noise, s + d * 0.16, 760, 0.16, 0);
      scheduleSilkWhoosh(ctx, master, noise, s + d * 0.28, 0.58, 0.2, 0.35, -0.35);
      scheduleFeltBell(ctx, master, s + d * 0.42, 587.33, 0.13, 1.65, -0.18);
      scheduleFeltBell(ctx, master, s + d * 0.54, 739.99, 0.11, 1.55, 0.18);
      beats.slice(3).forEach((b, i) => {
        scheduleTactileTick(ctx, master, noise, b, 880 + i * 75, 0.1, 0);
      });
      break;
    }

    case 'bentoGrid': {
      beats.forEach((b, i) => {
        const pan = (i % 2 === 0 ? -0.28 : 0.28);
        scheduleTactileTick(ctx, master, noise, b, 780 + (i % 4) * 90, 0.13, pan);
        if (i < 4) {
          scheduleFeltBell(ctx, master, b + 0.02, [440, 493.88, 587.33, 659.25][i], 0.068, 0.85, pan);
        }
      });
      break;
    }

    case 'outro': {
      scheduleSilkWhoosh(ctx, master, noise, s, 0.65, 0.2, -0.4, 0.4);
      // Warm resolving Dmaj9 felt-bell arpeggio
      const arp = [293.66, 369.99, 440.0, 554.37, 659.25];
      arp.forEach((freq, i) => {
        scheduleFeltBell(ctx, master, s + 0.1 + i * 0.12, freq, 0.1, 2.35, (i - 2) * 0.18);
      });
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
  master.gain.setValueAtTime(0.9, 0);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, 0);
  compressor.knee.setValueAtTime(12, 0);
  compressor.ratio.setValueAtTime(3.2, 0);
  compressor.attack.setValueAtTime(0.008, 0);
  compressor.release.setValueAtTime(0.18, 0);

  master.connect(compressor);
  compressor.connect(ctx.destination);

  const noise = makePinkishNoiseBuffer(ctx, 1.2);

  if (config.audioMode === 'sfx_pad') {
    scheduleEvolvingChordPad(ctx, master, duration);
  }

  for (const scene of timeline.scenes) {
    scheduleSceneAudio(ctx, master, noise, scene);
  }

  const buffer = await ctx.startRendering();

  // Normalize peak cleanly to -1.5 dBFS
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
    const scale = Math.min(1.6, targetPeak / peak);
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.max(-targetPeak, Math.min(targetPeak, data[i] * scale));
      }
    }
  }

  return buffer;
}
