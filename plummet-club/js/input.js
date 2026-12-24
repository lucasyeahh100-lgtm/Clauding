// Keyboard, mouse, touch and controller, all feeding one small set of actions.
const KEYS = { Space: 'main', Enter: 'main', KeyS: 'pike', ArrowDown: 'pike', KeyW: 'star', ArrowUp: 'star', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyQ: 'twL', KeyE: 'twR', ShiftLeft: 'pike' };
export class Input {
  constructor(canvas, on) {
    this.on = on; this.src = {}; this.device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'; this.pads = {};
    addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; this.see('keys'); const a = KEYS[e.code]; if (this.on.playing() && a) { e.preventDefault(); if (!e.repeat) this.set(a, 'k' + e.code, true); return; } if (!e.repeat) this.on.key(e); });
    addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) this.set(a, 'k' + e.code, false); }); addEventListener('blur', () => this.clear());
    canvas.addEventListener('pointerdown', e => { this.see(e.pointerType === 'touch' ? 'touch' : 'mouse'); if (e.button) return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { } this.on.wake(); this.set('main', 'p' + e.pointerId, true); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, e => this.set('main', 'p' + e.pointerId, false)); canvas.addEventListener('contextmenu', e => e.preventDefault());
    for (const b of document.querySelectorAll('[data-hold]')) { const a = b.dataset.hold; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('on'); this.set(a, 'b' + a, true); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('on'); this.set(a, 'b' + a, false); }); b.addEventListener('contextmenu', e => e.preventDefault()); }
  }
  see(d) { if (d !== this.device) { this.device = d; this.on.device(d); } }
  set(a, from, v) { const s = this.src[a] ??= new Set(), was = s.size > 0; v ? s.add(from) : s.delete(from); const now = s.size > 0; if (a === 'main' && was !== now) this.on.main(now); }
  is(a) { return !!this.src[a]?.size; }
  clear() { for (const a in this.src) { const was = this.src[a].size; this.src[a].clear(); if (a === 'main' && was) this.on.main(false); } }
  read() { return { tuck: this.is('main'), pike: this.is('pike'), star: this.is('star'), lean: Math.max(-1, Math.min(1, (this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0) + (this.axis || 0))), twist: (this.is('twR') ? 1 : 0) - (this.is('twL') ? 1 : 0) }; }
  poll() {
    const p = [...(navigator.getGamepads?.() || [])].find(Boolean); this.axis = 0; if (!p) return; const B = i => !!p.buttons[i]?.pressed, x = Math.abs(p.axes[0]) > 0.22 ? p.axes[0] : 0; if (x || p.buttons.some(b => b.pressed)) this.see('pad'); this.axis = x;
    const m = { main: B(0) || B(7), pike: B(2) || B(6), star: B(3), twL: B(4), twR: B(5), left: B(14) && this.on.playing(), right: B(15) && this.on.playing() }; for (const a in m) if (this.on.playing() || !m[a]) this.set(a, 'pad', m[a]);
    const e = { ok: B(0), back: B(1), start: B(9), view: B(8), up: B(12) || p.axes[1] < -0.6, down: B(13) || p.axes[1] > 0.6, left: B(14) || p.axes[0] < -0.6, right: B(15) || p.axes[0] > 0.6 }; for (const k in e) { if (e[k] && !this.pads[k]) this.on.pad(k); this.pads[k] = e[k]; }
  }
}
