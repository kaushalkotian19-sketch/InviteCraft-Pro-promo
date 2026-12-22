/**
 * Gentle synthesized Web Audio API Hindu wedding tanpura & temple bell fallback.
 * Used ONLY when an /music/track-*.mp3 file fails to load over the network,
 * ensuring live previews and the My Invite <canvas> video renderer never stall or export silent.
 */

export interface FallbackAudioHandle {
  stop: () => void;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

/**
 * Schedules a single soft brass temple bell / ghanta shimmer into the given destination.
 */
function scheduleTempleBellNote(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  baseFreq: number,
  peakGain = 0.08
): void {
  const harmonics = [
    { ratio: 1, weight: 1, decay: 2.8 },
    { ratio: 2.01, weight: 0.42, decay: 1.9 },
    { ratio: 3.03, weight: 0.18, decay: 1.2 },
  ];

  for (const h of harmonics) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * h.ratio, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain * h.weight, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + h.decay);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + h.decay + 0.08);
  }
}

/**
 * Starts a continuous soft tanpura drone (Sa–Pa–Sa) with periodic auspicious temple bell chimes
 * for live preview fallback when an MP3 fails to load over the network.
 */
export function startWeddingTanpuraFallback(trackIndex = 0): FallbackAudioHandle | null {
  const AudioCtxCtor = getAudioContextConstructor();
  if (!AudioCtxCtor) return null;

  try {
    const ctx = new AudioCtxCtor();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const master = ctx.createGain();
    const now = ctx.currentTime;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.18, now + 0.8);
    master.connect(ctx.destination);

    // Subtle per-track pitch roots (C#3..G3) for musical variety across tracks
    const roots = [138.59, 146.83, 155.56, 164.81, 174.61, 185.0, 196.0];
    const sa = roots[Math.abs(trackIndex) % roots.length];
    const pa = sa * 1.498;
    const upperSa = sa * 2;
    const ga = sa * 2.5;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, now);
    filter.Q.setValueAtTime(1.2, now);
    filter.connect(master);

    const droneConfigs = [
      { freq: sa, type: 'triangle' as OscillatorType, gain: 0.24 },
      { freq: pa, type: 'sine' as OscillatorType, gain: 0.16 },
      { freq: upperSa, type: 'triangle' as OscillatorType, gain: 0.12 },
      { freq: upperSa * 1.0025, type: 'sine' as OscillatorType, gain: 0.09 },
    ];

    const oscillators: OscillatorNode[] = [];
    for (const cfg of droneConfigs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = cfg.type;
      osc.frequency.setValueAtTime(cfg.freq, now);
      g.gain.setValueAtTime(cfg.gain, now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      oscillators.push(osc);
    }

    // Gentle melodic temple bell motif every 3.6 seconds
    const melodyNotes = [upperSa * 2, ga * 2, pa * 2, upperSa * 2, ga * 2, upperSa * 3];
    let step = 0;

    scheduleTempleBellNote(ctx, master, now + 0.15, melodyNotes[0], 0.09);
    step = 1;

    const intervalId = window.setInterval(() => {
      if (ctx.state === 'closed') return;
      const noteFreq = melodyNotes[step % melodyNotes.length];
      scheduleTempleBellNote(ctx, master, ctx.currentTime + 0.04, noteFreq, 0.085);
      step += 1;
    }, 3600);

    let stopped = false;
    return {
      stop: () => {
        if (stopped) return;
        stopped = true;
        window.clearInterval(intervalId);
        try {
          const t = ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
          master.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
          window.setTimeout(() => {
            oscillators.forEach((o) => {
              try {
                o.stop();
              } catch {
                // Ignore
              }
            });
            void ctx.close().catch(() => {});
          }, 240);
        } catch {
          void ctx.close().catch(() => {});
        }
      },
    };
  } catch {
    return null;
  }
}

/**
 * Generates a soft synthesized tanpura drone + auspicious temple bell melody
 * routed into a MediaStreamDestination for the offscreen <canvas> video renderer
 * if the customer's chosen MP3 track cannot be fetched or decoded over the network.
 */
export function buildSynthesizedWeddingAudioStream(
  audioCtx: AudioContext,
  durationSec: number,
  trackIndex = 0
): {
  stream: MediaStream;
  start: () => void;
  stop: () => void;
} {
  const dest = audioCtx.createMediaStreamDestination();
  const master = audioCtx.createGain();
  master.connect(dest);

  const roots = [138.59, 146.83, 155.56, 164.81, 174.61, 185.0, 196.0];
  const sa = roots[Math.abs(trackIndex) % roots.length];
  const pa = sa * 1.498;
  const upperSa = sa * 2;
  const ga = sa * 2.5;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 780;
  filter.connect(master);

  const oscillators: OscillatorNode[] = [];
  let started = false;

  const start = () => {
    if (started) return;
    started = true;
    const now = audioCtx.currentTime;

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 1.2);
    master.gain.setValueAtTime(0.24, Math.max(now + 1.5, now + durationSec - 2.0));
    master.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    const droneDefs = [
      { freq: sa, type: 'triangle' as OscillatorType, gain: 0.25 },
      { freq: pa, type: 'sine' as OscillatorType, gain: 0.16 },
      { freq: upperSa, type: 'triangle' as OscillatorType, gain: 0.12 },
      { freq: upperSa * 1.003, type: 'sine' as OscillatorType, gain: 0.08 },
    ];

    for (const d of droneDefs) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = d.type;
      osc.frequency.setValueAtTime(d.freq, now);
      g.gain.setValueAtTime(d.gain, now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + durationSec + 0.15);
      oscillators.push(osc);
    }

    // Schedule auspicious temple bell phrases across the 30-second video
    const melody = [upperSa * 2, ga * 2, pa * 2, upperSa * 2, ga * 2, upperSa * 3];
    for (let tSec = 0.5, i = 0; tSec < durationSec - 1.5; tSec += 3.4, i += 1) {
      scheduleTempleBellNote(audioCtx, master, now + tSec, melody[i % melody.length], 0.1);
    }
  };

  const stop = () => {
    oscillators.forEach((o) => {
      try {
        o.stop();
      } catch {
        // Ignore already stopped oscillators
      }
    });
  };

  return {
    stream: dest.stream,
    start,
    stop,
  };
}

/**
 * Renders the synthesized wedding tanpura drone + temple bell motif offline into a stereo AudioBuffer
 * so WebCodecs AudioEncoder can encode AAC audio faster than real-time if an MP3 track is unavailable.
 */
export async function renderSynthesizedWeddingAudioBuffer(
  sampleRate: number,
  durationSec: number,
  trackIndex = 0
): Promise<AudioBuffer | null> {
  if (typeof OfflineAudioContext === 'undefined') return null;

  try {
    const totalSamples = Math.max(1, Math.round(sampleRate * durationSec));
    const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
    const master = offline.createGain();
    master.connect(offline.destination);

    master.gain.setValueAtTime(0.0001, 0);
    master.gain.linearRampToValueAtTime(0.24, 1.2);
    master.gain.setValueAtTime(0.24, Math.max(1.5, durationSec - 2.0));
    master.gain.linearRampToValueAtTime(0.0001, durationSec);

    const roots = [138.59, 146.83, 155.56, 164.81, 174.61, 185.0, 196.0];
    const sa = roots[Math.abs(trackIndex) % roots.length];
    const pa = sa * 1.498;
    const upperSa = sa * 2;
    const ga = sa * 2.5;

    const filter = offline.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 780;
    filter.connect(master);

    const droneDefs = [
      { freq: sa, type: 'triangle' as OscillatorType, gain: 0.25 },
      { freq: pa, type: 'sine' as OscillatorType, gain: 0.16 },
      { freq: upperSa, type: 'triangle' as OscillatorType, gain: 0.12 },
      { freq: upperSa * 1.003, type: 'sine' as OscillatorType, gain: 0.08 },
    ];

    for (const d of droneDefs) {
      const osc = offline.createOscillator();
      const g = offline.createGain();
      osc.type = d.type;
      osc.frequency.setValueAtTime(d.freq, 0);
      g.gain.setValueAtTime(d.gain, 0);
      osc.connect(g);
      g.connect(filter);
      osc.start(0);
      osc.stop(durationSec + 0.05);
    }

    const melody = [upperSa * 2, ga * 2, pa * 2, upperSa * 2, ga * 2, upperSa * 3];
    for (let tSec = 0.5, i = 0; tSec < durationSec - 1.5; tSec += 3.4, i += 1) {
      scheduleTempleBellNote(offline, master, tSec, melody[i % melody.length], 0.1);
    }

    return await offline.startRendering();
  } catch {
    return null;
  }
}
