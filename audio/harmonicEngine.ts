import type { Track } from "./playlist.js";

type Instrument = "pad" | "lead" | "bass";
type Section = "A" | "B" | "C" | "bridge";
export interface NoteEvent {
  time: number;
  duration: number;
  midi: number;
  velocity: number;
  instrument: Instrument;
  section: Section;
}

const scales = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
};
const sections: Section[] = ["A", "B", "C", "bridge"];
const progressions = [
  [0, 5, 3, 4, 0, 3, 1, 4],
  [3, 0, 5, 4, 1, 5, 3, 4],
  [5, 3, 0, 4, 5, 1, 3, 4],
  [1, 5, 3, 4, 0, 5, 1, 4],
];
const motifs = [[0, 1, 2, 1], [2, 0, 1, 2], [1, 2, 0, 1], [0, 2, 1, 0]];

function scaleNote(tonic: number, scale: number[], degree: number): number {
  return tonic + scale[degree % 7] + 12 * Math.floor(degree / 7);
}

function voiceChord(notes: number[], previous: number[]): number[] {
  const candidates: number[][] = [];
  for (let inversion = 0; inversion < 3; inversion++) {
    const chord = notes.map((note, i) => note + (i < inversion ? 12 : 0)).sort((a, b) => a - b);
    for (const shift of [-12, 0, 12]) candidates.push(chord.map(note => note + shift));
  }
  return candidates.reduce((best, chord) =>
    chord.reduce((sum, note, i) => sum + Math.abs(note - previous[i]), 0) <
    best.reduce((sum, note, i) => sum + Math.abs(note - previous[i]), 0) ? chord : best);
}

export function composeTrack(track: Track, variation = 0): NoteEvent[] {
  const events: NoteEvent[] = [];
  const beat = 60 / track.bpm;
  let previous = [track.tonic, track.tonic + 3, track.tonic + 7];
  for (let bar = 0; bar < track.bars; bar++) {
    const sectionIndex = Math.min(3, Math.floor(bar * 4 / track.bars));
    const section = sections[sectionIndex];
    const localBar = bar - Math.ceil(sectionIndex * track.bars / 4);
    const scale = sectionIndex === 1 ? scales.major : scales.minor;
    const tonic = track.tonic + [0, 3, 7, 0][sectionIndex];
    const progression = progressions[sectionIndex];
    const degree = progression[(localBar + variation) % progression.length];
    const chord = voiceChord([0, 2, 4].map(offset => scaleNote(tonic, scale, degree + offset)), previous);
    previous = chord;
    const start = bar * 4 * beat;
    const push = (time: number, duration: number, midi: number, velocity: number, instrument: Instrument) =>
      events.push({ time: start + time * beat, duration: duration * beat, midi, velocity, instrument, section });
    const padVelocity = [0.12, 0.09, 0.055, 0.1][sectionIndex];
    chord.forEach(note => push(0, 3.8, note, padVelocity, "pad"));
    push(0, sectionIndex === 3 ? 2.8 : 1.65, scaleNote(tonic, scale, degree) - 12, 0.16, "bass");
    if (sectionIndex !== 3) push(2, 1.4, scaleNote(tonic, scale, degree + 4) - 12, 0.11, "bass");
    const count = sectionIndex === 3 ? 2 : track.mood === "fast" || track.mood === "psy_trance" || sectionIndex === 2 ? 8 : 4;
    const motif = motifs[(Math.floor(localBar / 2) + sectionIndex + variation) % motifs.length];
    for (let i = 0; i < count; i++) {
      if ((localBar + i + sectionIndex) % 7 === 0) continue;
      const step = 4 / count;
      const note = localBar % 8 === 7 && i === count - 1
        ? scaleNote(tonic, scale, degree + 1) + 12
        : chord[motif[(i + localBar) % 4]] + 12;
      push(i * step, step * (0.55 + 0.1 * ((localBar + i) % 3)), note, 0.065 + 0.015 * (i % 3), "lead");
    }
  }
  return events.sort((a, b) => a.time - b.time);
}

export interface AudioSession {
  fadeOut(seconds: number): void;
}

export function startSequencer(context: AudioContext, destination: AudioNode, track: Track, fade: number): AudioSession {
  const bus = context.createGain();
  bus.gain.setValueAtTime(0, context.currentTime);
  bus.gain.linearRampToValueAtTime(1, context.currentTime + fade);
  bus.connect(destination);
  let variation = 0;
  let notes = composeTrack(track, variation);
  let index = 0;
  let start = context.currentTime + 0.05;
  let stopped = false;
  const oscillators = new Set<OscillatorNode>();
  const duration = track.bars * 4 * 60 / track.bpm;

  function schedule(note: NoteEvent, time: number): void {
    const osc = context.createOscillator();
    const gain = context.createGain();
    const attack = note.instrument === "pad" ? 0.32 : note.instrument === "bass" ? 0.025 : 0.04;
    const decay = note.instrument === "pad" ? 0.35 : 0.1;
    const sustain = note.instrument === "pad" ? 0.65 : 0.45;
    const release = Math.min(note.duration / 3, note.instrument === "pad" ? 0.4 : 0.18);
    const peak = note.velocity * 0.18;
    const end = time + note.duration;
    osc.type = note.instrument === "pad" ? (note.section === "C" ? "triangle" : "sine")
      : note.instrument === "bass" ? "triangle" : note.section === "B" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(440 * 2 ** ((note.midi - 69) / 12), time);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peak, time + Math.min(attack, note.duration * 0.25));
    gain.gain.linearRampToValueAtTime(peak * sustain, Math.min(time + attack + decay, end - release));
    gain.gain.setValueAtTime(peak * sustain, end - release);
    gain.gain.linearRampToValueAtTime(0, end);
    osc.connect(gain).connect(bus);
    oscillators.add(osc);
    osc.onended = () => { oscillators.delete(osc); osc.disconnect(); gain.disconnect(); };
    osc.start(time);
    osc.stop(end + 0.01);
  }

  function tick(): void {
    if (stopped) return;
    const horizon = context.currentTime + 0.25;
    while (true) {
      while (index < notes.length && start + notes[index].time < horizon) {
        const note = notes[index++];
        const elapsed = Math.max(0, context.currentTime - (start + note.time));
        if (elapsed < note.duration) schedule({ ...note, duration: note.duration - elapsed }, Math.max(context.currentTime, start + note.time));
      }
      if (index < notes.length || start + duration >= horizon) break;
      start += duration;
      notes = composeTrack(track, ++variation);
      index = 0;
    }
  }

  tick();
  const timer = setInterval(tick, 100);
  return {
    fadeOut(seconds) {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      const now = context.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + seconds);
      for (const osc of oscillators) osc.stop(now + seconds + 0.02);
      setTimeout(() => bus.disconnect(), (seconds + 0.1) * 1000);
    },
  };
}
