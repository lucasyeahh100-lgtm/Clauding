// Isolates city lights from NASA's night composite: subtracts moonlit terrain (bright deserts, ice) and the local average.
// node scripts/city-lights.mjs <earth-night.jpg> <earth-blue-marble.jpg>
import sharp from 'sharp';
const [, , n, d] = process.argv, W = 4096, H = 2048, g = (f, blur) => { let s = sharp(f).resize(W, H).greyscale(); if (blur) s = s.blur(blur); return s.raw().toBuffer(); };
const [a, soft, day] = await Promise.all([g(n), g(n, 14), g(d, 3)]); const out = Buffer.alloc(W * H);
for (let i = 0; i < out.length; i++) { const y = Math.floor(i / W) / H, L = a[i], base = Math.max(24, soft[i] * 0.72, day[i] * 0.46); let v = Math.max(0, L - base) * 1.75; if (y > 0.83) v = 0; out[i] = Math.min(255, v); }
await sharp(out, { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 78 }).toFile('public/earth/lights.webp');
