// Usage: node scripts/optimize-models.mjs <dir with <uid>/m.glb originals from Sketchfab>
// Trims, resizes textures and quantizes the CC-BY source models listed in CREDITS.md.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, quantize, textureCompress, weld, resample } from '@gltf-transform/functions';
import sharp from 'sharp';
const src = process.argv[2];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const jobs = [
  ['sleigh', '00dfee50afad4153880d3a04d9a040aa', 1024, null],
  ['reindeer', 'e96157df7c4b42eca68e2706bb3b3436', 1024, null],
  ['santa', '516e18053eb540839a9d9a1a6b721b81', 1024, /Santa(?!Sleigh)/],
  ['snowman', '516e18053eb540839a9d9a1a6b721b81', 1024, /Snowman/],
  ['elf', 'b4dcf459298b43f19ccef6a999ca88ac', 1024, null],
];
const only = process.argv[3];
for (const [name, uid, size, keep] of jobs) {
  if (only && only !== name) continue;
  const doc = await io.read(`${src}/${uid}/m.glb`);
  if (keep) for (const n of doc.getRoot().listNodes()) if (n.getMesh() && !keep.test(n.getName().replace('SantaSleigh', ''))) n.setMesh(null);
  await doc.transform(dedup(), weld(), resample(), prune(), quantize({ quantizePosition: 14 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality: 82 }));
  await io.write(`public/models/${name}.glb`, doc);
  console.log(name, doc.getRoot().listMaterials().map(m => m.getName()).join(), doc.getRoot().listTextures().map(t => t.getSize()?.join('x')).join(' '));
}
