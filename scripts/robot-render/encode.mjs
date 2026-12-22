// Compresses rendered PNG frames for the site, once on the light and once on the dark page colour.
//   node scripts/robot-render/encode.mjs BUILD_DIR WAVE_DIR TURN_DIR      ('-' skips one)
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');
const [build, wave, turn] = process.argv.slice(2);
const out = path.resolve(import.meta.dirname, '../../public/robot');
// These decode to the page colours #d9ddde and #16191c in the browser. A soft shadow stored as transparency makes each frame about eight times larger.
const papers = [['', '#d9dddd'], ['-dark', '#16191c']];
const pngs = async dir => (await readdir(dir)).filter(f => f.endsWith('.png')).sort().map(f => path.join(dir, f));

for (const [suffix, background] of papers) {
  const paper = { background };
  if (build && build !== '-') {
    for (const [size, quality] of [[1080, 80], [720, 78]]) {
      await mkdir(`${out}/build-${size}${suffix}`, { recursive: true });
      const files = await pngs(build);
      const encode = async file => {
        const name = String(Number(path.basename(file, '.png'))).padStart(3, '0');
        await sharp(file).resize(size, size).flatten(paper).webp({ quality, effort: 6, smartSubsample: true }).toFile(`${out}/build-${size}${suffix}/${name}.webp`);
      };
      for (let i = 0; i < files.length; i += 8) await Promise.all(files.slice(i, i + 8).map(encode));
    }
  }
  if (wave && wave !== '-') {
    const files = await pngs(wave);
    const frames = await Promise.all(files.map(f => sharp(f).resize(720, 720).flatten(paper).png().toBuffer()));
    await sharp(frames, { join: { animated: true } }).webp({ quality: 64, effort: 6, loop: 0, delay: files.map(() => 28) }).toFile(`${out}/wave${suffix}.webp`);
  }
  if (turn && turn !== '-') {
    const files = await pngs(turn);
    const cell = 480;
    const composite = await Promise.all(files.map(async (f, i) => ({ input: await sharp(f).resize(cell, cell).toBuffer(), left: i % 8 * cell, top: Math.floor(i / 8) * cell })));
    await sharp({ create: { width: 8 * cell, height: files.length / 8 * cell, channels: 4, ...paper } }).composite(composite).flatten(paper).webp({ quality: 78 }).toFile(`${out}/turntable${suffix}.webp`);
    const middle = files[files.length / 2];
    await sharp(middle).flatten(paper).webp({ quality: 84 }).toFile(`${out}/card${suffix}.webp`);
    if (!suffix) {
      // Fade the floor shadow out before the image edge, so the social card shows no box.
      const fade = Buffer.from('<svg width="720" height="720"><radialGradient id="g" r=".5"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="720" height="720" fill="url(#g)"/></svg>');
      await sharp(middle).resize(720, 720).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toFile(`${out}/social.png`);
    }
  }
}
