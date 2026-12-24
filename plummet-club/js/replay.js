// Records what the simulation really did, then plays it back at any speed.
export const BODY = 91, FRAME = 100; // 13 segments x 7, platform x/y, target x, three hazards, mood, trail strength, spare
export class Recorder {
  constructor() { this.frames = []; this.events = []; }
  add(f) { if (this.frames.length < 120 * 24) this.frames.push(Float32Array.from(f)); }
  mark(kind, d) { this.events.push({ i: this.frames.length, kind, ...d }); }
  get length() { return this.frames.length; }
}
export class Player {
  constructor(rec, { from = 0, to } = {}) { this.rec = rec; this.from = from; this.to = Math.min(rec.length - 1, to ?? rec.length - 1); this.i = from; this.speed = 0.4; this.playing = true; this.fired = from; this.loops = 0; }
  // Slow right down around the entry when on automatic speed.
  advance(dt, auto, fire) {
    if (!this.playing) return; const e = this.rec.entry ?? this.to, d = (this.i - e) / 120, s = auto ? (d > -0.45 && d < 0.55 ? 0.22 : 0.6) : this.speed; this.i += dt * 120 * s; this.rate = s;
    for (const v of this.rec.events) if (v.i > this.fired && v.i <= this.i) fire(v); this.fired = this.i; if (this.i >= this.to) { this.i = this.from; this.fired = this.from; this.loops++; }
  }
  seek(u) { this.i = this.from + u * (this.to - this.from); this.fired = this.i; }
  get u() { return (this.i - this.from) / Math.max(1, this.to - this.from); }
  get pair() { const k = Math.min(this.to - 1, Math.floor(this.i)); return [this.rec.frames[Math.max(0, k)], this.rec.frames[Math.max(0, k + 1)], this.i - k]; }
}
