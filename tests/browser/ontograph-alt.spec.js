const { test, expect } = require('@playwright/test');

const base = '/prototypes/ontograph-alt/';

test('mirrored folds make a single double helix with two upper right leads', async ({ page }) => {
  await page.goto(base);
  const result = await page.evaluate(() => {
    const sizes = [], widths = [], depths = [], phases = [];
    let ordered = true, mirrorError = 0;
    const state = Lesson.evaluate(16, 0, 0);
    const model = Thread.build(state);
    const front = Thread.screen(model, state, 1280, 720);
    const side = Thread.screen(model, { ...state, angle: 90 }, 1280, 720);
    const { nodes, inEnd, join, outStart, resolution } = model;
    for (let i = inEnd; i <= outStart; i++) {
      const point = nodes[i];
      if (i > inEnd) {
        const dir = i <= join ? 1 : -1;
        ordered &&= dir * (point.z - nodes[i-1].z) > 0 &&
          dir * (side.path[i].y - side.path[i-1].y) > 0;
      }
      const a = front.path[i], b = front.path[outStart + inEnd - i];
      mirrorError = Math.max(mirrorError, Math.abs(a.x + b.x - 2*front.cx), Math.abs(a.y-b.y));
      if ((i-inEnd)%resolution === resolution/2) phases.push(point.phase);
    }
    for (let i = 0; i < 4; i++) {
      const j = (i+.5)*resolution;
      const left = inEnd+j, right = outStart-j;
      sizes.push(Math.abs(front.path[left].x-front.cx));
      widths.push((side.path[right].x-side.path[left].x)/side.factor);
      depths.push(Math.abs(nodes[inEnd+i*resolution].z-nodes[outStart-i*resolution].z));
    }
    const first = Thread.build(Lesson.evaluate(1, 10, 0));
    const entry = first.nodes[first.inEnd], exit = first.nodes[first.outStart];
    const camera = Thread.camera(0);
    const a = camera(entry.x,entry.y,entry.z), b = camera(exit.x,exit.y,exit.z);
    return {
      sizes, widths, depths, phases, ordered, mirrorError,
      flowsLeft: front.path[0].x > 1280 && front.path.at(-1).x < 0,
      parallel: [side.path[0],side.path.at(-1)].every(p => p.x > 1280 && p.y > 0 && p.y < 180)
        && side.path[0].y - side.path.at(-1).y > 20,
      crosses: Math.hypot(a.x - b.x, a.y - b.y) < 1e-9 && entry.z < exit.z,
    };
  });
  expect(result.ordered).toBe(true);
  expect(result.crosses).toBe(true);
  expect(result.flowsLeft).toBe(true);
  expect(result.parallel).toBe(true);
  expect(result.mirrorError).toBeLessThan(1e-8);
  expect(result.phases).toEqual([0,1,2,3,3,2,1,0]);
  for (let i = 0; i < 4; i++) {
    expect(result.widths[i]).toBeCloseTo(2 * (-1)**i, 8);
    expect(result.depths[i]).toBeGreaterThan(.05);
    if (i) expect(result.sizes[i]).toBeLessThan(result.sizes[i-1]);
  }
});

test('a wave spreads from Mind, then three breaths restore symmetry', async ({ page }) => {
  await page.goto(base);
  const result = await page.evaluate(() => {
    function sample(i, seconds) {
      const s = Lesson.evaluate(i, seconds, 1);
      const m = Thread.build(s);
      const fray = [0,1,2,3].map(n => m.nodes[m.inEnd+(n+.5)*m.resolution].fray || 0);
      const front = Thread.screen(m, s, 1280, 720);
      const offset = Math.max(...fray.map((_,j) => {
        const k = (j+.5)*m.resolution;
        return Math.abs(front.path[m.inEnd+k].x + front.path[m.outStart-k].x - 2*front.cx);
      }));
      return { fray, offset, extra:s.extra, zoom:s.zoom };
    }
    return {
      beginning: sample(7, 0), ripple: sample(7, 3), end: sample(7, 8.4),
      breaths: [0, 2.6, 6.5, 9.1, 13, 15.6, 19.5].map(t => sample(11, t))
    };
  });
  expect(result.ripple.fray[3]).toBeGreaterThan(0);
  expect(result.ripple.fray[0]).toBe(0);
  expect(result.end.fray.every(k => k > 0)).toBe(true);
  expect(result.end.zoom).toBeLessThan(result.beginning.zoom);
  const b = result.breaths;
  for (let i = 0; i < 6; i+=2) {
    expect(b[i+1].zoom).toBeGreaterThan(b[i].zoom);
    expect(b[i+1].extra).toBeCloseTo(b[i].extra);
    expect(b[i+2].extra).toBeLessThan(b[i].extra);
    expect(b[i+2].offset).toBeLessThan(b[i].offset);
  }
  expect(b.at(-1).offset).toBeLessThan(1e-8);
  expect(b.at(-1).fray).toEqual([0,0,0,0]);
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

test('one step at a time, teaching notes, clean projection and the current', async ({ page }) => {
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
  await page.getByRole('dialog').getByRole('button', {name:/The current/}).click();
  await expect(page.locator('#number')).toHaveText('15');
  await expect(page.locator('#line')).toContainText('Follow a single drop');
  await expect(page.locator('#stage img')).toHaveCount(0);
  await expect(page.getByRole('slider')).toHaveCount(0);
  await page.locator('#next').click();
  await expect(page.locator('#title')).toContainText('Practice');
  await page.locator('#next').click();
  await expect(page.locator('#number')).toHaveText('17');
  await expect(page.getByRole('slider')).toBeVisible();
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
    for (let i=0;i<data.length;i+=4) if(data[i]>185)n++;
    return n;
  });
  await expect.poll(pixels).toBeGreaterThan(300);
  await slider.press('End');
  await expect(page.locator('#angle')).toHaveText('90°');
  await expect(page.locator('#line')).toContainText('Back through Life');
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
    for (let i = 0; i < data.length; i += 4) total += data[i];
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
