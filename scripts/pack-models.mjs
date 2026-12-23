// node scripts/pack-models.mjs <build dir> : swaps .glb models for base64 JSON, for hosts that only serve common file types.
// Build first with: VITE_PACKED_MODELS=1 npx vite build --outDir <build dir>
import { readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'; import { join } from 'node:path';
const dir = join(process.argv[2] ?? 'dist-packed', 'models');
for (const f of readdirSync(dir).filter(f => f.endsWith('.glb'))) { writeFileSync(join(dir, f.replace('.glb', '.json')), JSON.stringify([{ glb: readFileSync(join(dir, f)).toString('base64') }])); unlinkSync(join(dir, f)); }
