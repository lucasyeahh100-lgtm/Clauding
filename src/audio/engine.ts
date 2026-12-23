// Every sound is synthesised here. The tunes are 18th and 19th century carols in the public domain, arranged for music box.
import { usePrefs, type PageId } from '../state/store';
type Bus = 'music' | 'ambience' | 'effects';
const N: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, 'F#': 6, G: 7, A: 9, B: 11 };
const hz = (n: string) => { const m = /^([A-G]#?)(\d)$/.exec(n)!; return 440 * 2 ** ((N[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
interface Tune { name: string; bpm: number; bar: number; mel: string; ch: string }
const A = 'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3', S = 'A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3';
const J = 'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5';
const D = 'G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5 C5 1 B4 1 C5 2', W = 'C5 1 C5 1 C5 1 D5 1 C5 1 C5 1 G4 2 A4 1 G4 1 A4 1 B4 1 C5 2 C5 2';
export const TUNES: Tune[] = [
  { name: 'Silent Night', bpm: 84, bar: 3, mel: `${A} ${S} ${S} D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1.5 G4 .5 E4 1 G4 1.5 F4 .5 D4 1 C4 6`, ch: 'C C C C G G C C F F C C F F C C G G C C C G C C' },
  { name: 'Deck the Halls', bpm: 108, bar: 4, mel: `${D} ${D} D5 1.5 E5 .5 F5 1 D5 1 E5 1.5 F5 .5 G5 1 D5 1 E5 .5 F#5 .5 G5 1 A5 .5 B5 .5 C6 1 B5 1 A5 1 G5 2 G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 A5 .5 A5 .5 A5 .5 A5 .5 G5 1.5 F5 .5 E5 1 D5 1 C5 2`, ch: 'C C G C C C G C G C G G C C F C' },
  { name: 'Good King Wenceslas', bpm: 104, bar: 4, mel: `${W} ${W} G5 1 F5 1 E5 1 D5 1 E5 1 D5 1 C5 2 A4 1 G4 1 A4 1 B4 1 C5 2 C5 2 G4 1 G4 1 A4 1 B4 1 C5 1 C5 1 D5 2 G5 1 F5 1 E5 1 D5 1 C5 2 F5 2 C5 4`, ch: 'C C F C C C F C C C F C G C C F C' },
  { name: 'Jingle Bells', bpm: 116, bar: 4, mel: `${J} E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 ${J} G5 1 G5 1 F5 1 D5 1 C5 4`, ch: 'C C C C F C G G C C C C F C G C' },
];
const CH: Record<string, string[]> = { C: ['C3', 'G3', 'C4', 'E4'], G: ['G2', 'D3', 'G3', 'B3'], F: ['F2', 'C3', 'F3', 'A3'] };

class Engine {
  private ctx: AudioContext | null = null; private master!: GainNode; private bus = {} as Record<Bus, GainNode>; private verb!: ConvolverNode; private noise!: AudioBuffer;
  private wind!: GainNode; private hearth!: GainNode; private timer = 0; private next = 0; private queue: { t: number; f: () => void }[] = []; private tune = 0; private page: PageId | 'eve' = 'home'; private lastTap = 0; playing = '';
  get on() { return !!this.ctx && usePrefs.getState().sound; }
  /** Only ever called from a tap or key press, so browsers allow it and nobody is surprised. */
  async enable(yes: boolean) {
    if (!yes) { if (this.ctx) { this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12); clearInterval(this.timer); const c = this.ctx; setTimeout(() => { if (!usePrefs.getState().sound) c.suspend(); }, 600); } usePrefs.getState().set({ sound: false }); return true; }
    try { if (!this.ctx) this.build(); await this.ctx!.resume(); } catch { return false; }
    usePrefs.getState().set({ sound: true }); this.levels(); this.scene(this.page); clearInterval(this.timer); this.queue = []; this.next = this.ctx!.currentTime + 0.9; this.timer = window.setInterval(() => this.pump(), 120); this.chime(); return true;
  }
  private build() {
    const c = (this.ctx = new AudioContext()), len = c.sampleRate * 4; this.master = c.createGain(); this.master.gain.value = 0; const cmp = c.createDynamicsCompressor(); this.master.connect(cmp).connect(c.destination);
    this.noise = c.createBuffer(1, len, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 2.8, c.sampleRate); for (let k = 0; k < 2; k++) { const x = ir.getChannelData(k); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3.2; } this.verb = c.createConvolver(); this.verb.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.34; this.verb.connect(wet).connect(this.master);
    for (const b of ['music', 'ambience', 'effects'] as Bus[]) { this.bus[b] = c.createGain(); this.bus[b].connect(this.master); if (b !== 'ambience') this.bus[b].connect(this.verb); }
    // winter air: two slow, wandering bands of noise. Soft snowfall is the faint high one.
    const band = (type: BiquadFilterType, f: number, q: number, g: number, lfo: number, depth: number, to: AudioNode) => { const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gn = c.createGain(); gn.gain.value = g; const l = c.createOscillator(); l.frequency.value = lfo; const la = c.createGain(); la.gain.value = depth; l.connect(la).connect(fl.frequency); l.start(); s.connect(fl).connect(gn).connect(to); s.start(0, Math.random() * 3); };
    this.wind = c.createGain(); this.wind.connect(this.bus.ambience); this.hearth = c.createGain(); this.hearth.gain.value = 0; this.hearth.connect(this.bus.ambience);
    band('bandpass', 420, 1.1, 0.16, 0.07, 190, this.wind); band('bandpass', 850, 3, 0.05, 0.11, 320, this.wind); band('highpass', 6500, 0.4, 0.012, 0.05, 900, this.wind); band('lowpass', 210, 0.5, 0.26, 0.3, 60, this.hearth);
  }
  levels() { if (!this.ctx) return; const p = usePrefs.getState(), t = this.ctx.currentTime; this.master.gain.setTargetAtTime(p.sound ? p.master : 0, t, 0.15); this.bus.music?.gain.setTargetAtTime(p.music * 0.6, t, 0.1); this.bus.ambience?.gain.setTargetAtTime(p.ambience, t, 0.1); this.bus.effects?.gain.setTargetAtTime(p.effects, t, 0.1); }
  scene(p: PageId | 'eve') { this.page = p; if (!this.ctx) return; const t = this.ctx.currentTime, inside = p === 'workshop' || p === 'barn'; this.wind.gain.setTargetAtTime(inside ? 0.18 : 1, t, 0.8); this.hearth.gain.setTargetAtTime(inside ? 1 : 0, t, 0.8); }
  private tone(f: number, t: number, d: number, g: number, bus: Bus, type: OscillatorType = 'sine', bend = 0) { const c = this.ctx!, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a).connect(this.bus[bus]); o.start(t); o.stop(t + d + 0.05); }
  private hiss(t: number, d: number, g: number, f0: number, f1: number, q: number, bus: Bus = 'effects') { const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + d * 0.35); a.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f).connect(a).connect(this.bus[bus]); s.start(t, Math.random() * 2); s.stop(t + d + 0.05); }
  private box(f: number, t: number, g: number) { this.tone(f, t, 2.2, g, 'music'); this.tone(f * 2, t, 1.1, g * 0.32, 'music'); this.tone(f * 4.02, t, 0.5, g * 0.12, 'music'); }
  private pump() {
    if (!this.ctx || !this.on || document.hidden) return; const now = this.ctx.currentTime;
    if (this.next < now + 0.8) { const tn = TUNES[this.tune++ % TUNES.length], b = 60 / tn.bpm; let t = Math.max(this.next, now + 0.15); this.playing = tn.name; const t0 = t; const m = tn.mel.split(' ');
      for (let i = 0; i < m.length; i += 2) { const f = hz(m[i]) * 2, at = t; this.queue.push({ t: at, f: () => this.box(f, at, 0.13) }); t += +m[i + 1] * b; }
      tn.ch.split(' ').forEach((c, i) => { const s = t0 + i * tn.bar * b, n = CH[c]; for (let k = 0; k < tn.bar; k++) { const at = s + k * b, f = hz(n[[0, 2, 3, 1][k % 4]]) * 2; this.queue.push({ t: at, f: () => { this.tone(f, at, 1.6, 0.045, 'music', 'triangle'); } }); } });
      this.queue.sort((a, z) => a.t - z.t); this.next = t + 4; }
    while (this.queue.length && this.queue[0].t < now + 0.35) { const e = this.queue.shift()!; if (e.t > now - 0.05) e.f(); }
    if (this.page === 'workshop' && now - this.lastTap > 0.9 + Math.random() * 2.4) { this.lastTap = now; const n = 1 + ((Math.random() * 4) | 0), f = 700 + Math.random() * 700; for (let i = 0; i < n; i++) { this.tone(f, now + i * 0.17, 0.07, 0.07, 'ambience', 'triangle', f * 0.5); this.hiss(now + i * 0.17, 0.05, 0.05, 2400, 1500, 1, 'ambience'); } }
    if (this.page === 'barn' && now - this.lastTap > 4 + Math.random() * 6) { this.lastTap = now; this.jingle(3, 0.35); }
  }
  /** Sleigh bells: clusters of inharmonic high partials on a trotting rhythm. */
  jingle(n = 8, vol = 1) { if (!this.on) return; const t0 = this.ctx!.currentTime; for (let i = 0; i < n; i++) { const t = t0 + i * 0.21 + (i % 2) * 0.02, g = (i % 2 ? 0.02 : 0.034) * vol; for (const f of [2637, 3520, 4186, 5274, 6645]) this.tone(f * (0.985 + Math.random() * 0.03), t, 0.24 + Math.random() * 0.12, g * (2637 / f), 'effects', 'triangle'); this.hiss(t, 0.09, 0.022 * vol, 8200, 6900, 2); } }
  chime() { if (!this.on) return; const t = this.ctx!.currentTime; [1047, 1319, 1568, 2093].forEach((f, i) => { this.tone(f, t + i * 0.09, 1.5, 0.075, 'effects'); this.tone(f * 2.76, t + i * 0.09, 0.4, 0.014, 'effects'); }); }
  notify() { if (!this.on) return; const t = this.ctx!.currentTime; this.tone(1568, t, 1.2, 0.09, 'effects'); this.tone(2093, t + 0.14, 1.5, 0.09, 'effects'); this.jingle(3, 0.6); }
  sweep() { if (!this.on) return; const t = this.ctx!.currentTime; this.hiss(t, 0.65, 0.05, 500, 3600, 0.8); [2093, 2637, 3136].forEach((f, i) => this.tone(f, t + 0.12 + i * 0.07, 0.6, 0.018, 'effects')); }
  tick() { if (!this.on) return; this.tone(1900, this.ctx!.currentTime, 0.05, 0.03, 'effects', 'sine', 1200); }
  crunch() { if (!this.on) return; const t = this.ctx!.currentTime; for (let i = 0; i < 4; i++) this.hiss(t + i * 0.16, 0.09, 0.14, 1500, 900, 1.4); }
  fanfare() { if (!this.on) return; const t = this.ctx!.currentTime; [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => { this.box(f, t + i * 0.14, 0.1); }); this.jingle(12); }
}
export const audio = new Engine();
