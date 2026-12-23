// Renders the 3D models to transparent sprite sheets used by the sky, cards and photo mode (see scripts/render-sprites.cjs).
import * as T from 'three';
import { SleighTeam, Reindeer, loadModel } from '../src/three/team';
import { DEER } from '../src/data/reindeer';
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.setClearColor(0, 0); document.body.append(r.domElement);
function light(s: T.Scene, moon = true) {
  s.add(new T.HemisphereLight('#bcd2ff', '#4a3550', moon ? 1.7 : 2.6));
  const k = new T.DirectionalLight('#fff1dc', 2.6); k.position.set(4, 5, 6); s.add(k);
  const rim = new T.DirectionalLight('#9dc4ff', 4); rim.position.set(-5, 7, -7); s.add(rim);
}
const API = {
  async team(W: number, H: number, frames: number) {
    const s = new T.Scene(); light(s); const t = await SleighTeam.load(); t.root.rotation.y = Math.PI / 2; s.add(t.root); r.setSize(W, H, false);
    const cam = new T.PerspectiveCamera(6.1, W / H, 1, 200); cam.position.set(9, 7, 46); cam.lookAt(4.85, 1.3, 0);
    const out = []; for (let i = 0; i < frames; i++) { const u = i / frames / 1.9; t.pose(u, 1); // one full stride; body sway is frozen so the loop closes
      t.root.rotation.z = 0.05; r.render(s, cam); out.push(r.domElement.toDataURL('image/png')); } return out;
  },
  async deer(S: number) {
    const src = await loadModel('reindeer'); r.setSize(S, S, false); const out: Record<string, string> = {};
    for (const d of DEER) { const s = new T.Scene(); light(s, false); const x = new Reindeer(src, d); x.pose(0.4 + d.phase, 0); x.root.rotation.y = -0.55; s.add(x.root);
      const cam = new T.PerspectiveCamera(24, 1, 0.1, 50); cam.position.set(0, 1.6, 6.3); cam.lookAt(-0.22, 1.17, 0.2); r.render(s, cam); out[d.id] = r.domElement.toDataURL('image/png'); } return out;
  },
  async one(name: string, S: number, ry: number) {
    const m = (await loadModel(name)).clone(); const s = new T.Scene(); light(s, false); const g = new T.Group(); g.add(m); g.rotation.y = ry; s.add(g); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3());
    const R = Math.max(z.x, z.y, z.z); r.setSize(S, S, false); const cam = new T.PerspectiveCamera(20, 1, R / 100, R * 20); cam.position.set(c.x, c.y + R * 0.5, c.z + R * 3.1); cam.lookAt(c); r.render(s, cam); return r.domElement.toDataURL('image/png');
  },
};
(window as unknown as { api: typeof API }).api = API;
