import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { DEER, type Deer } from '../data/reindeer';

const loader = new GLTFLoader();
const cache = new Map<string, Promise<T.Group>>();
export const asset = (p: string) => new URL(p, document.baseURI).href;
// Some hosts won't serve .glb files; `VITE_PACKED_MODELS=1` builds expect scripts/pack-models.mjs to have written base64 JSON copies.
async function fetchModel(name: string) {
  if (!import.meta.env.VITE_PACKED_MODELS) return loader.loadAsync(asset(`models/${name}.glb`));
  const r = await fetch(asset(`models/${name}.json`)); if (!r.ok) throw new Error(`Model ${name}: ${r.status}`);
  const [{ glb }] = (await r.json()) as { glb: string }[]; return loader.parseAsync(Uint8Array.from(atob(glb), c => c.charCodeAt(0)).buffer, '');
}
export function loadModel(name: string): Promise<T.Group> {
  let m = cache.get(name);
  if (!m) { m = fetchModel(name).then(g => { g.scene.updateMatrixWorld(true); return g.scene as T.Group; }); m.catch(() => cache.delete(name)); cache.set(name, m); }
  return m;
}

const X = new T.Vector3(1, 0, 0), q = new T.Quaternion();
interface Joint { bone: T.Object3D; rest: T.Quaternion; parent: T.Quaternion; inv: T.Quaternion }
/** One rigged reindeer. The source rig has only an idle clip, so running is driven bone by bone. */
export class Reindeer {
  root = new T.Group(); nose?: T.Mesh; halo?: T.Sprite; private j: Record<string, Joint> = {}; private body: T.Object3D; private phase: number; private base = 0; private static feet = new WeakMap<T.Group, number>();
  constructor(src: T.Group, public deer: Deer) {
    this.phase = deer.phase; const m = cloneSkinned(src) as T.Group; this.body = m;
    m.scale.setScalar(0.155 * deer.scale); this.root.add(m); this.root.updateMatrixWorld(true);
    // The model's origin is in its belly, so measure where the hooves are and stand it on y = 0.
    let low = Reindeer.feet.get(src); if (low === undefined) { low = 0; const v = new T.Vector3(); m.traverse(o => { const s = o as T.SkinnedMesh; if (s.isSkinnedMesh) for (let i = 0; i < s.geometry.attributes.position.count; i += 2) { s.getVertexPosition(i, v); low = Math.min(low!, v.applyMatrix4(s.matrixWorld).y); } }); low /= 0.155 * deer.scale; Reindeer.feet.set(src, low); }
    this.base = -low * 0.155 * deer.scale; m.position.y = this.base; this.root.updateMatrixWorld(true);
    m.traverse(o => {
      if ((o as T.Bone).isBone) { const p = new T.Quaternion(); o.parent!.getWorldQuaternion(p); this.j[o.name.replace('_Armature', '')] = { bone: o, rest: o.quaternion.clone(), parent: p, inv: p.clone().invert() }; }
      const s = o as T.SkinnedMesh;
      if (s.isMesh) { s.frustumCulled = false; const mat = (s.material as T.MeshStandardMaterial).clone(); mat.color.set(deer.coat); mat.roughness = 0.85; mat.metalness = 0; s.material = mat; }
    });
    if (deer.glow) this.addNose(deer.glow);
  }
  private addNose(color: string) {
    let best: T.Vector3 | null = null; const v = new T.Vector3(), mid = new T.Vector3(); let n = 0;
    const pts: T.Vector3[] = [];
    this.body.traverse(o => { const s = o as T.SkinnedMesh; if (!s.isSkinnedMesh) return; const c = s.geometry.attributes.position.count;
      for (let i = 0; i < c; i += 2) { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); pts.push(v.clone()); if (!best || v.z > best.z) best = v.clone(); } });
    if (!best) return; const tip = best as T.Vector3;
    for (const p of pts) if (p.z > tip.z - 0.05) { mid.add(p); n++; } mid.divideScalar(n);
    this.nose = new T.Mesh(new T.SphereGeometry(0.075, 20, 16), new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.3 }));
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,90,70,.9)'); r.addColorStop(0.3, 'rgba(255,40,40,.35)'); r.addColorStop(1, 'rgba(255,20,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    this.halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); this.halo.scale.setScalar(0.8);
    this.nose.add(this.halo); this.nose.position.copy(mid).setZ(tip.z - 0.02);
    this.root.add(this.nose); this.j.head?.bone.attach(this.nose);
  }
  private rot(name: string, a: number) {
    const j = this.j[name]; if (!j) return;
    q.setFromAxisAngle(X, a); j.bone.quaternion.copy(j.inv).multiply(q).multiply(j.parent).multiply(j.rest);
  }
  /** gait 0 = standing idle, 1 = full gallop */
  pose(t: number, gait: number) {
    const w = t * 1.9 + this.phase * 0.5, p = w * Math.PI * 2, s = Math.sin, g = gait, i = 1 - gait, k = t * 1.3 + this.phase * 9;
    this.rot('shoulderl', g * (s(p) * 0.75 - 0.35)); this.rot('shoulderr', g * (s(p + 0.7) * 0.75 - 0.35));
    this.rot('wristl', g * (0.55 + 0.55 * s(p + 1.4))); this.rot('wristr', g * (0.55 + 0.55 * s(p + 2.1)));
    this.rot('thighl', g * (s(p + 3.3) * 0.62 + 0.3)); this.rot('thighr', g * (s(p + 3.9) * 0.62 + 0.3));
    this.rot('calfl', g * (0.35 + 0.35 * s(p + 4.6))); this.rot('calfr', g * (0.35 + 0.35 * s(p + 5.2)));
    this.rot('neck', g * (0.1 * s(p + 0.6) + 0.12) + i * 0.05 * s(k)); this.rot('head', g * -0.08 * s(p + 0.6) + i * 0.09 * s(k * 0.7 + 1));
    this.rot('tail', 0.25 * s(p * 0.5) * g + i * 0.3 * s(k * 3) * Math.max(0, s(k * 0.5)));
    this.rot('earl', 0.12 * s(k * 2.1) ** 5); this.rot('earr', 0.12 * s(k * 1.7 + 2) ** 5);
    this.body.position.y = this.base + g * (0.09 * s(p + 1.2)); this.body.rotation.x = g * 0.07 * s(p + 0.2);
    if (this.halo) this.halo.scale.setScalar(0.8 + 0.12 * s(t * 5));
  }
}

const PAIR_Z = [3.55, 5.35, 7.15, 8.95], LEAD_Z = 10.75;
/** Sleigh, Santa and nine reindeer, facing +Z, origin under the sleigh. About 14 units nose to tail. */
export class SleighTeam {
  root = new T.Group(); deer: Reindeer[] = []; private santa?: T.Object3D; private sleigh = new T.Group();
  static async load(): Promise<SleighTeam> { const [s, r, c] = await Promise.all([loadModel('sleigh'), loadModel('reindeer'), loadModel('santa')]); return new SleighTeam(s, r, c); }
  constructor(sleigh: T.Group, deer: T.Group, santa: T.Group) {
    const s = sleigh.clone(); s.scale.setScalar(0.0041); s.rotation.y = -Math.PI / 2; const w = new T.Group(); w.add(s);
    let b = new T.Box3().setFromObject(w); const c = b.getCenter(new T.Vector3()); s.position.set(-c.x, -b.min.y, -c.z); this.sleigh.add(w);
    const n = santa.clone(), nw = new T.Group(); n.scale.multiplyScalar(0.92); nw.add(n); b = new T.Box3().setFromObject(nw); const nc = b.getCenter(new T.Vector3()); n.position.x -= nc.x; n.position.y -= b.min.y; n.position.z -= nc.z;
    nw.position.set(0, 0.62, 0.42); this.sleigh.add(nw); this.santa = nw; this.root.add(this.sleigh);
    DEER.forEach((d, i) => { const r = new Reindeer(deer, d); if (i === 0) r.root.position.set(0, 0, LEAD_Z); else { const k = Math.floor((i - 1) / 2); r.root.position.set(i % 2 ? 0.62 : -0.62, 0, PAIR_Z[3 - k]); } this.deer.push(r); this.root.add(r.root); });
    const rein = new T.MeshStandardMaterial({ color: '#d8b064', roughness: 0.4, metalness: 0.6 });
    for (const x of [-1, 1]) {
      const pts = [new T.Vector3(x * 0.45, 1.05, 1.5)]; PAIR_Z.forEach(z => { pts.push(new T.Vector3(x * 0.32, 0.86, z - 0.95), new T.Vector3(x * 0.34, 1, z + 0.3)); }); pts.push(new T.Vector3(x * 0.2, 0.9, LEAD_Z - 0.7), new T.Vector3(x * 0.16, 1, LEAD_Z + 0.3));
      this.root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, 0.018, 5), rein));
    }
  }
  pose(t: number, gait: number) {
    for (const d of this.deer) { d.pose(t, gait); d.root.position.y = gait * 0.16 * Math.sin(t * 2.2 - d.root.position.z * 0.55); }
    this.sleigh.position.y = gait * 0.1 * Math.sin(t * 2.2 - 0.6); this.sleigh.rotation.x = gait * 0.03 * Math.sin(t * 2.2 + 0.6);
    if (this.santa) this.santa.rotation.z = 0.05 * Math.sin(t * 3);
  }
}
