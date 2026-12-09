import { play, type SoundName, type ThemeName } from 'cuelume';
import { THEMES } from 'cuelume/themes';

/** The fields of a Cuelume layer that playback reads (SoundLayer in its sounds/layers.ts, which the package keeps internal). */
export type Layer = {
  offset?: number;
  attack: number;
  decay: number;
  peak: number;
  glideTo?: number;
  glideTime?: number;
  from?: 'normal' | 'strong';
} & (
  | { kind: 'tone'; waveform: OscillatorType; frequency: number }
  | {
      kind: 'noise';
      filterType: BiquadFilterType;
      filterFrequency: number;
      filterQ?: number;
    }
);

export const RECIPES = THEMES.default;

/** A cue's layers struck at `force`, as Cuelume strikes a cue with `vary`: louder, and a noise layer brighter with it. */
export function struck(layers: readonly Layer[], force: number): Layer[] {
  return layers.map((layer) =>
    layer.kind === 'tone'
      ? { ...layer, peak: layer.peak * force }
      : {
          ...layer,
          peak: layer.peak * force,
          filterFrequency: layer.filterFrequency * force,
          glideTo:
            layer.glideTo === undefined ? undefined : layer.glideTo * force,
        }
  );
}

/** Plays a whole cue through Cuelume itself, with its room, strike and walk. */
export function playCue(cue: SoundName, theme?: ThemeName) {
  wake();
  play(cue, theme ? { theme } : undefined);
}

// Cuelume's output gain and its 60 dB ring (audio/output.ts and audio/render.ts), which the package keeps internal.
const OUTPUT_GAIN = 5.8;
const fallTime = (decay: number) => decay / (3 * Math.LN10);
const STOP_PADDING = 0.05;

let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function noiseFor(context: AudioContext) {
  if (noise) return noise;
  noise = context.createBuffer(1, 2 * context.sampleRate, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
  return noise;
}

/** A context made outside a gesture can start suspended (Safari does), so the next gesture resumes it. */
const GESTURES = ['pointerdown', 'keydown', 'touchend'] as const;
let armed = false;
function arm(context: AudioContext) {
  if (armed) return;
  armed = true;
  const resume = () => {
    void context.resume().then(() => {
      if (context.state !== 'running') return;
      for (const type of GESTURES)
        window.removeEventListener(type, resume, true);
      armed = false;
    });
  };
  for (const type of GESTURES)
    window.addEventListener(type, resume, { capture: true, passive: true });
}

/** A play still waiting on the context after this long belongs to an earlier moment, so it is dropped (as Cuelume does). */
const STALE_MS = 300;

/** The figures' context, resumed now: called from a click, tap or key handler, this is the gesture that lets Safari start it. */
function wake(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (navigator.userActivation?.hasBeenActive === false) return null;
  audio ??= new AudioContext();
  if (audio.state !== 'running') {
    arm(audio);
    void audio.resume();
  }
  return audio;
}

/** Whether a play now is heard, so a click after a silent hover still plays. */
export const audioRunning = () => audio?.state === 'running';

/** Plays some of a cue's layers on their own, `delay` seconds from now, with Cuelume's envelopes at normal emphasis and no room, for figures that take a cue apart. */
export function playLayers(
  layers: readonly Layer[],
  masterGain: number,
  delay = 0
): () => void {
  const context = wake();
  if (!context) return () => {};
  let master: GainNode | null = null;
  let cancelled = false;
  if (context.state === 'running')
    master = schedule(context, layers, masterGain, delay);
  else {
    const asked = performance.now();
    void context.resume().then(() => {
      if (
        !cancelled &&
        context.state === 'running' &&
        performance.now() - asked < STALE_MS
      )
        master = schedule(context, layers, masterGain, delay);
    });
  }
  // Fades the play out over a few milliseconds, so a cut never clicks.
  return () => {
    cancelled = true;
    master?.gain.setTargetAtTime(0, context.currentTime, 0.005);
  };
}

function schedule(
  context: AudioContext,
  layers: readonly Layer[],
  masterGain: number,
  delay: number
): GainNode {
  const start = context.currentTime + 0.01 + delay;
  const master = context.createGain();
  master.gain.value = masterGain * OUTPUT_GAIN;
  master.connect(context.destination);
  let end = start;
  for (const layer of layers) {
    if (layer.from === 'strong') continue;
    const at = start + (layer.offset ?? 0);
    const stop = at + layer.attack + layer.decay + STOP_PADDING;
    end = Math.max(end, stop);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(layer.peak, at + layer.attack);
    gain.gain.setTargetAtTime(0, at + layer.attack, fallTime(layer.decay));
    gain.connect(master);
    const glide = (param: AudioParam, from: number) => {
      param.setValueAtTime(from, at);
      if (layer.glideTo !== undefined)
        param.exponentialRampToValueAtTime(
          layer.glideTo,
          at + (layer.glideTime ?? layer.attack + layer.decay)
        );
    };
    if (layer.kind === 'tone') {
      const oscillator = context.createOscillator();
      oscillator.type = layer.waveform;
      glide(oscillator.frequency, layer.frequency);
      oscillator.connect(gain);
      oscillator.start(at);
      oscillator.stop(stop);
    } else {
      const source = context.createBufferSource();
      source.buffer = noiseFor(context);
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = layer.filterType;
      glide(filter.frequency, layer.filterFrequency);
      if (layer.filterQ !== undefined) filter.Q.value = layer.filterQ;
      source.connect(filter).connect(gain);
      source.start(at, Math.random() * 2);
      source.stop(stop);
    }
  }
  window.setTimeout(
    () => master.disconnect(),
    (end - context.currentTime + 0.1) * 1000
  );
  return master;
}
