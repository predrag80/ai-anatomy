import { useCallback, useEffect, useRef, useState } from 'react';

export const STEPS = 8;
export const drums = ['kick', 'snare', 'hat'] as const;
export const notes = [69, 67, 64, 62, 60] as const;
export type Row = (typeof drums)[number] | `n${number}`;
export type Pattern = Record<string, boolean[]>;

export const row = (text: string) => [...text].map((c) => c === '1');
export const noteToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);
export const startPattern: Pattern = { kick: row('10001000'), snare: row('00100010'), hat: row('11111111'), n69: row('00000000'), n67: row('00000000'), n64: row('00000000'), n62: row('00000000'), n60: row('00000000') };

let ctx: AudioContext | undefined;
let noise: AudioBuffer | undefined;
/** Browsers allow sound only after the reader has clicked, so this is called from click handlers. */
export function unlock(): AudioContext {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

function burst(audio: AudioContext, time: number, cutoff: number, length: number, volume: number) {
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate * 0.3, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = audio.createBufferSource();
  source.buffer = noise;
  const filter = audio.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = cutoff;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + length);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(time);
  source.stop(time + length);
}

export function playNote(note: number, time = unlock().currentTime, length = 0.35) {
  const audio = unlock();
  const tone = audio.createOscillator();
  tone.type = 'triangle';
  tone.frequency.value = noteToHz(note);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.exponentialRampToValueAtTime(0.3, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, time + length);
  tone.connect(gain).connect(audio.destination);
  tone.start(time);
  tone.stop(time + length);
}

export function playRow(name: string, time = unlock().currentTime) {
  const audio = unlock();
  if (name === 'kick') {
    const tone = audio.createOscillator();
    tone.frequency.setValueAtTime(150, time);
    tone.frequency.exponentialRampToValueAtTime(40, time + 0.15);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
    tone.connect(gain).connect(audio.destination);
    tone.start(time);
    tone.stop(time + 0.3);
  } else if (name === 'snare') burst(audio, time, 1200, 0.18, 0.5);
  else if (name === 'hat') burst(audio, time, 7000, 0.05, 0.25);
  else playNote(Number(name.slice(1)), time);
}

/**
 * Plays the pattern in a loop. With `sloppy` every step waits for a timer, so delays add up;
 * otherwise steps are scheduled ahead on the audio clock.
 */
export function useSequencer(pattern: Pattern, bpm: number, sloppy: boolean) {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(-1);
  const [late, setLate] = useState<number[]>([]);
  const live = useRef({ pattern, bpm });
  live.current = { pattern, bpm };

  useEffect(() => {
    if (!playing) return;
    const audio = unlock();
    let step = 0;
    let next = audio.currentTime + 0.06;
    const timers = new Set<number>();
    const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); };
    const length = () => 60 / live.current.bpm / 2;
    const hit = (s: number, time: number) => { for (const [name, on] of Object.entries(live.current.pattern)) if (on[s]) playRow(name, time); };
    const show = (s: number, ms: number) => { setAt(s); setLate((x) => [...x.slice(-15), ms]); };

    if (sloppy) {
      const tick = () => {
        const now = audio.currentTime;
        hit(step, now);
        show(step, Math.max(0, (now - next) * 1000));
        next += length();
        step = (step + 1) % STEPS;
        later(tick, length() * 1000 + Math.random() * 45);
      };
      later(tick, 60);
    } else {
      const schedule = () => {
        while (next < audio.currentTime + 0.12) {
          const s = step;
          hit(s, next);
          later(() => show(s, 0), Math.max(0, (next - audio.currentTime) * 1000));
          next += length();
          step = (step + 1) % STEPS;
        }
        later(schedule, 25);
      };
      schedule();
    }
    const stop = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', stop);
    return () => { timers.forEach((id) => clearTimeout(id)); document.removeEventListener('visibilitychange', stop); setAt(-1); };
  }, [playing, sloppy]);

  const toggle = useCallback(() => { unlock(); setLate([]); setPlaying((p) => !p); }, []);
  return { playing, at, late, toggle, stop: useCallback(() => setPlaying(false), []) };
}

const bytes = (n: number, size: number) => Array.from({ length: size }, (_, i) => (n >> (8 * (size - 1 - i))) & 255);
const varLength = (n: number) => (n < 128 ? [n] : n < 16384 ? [(n >> 7) | 128, n & 127] : [(n >> 14) | 128, ((n >> 7) & 127) | 128, n & 127]);

/** Standard MIDI file, format 0: drums on channel 10, melody on channel 1. */
export function midiFile(pattern: Pattern, bpm: number): Uint8Array<ArrayBuffer> {
  const TICKS = 240; // one step is half of a 480-tick beat
  const drumNotes: Record<string, number> = { kick: 36, snare: 38, hat: 42 };
  const events: { at: number; data: number[] }[] = [];
  for (const [name, on] of Object.entries(pattern)) on.slice(0, STEPS).forEach((x, i) => {
    if (!x) return;
    const [channel, note] = name in drumNotes ? [9, drumNotes[name]] : [0, Number(name.slice(1))];
    events.push({ at: i * TICKS, data: [0x90 | channel, note, 100] }, { at: i * TICKS + TICKS / 2, data: [0x80 | channel, note, 0] });
  });
  events.sort((a, b) => a.at - b.at);
  const track = [0, 0xff, 0x51, 3, ...bytes(Math.round(60_000_000 / bpm), 3)];
  let time = 0;
  for (const e of events) { track.push(...varLength(e.at - time), ...e.data); time = e.at; }
  track.push(...varLength(STEPS * TICKS - time), 0xff, 0x2f, 0);
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, ...bytes(6, 4), ...bytes(0, 2), ...bytes(1, 2), ...bytes(480, 2), 0x4d, 0x54, 0x72, 0x6b, ...bytes(track.length, 4), ...track]);
}
