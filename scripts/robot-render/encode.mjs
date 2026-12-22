// Compresses rendered PNG frames for the site.
//   node scripts/robot-render/encode.mjs BUILD_DIR WAVE_DIR TURN_DIR
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');
const [build, wave, turn] = process.argv.slice(2);
const out = path.resolve(import.meta.dirname, '../../public/robot');
// Decodes to the page colour #d9ddde in the browser. A soft shadow stored as transparency makes each frame about eight times larger.
const paper = { background: '#d9dddd' };
const pngs = async dir => (await readdir(dir)).filter(f => f.endsWith('.png')).sort().map(f => path.join(dir, f));

if (build && build !== '-') {
  for (const [size, quality] of [[1200, 82], [720, 80]]) {
    await mkdir(`${out}/build-${size}`, { recursive: true });
    for (const file of await pngs(build)) {
      const name = String(Number(path.basename(file, '.png'))).padStart(3, '0');
      await sharp(file).resize(size, size).flatten(paper).webp({ quality, effort: 6, smartSubsample: true }).toFile(`${out}/build-${size}/${name}.webp`);
    }
  }
}
if (wave && wave !== '-') {
  const files = await pngs(wave);
  const frames = await Promise.all(files.map(f => sharp(f).resize(720, 720).flatten(paper).png().toBuffer()));
  await sharp(frames, { join: { animated: true } }).webp({ quality: 80, effort: 5, loop: 0, delay: files.map(() => 55) }).toFile(`${out}/wave.webp`);
}
if (turn && turn !== '-') {
  const files = await pngs(turn);
  const cell = 560;
  const composite = await Promise.all(files.map(async (f, i) => ({ input: await sharp(f).resize(cell, cell).toBuffer(), left: i % 6 * cell, top: Math.floor(i / 6) * cell })));
  await sharp({ create: { width: 6 * cell, height: 4 * cell, channels: 4, ...paper } }).composite(composite).flatten(paper).webp({ quality: 80 }).toFile(`${out}/turntable.webp`);
  // Fade the floor shadow out before the image edge, so the social card shows no box.
  const fade = Buffer.from('<svg width="720" height="720"><radialGradient id="g" r=".5"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="720" height="720" fill="url(#g)"/></svg>');
  await sharp(files[12]).resize(720, 720).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toFile(`${out}/social.png`);
  await sharp(files[12]).flatten(paper).webp({ quality: 84 }).toFile(`${out}/card.webp`);
}
