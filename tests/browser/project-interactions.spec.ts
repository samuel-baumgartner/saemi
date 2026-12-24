import { test, expect, type Locator, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';

const hash = async (canvas: Locator) => createHash('sha256').update(await canvas.screenshot()).digest('hex');

/** Pixels that visibly differ. Renderers may round a colour differently between identical views. */
async function changedPixels(canvas: Locator, reference: Buffer) {
  const images = [reference, await canvas.screenshot()].map(image => image.toString('base64'));
  return canvas.page().evaluate(async sources => {
    const [before, after] = await Promise.all(sources.map(async source => {
      const image = new Image();
      image.src = `data:image/png;base64,${source}`;
      await image.decode();
      const surface = document.createElement('canvas');
      surface.width = image.naturalWidth;
      surface.height = image.naturalHeight;
      const context = surface.getContext('2d')!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, surface.width, surface.height);
    }));
    if (before.width !== after.width || before.height !== after.height) return Infinity;
    let changed = 0;
    for (let i = 0; i < before.data.length; i += 4) {
      if ([0, 1, 2].some(channel => Math.abs(before.data[i + channel] - after.data[i + channel]) > 2)) changed++;
    }
    return changed;
  }, images);
}

const uncaughtErrors = new WeakMap<Page, string[]>();

async function readyCanvas(canvas: Locator) {
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate(element => {
    const gl = (element as HTMLCanvasElement).getContext('webgl2');
    return !!gl && !gl.isContextLost();
  })).toBe(true);
}

async function drag(page: Page, canvas: Locator, mobile: boolean, hold = 0) {
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  const start = { x: box.x + box.width * 0.4, y: box.y + box.height * 0.45 };
  const end = { x: box.x + box.width * 0.75, y: box.y + box.height * 0.5 };
  if (mobile) {
    const client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...start, id: 0 }] });
    for (let step = 1; step <= 8; step++) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + (end.x - start.x) * step / 8, y: start.y + (end.y - start.y) * step / 8, id: 0 }] });
    }
    if (hold) await page.waitForTimeout(hold);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 8 });
    if (hold) await page.waitForTimeout(hold);
    await page.mouse.up();
    await page.mouse.move(0, 0);
  }
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://www.youtube.com/**', route => route.fulfill({ contentType: 'text/html', body: '<p>Video embed</p>' }));
  // Test our embed/navigation independently of YouTube's autoplay and bot policies.
  uncaughtErrors.set(page, errors);
});

test.afterEach(async ({ page }) => {
  expect(uncaughtErrors.get(page)).toEqual([]);
});

test('project links use dedicated pages; inline galleries work', async ({ page }, info) => {
  const models: string[] = [];
  page.on('request', request => { if (request.url().endsWith('.glb')) models.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('button', { name: /Quick preview/i })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'ETH Zürich' })).toBeVisible();
  expect(models).toEqual([]);
  await page.locator('[data-project-id="remote-ball"] a').click();
  await expect(page).toHaveURL(/\/projects\/remote-ball$/);

  await page.goto('/');
  await page.getByRole('link', { name: 'Explore the project', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/provincia$/);
  const gallery = page.getByRole('region', { name: 'Images & interactive demos' });
  await expect(gallery.getByRole('status')).toHaveText('1 / 6');
  await gallery.getByRole('button', { name: 'Next media', exact: true }).click();
  await expect(gallery.locator('figure img')).toHaveAttribute('alt', 'The whole colony, from the river to the workshops');
  await gallery.getByRole('button', { name: 'Previous media', exact: true }).click();
  await expect(gallery.getByRole('status')).toHaveText('1 / 6');
  await gallery.getByRole('button', { name: 'Previous media', exact: true }).click();
  await expect(gallery.getByRole('status')).toHaveText('6 / 6');
  await gallery.getByRole('button', { name: /^View media 3:/ }).click();
  await expect(gallery.getByRole('button', { name: /^View media 3:/ })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => gallery.locator('figure img').evaluate(element => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0)).toBe(true);
  await gallery.screenshot({ path: info.outputPath('inline-gallery.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

  await page.goto('/projects/nasa-hack');
  await gallery.getByRole('button', { name: 'View media 4: Video' }).click();
  await expect(gallery.locator('iframe')).toHaveAttribute('src', 'https://www.youtube.com/embed/XYicrR4ybDM?start=25');
  await gallery.getByRole('button', { name: /^View media 1:/ }).click();
  await expect(gallery.locator('iframe')).toHaveCount(0);
  await expect(gallery.locator('figure img')).toBeVisible();
});

test('spherical robot renders and rotates with mouse or touch', async ({ page, isMobile }, info) => {
  await page.goto('/projects/remote-ball');
  const canvas = page.locator('#project-gallery canvas');
  await readyCanvas(canvas);
  const before = await hash(canvas);
  await drag(page, canvas, isMobile);
  await expect.poll(() => hash(canvas)).not.toBe(before);
  await canvas.screenshot({ path: info.outputPath('spherical-robot-rotated.png') });
});

test('ball-on-plate orbit, zoom, reset, replay, policy, and media switching work', async ({ page, isMobile }, info) => {
  // Freeze the looping replay, so that only the camera changes the picture.
  await page.route('**/ball-on-plate/replay.json', async route => {
    const response = await route.fetch();
    const replay = await response.json();
    replay.frames = replay.frames.map((frame: number[]) => [frame[0], ...replay.frames[0].slice(1)]);
    replay.policy.frames = replay.policy.frames.map(() => replay.policy.frames[0]);
    await route.fulfill({ response, json: replay });
  });
  await page.goto('/projects/ball-on-plate');
  const gallery = page.getByRole('region', { name: 'Images & interactive demos' });
  const viewer = page.getByRole('region', { name: 'Interactive Ball-on-Plate simulation', exact: true });
  const canvas = viewer.locator('canvas');
  const reset = viewer.getByRole('button', { name: 'Reset camera', exact: true });
  await expect(reset).toBeEnabled();
  await readyCanvas(canvas);
  // Establish the reset view after the first render and scroll/layout updates.
  await reset.click();
  const initial = await hash(canvas);
  const initialView = await canvas.screenshot({ path: info.outputPath('ball-on-plate-initial.png') });
  await drag(page, canvas, isMobile);
  await expect.poll(() => hash(canvas)).not.toBe(initial);
  await reset.click();
  await canvas.screenshot({ path: info.outputPath('ball-on-plate-reset.png') });
  await expect.poll(() => changedPixels(canvas, initialView)).toBe(0);
  await canvas.focus();
  const focused = await hash(canvas);
  await page.keyboard.press('+');
  await expect.poll(() => hash(canvas)).not.toBe(focused);
  await reset.click();
  await expect.poll(() => changedPixels(canvas, initialView)).toBe(0);

  if (isMobile) {
    await viewer.getByRole('button', { name: /Show neural policy/ }).click();
    await expect(viewer.getByRole('button', { name: /Hide neural policy/ })).toHaveAttribute('aria-expanded', 'true');
    await viewer.getByRole('button', { name: /Hide neural policy/ }).click();
  } else {
    await expect(viewer.getByRole('group', { name: /SAC neural network/ })).toBeVisible();
  }

  // The real replay plays by itself.
  await page.unroute('**/ball-on-plate/replay.json');
  await page.reload();
  await expect(reset).toBeEnabled();
  await readyCanvas(canvas);
  const progress = viewer.getByRole('progressbar', { name: 'Replay progress' });
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeGreaterThan(0);
  const playing = await hash(canvas);
  await expect.poll(() => hash(canvas)).not.toBe(playing);
  await canvas.screenshot({ path: info.outputPath('ball-on-plate-replay.png') });

  await gallery.getByRole('button', { name: 'Next media', exact: true }).click();
  await expect(gallery.locator('canvas')).toHaveCount(0);
  await expect(gallery.locator('figure img')).toHaveAttribute('alt', 'RRT* path tree with ball-radius clearance around the planned trajectory');
  await gallery.getByRole('button', { name: 'Previous media', exact: true }).click();
  await expect(reset).toBeEnabled();
  await readyCanvas(canvas);
});

test('plate responds to pointer input, ball moves, and recenter resets it', async ({ page, isMobile }, info) => {
  await page.goto('/projects/ball-on-plate');
  const playground = page.getByRole('region', { name: 'Test the plate yourself', exact: true });
  await playground.getByRole('button', { name: 'Start interactive demo', exact: true }).click();
  const recenter = playground.getByRole('button', { name: 'Recenter ball', exact: true });
  await expect(recenter).toBeEnabled();
  const canvas = playground.locator('canvas');
  await readyCanvas(canvas);
  await expect(page.locator('#project-gallery canvas')).toHaveCount(0);
  await recenter.click();
  const centered = await hash(canvas);
  const centeredView = await canvas.screenshot();
  await drag(page, canvas, isMobile, 1200);
  await expect.poll(() => hash(canvas)).not.toBe(centered);
  await canvas.screenshot({ path: info.outputPath('ball-moved-after-tilt.png') });
  await recenter.click();
  await expect.poll(() => changedPixels(canvas, centeredView)).toBe(0);
  await canvas.screenshot({ path: info.outputPath('ball-recentered.png') });
});

test('robot build follows the text and stays inside the page', async ({ page, isMobile }) => {
  await page.goto('/');
  const stage = page.locator('.robot-stage');
  const count = stage.locator('[data-count]');
  await expect(stage).toHaveClass(/is-live/);
  await expect(count).toHaveText('271');
  // On phones the text is read below the pinned robot, so the step sits lower on the screen.
  await page.locator('#about').evaluate((element, block) => element.scrollIntoView({ block, behavior: 'instant' }), isMobile ? 'end' as const : 'center' as const);
  await expect(count).toHaveText('23');
  await expect(stage.locator('.robot-label.is-on').first()).toBeAttached();
  // Every step leads to a different picture, and the robot is whole again at the end.
  const canvas = stage.locator('canvas');
  const opened = await hash(canvas);
  await page.locator('[data-build-step]').last().evaluate(element => element.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect(count).toHaveText('271');
  await expect.poll(() => hash(canvas)).not.toBe(opened);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('animations play even when the device asks for less motion', async ({ page }) => {
  const frames = new Set<string>();
  page.on('request', request => { if (request.url().includes('/robot/build-')) frames.add(request.url()); });
  await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  await expect.poll(() => frames.size).toBeGreaterThan(100);
  await expect(page.locator('#contact .contact-grid img')).toHaveAttribute('src', '/robot/wave.webp');
});
