const { test, expect } = require('@playwright/test');

const base = '/prototypes/ontograph-alt/';

test('four folds in perspective and the same wire from the side', async ({ page }) => {
  await page.goto(base);
  const result = await page.evaluate(() => {
    const sizes = [], radii = [], widths = [];
    let increasing = true;
    const state = Lesson.evaluate(16, 0, 0);
    const model = Thread.build(state);
    const front = Thread.screen(model, state, 1280, 720);
    const side = Thread.screen(model, { ...state, angle: 90 }, 1280, 720);
    const { nodes, inEnd, resolution, outStart } = model;
    for (let i = inEnd + 1; i <= outStart; i++) {
      increasing &&= nodes[i].z > nodes[i-1].z && side.path[i].y > side.path[i-1].y;
    }
    for (let i = 0; i < 4; i++) {
      const start = inEnd + i * resolution;
      const crown = start + resolution/2;
      const p = nodes[crown];
      sizes.push(front.cy - front.path[crown].y);
      radii.push(Math.hypot(p.x, p.y));
      widths.push((side.path[start+3*resolution/4].x - side.path[start+resolution/4].x) / side.factor);
    }
    const first = Thread.build(Lesson.evaluate(1, 10, 0));
    const entry = first.nodes[first.inEnd];
    const exit = first.nodes[first.outStart];
    const camera = Thread.camera(0);
    const a = camera(entry.x,entry.y,entry.z), b = camera(exit.x,exit.y,exit.z);
    return {
      sizes, radii, widths, increasing,
      flowsLeft: front.path[0].x > 1280 && front.path.at(-1).x < 0,
      crosses: Math.hypot(a.x - b.x, a.y - b.y) < 1e-9 && entry.z < exit.z,
    };
  });
  expect(result.increasing).toBe(true);
  expect(result.crosses).toBe(true);
  expect(result.flowsLeft).toBe(true);
  for (let i = 0; i < 4; i++) {
    expect(result.widths[i]).toBeCloseTo(2, 8);
    expect(result.radii[i]).toBeCloseTo(1, 8);
    if (i) expect(result.sizes[i]).toBeLessThan(result.sizes[i-1]);
  }
});

test('Mind folds again, the break is reversible, and sitting leaves four folds', async ({ page }) => {
  await page.goto(base);
  const states = await page.evaluate(() => {
    return Lesson.cues.map(({ move, id }, i) => {
      const s = Lesson.evaluate(i, move, 3);
      const m = Thread.build(s);
      return [id, s.folds, s.extra, m.nodes.some(p => p.gap), s.angle];
    });
  });
  expect(states.slice(1,5).map(s => s[1])).toEqual([1,2,3,4]);
  expect(states.find(s => s[0] === 'recursion')[2]).toBe(4);
  expect(states.filter(s => s[3]).map(s => s[0])).toEqual(['breaking']);
  expect(states.find(s => s[0] === 'zazen')).toEqual(['zazen',4,0,false,0]);
  expect(states.find(s => s[0] === 'perspective')[4]).toBe(90);
  expect(states.at(-1)).toEqual(['sitting',4,0,false,0]);
});

test('one step at a time, teaching notes, clean projection and the painting', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', req => errors.push(req.url()));
  await page.goto(base);
  await expect(page.locator('#stops button')).toHaveCount(20);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#title')).toHaveText('Energy');
  await page.locator('#next').click();
  await expect(page.locator('#title')).toHaveText('Matter');
  await page.locator('#notes').click();
  await expect(page.getByRole('dialog')).toContainText('Where did the second loop come from?');
  await page.keyboard.press('Escape');
  await page.keyboard.press('h');
  await expect(page.locator('#caption')).toBeHidden();
  await page.locator('#stage').click();
  await expect(page.locator('#caption')).toBeVisible();
  await page.locator('#chapters').click();
  await page.getByRole('dialog').getByRole('button', {name:/Anamorphosis/}).click();
  await expect(page.locator('#gallery')).toBeVisible();
  expect(await page.locator('#painting').evaluate(i => i.complete && i.naturalWidth)).toBe(1000);
  const transform = await page.locator('#painting').evaluate(el => el.style.transform);
  await page.locator('#axis').press('Home');
  await expect(page.locator('#angle')).toHaveText('0%');
  expect(await page.locator('#painting').evaluate(el => el.style.transform)).not.toBe(transform);
  await page.locator('#axis').press('End');
  await expect(page.locator('#line')).toContainText('skull');
  await page.locator('#next').click();
  await expect(page.locator('#gallery')).toBeHidden();
  expect(errors).toEqual([]);
});

test('a narrow screen keeps the quarter turn visible and scrubbable', async ({ page }) => {
  await page.setViewportSize({width: 375, height: 667});
  await page.goto(base + '?step=perspective&angle=35');
  const slider = page.getByRole('slider');
  await expect(slider).toHaveValue('35');
  const pixels = () => page.locator('#thread').evaluate(el => {
    const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data;
    let n=0;
    for (let i=3;i<data.length;i+=4) if(data[i]>100)n++;
    return n;
  });
  await expect.poll(pixels).toBeGreaterThan(300);
  await slider.press('End');
  await expect(page.locator('#angle')).toHaveText('90°');
  await expect(page.locator('#line')).toContainText('farthest');
  const side = await pixels();
  await slider.press('Home');
  await expect(page.locator('#angle')).toHaveText('0°');
  await expect.poll(pixels).not.toBe(side);
  const stage = await page.locator('#stage').boundingBox();
  const controls = await page.locator('#tilt').boundingBox();
  expect(controls.y).toBeGreaterThanOrEqual(stage.y + stage.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('Play runs the animation, Pause freezes the image and Replay holds a step', async ({ page }) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto(base + '?step=life');
  await page.locator('#speed').click();
  await page.locator('#speed').click();
  await page.locator('#play').click();
  await expect(page.locator('#title')).toHaveText('Mind');
  await expect(page.locator('#play')).toHaveAccessibleName('Pause');
  await page.locator('#play').click();
  const image = () => page.locator('#thread').evaluate(el => {
    const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data;
    let total = 0;
    for (let i = 3; i < data.length; i += 4) total += data[i];
    return total;
  });
  const still = await image();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect((await image()) === still).toBe(true);
  await page.locator('#replay').click();
  await expect(page.locator('#play')).toHaveAccessibleName('Play all');
  await expect(page.locator('#title')).toHaveText('Mind');
  await expect.poll(async () => (await image()) !== still).toBe(true);
});
