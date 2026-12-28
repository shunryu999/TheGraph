const { test, expect } = require('@playwright/test');
const { PNG } = require('pngjs');

const URL = '/prototypes/ontograph/';

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
});
test.afterEach(async ({ page }) => expect(page.errors).toEqual([]));

const shine = async page => {                       // bright pixels in the middle of the stage, where the line is
  const { data, width, height } = PNG.sync.read(await page.locator('#stage').screenshot());
  let n = 0; for (let y = 0; y < height; y++) for (let x = width * .3 | 0; x < width * .7; x++) { const i = (y * width + x) * 4; if (Math.max(data[i], data[i + 1], data[i + 2]) > 215) n++; }
  return n;
};

test('every step draws, with its own words and a link of its own', async ({ page }) => {
  await page.goto(URL);
  const ids = await page.evaluate(() => ontograph.steps);
  expect(ids).toHaveLength(16);
  expect(await shine(page), 'cover').toBeGreaterThan(500);
  await page.getByRole('button', { name: 'Begin' }).click();
  const seen = new Set();
  for (let n = 1; n < ids.length; n++) {
    await expect(page).toHaveURL(new RegExp(`#${ids[n]}$`));
    await expect(page.locator('#count')).toHaveText(`${n} / 15`);
    seen.add(await page.locator('h1').textContent());
    expect(await shine(page), ids[n]).toBeGreaterThan(200);
    if (n < ids.length - 1) await page.getByRole('button', { name: 'Next' }).click();
  }
  expect(seen.size).toBe(15);
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});

// The figure's own claims, checked on the geometry it is drawn from.
const geometry = page => page.evaluate(() => {
  const { N, nT, nA, D } = ontograph.sizes, s = ontograph.build('n4'), seen = i => [s.x[i] * D / (D + s.z[i]), s.y[i] * D / (D + s.z[i])];
  const level = k => Array.from({ length: nA }, (_, j) => nT + (k - 1) * nA + j), out = { mirror: 0, look: [], wide: [], depth: [], meet: [], apart: [], ends: [] };
  for (let i = nT - 60; i < nT + 4 * nA; i++) { const a = seen(i), b = seen(N - 1 - i); out.mirror = Math.max(out.mirror, Math.hypot(a[0] + b[0], a[1] - b[1])); }
  for (let k = 1; k <= 4; k++) {
    const w = f => Math.max(...level(k).map(i => f(i)[0])) - Math.min(...level(k).map(i => f(i)[0])), h = nT + (k - 1) * nA + nA / 2;
    out.look.push(Math.abs(seen(h)[0])); out.wide.push(Math.abs(s.x[h])); out.depth.push(s.z[h]);
    const c = nT + (k - 1) * nA, a = seen(c), b = seen(N - 1 - c);
    out.meet.push(Math.hypot(a[0] - b[0], a[1] - b[1])); out.apart.push(s.z[c] - s.z[N - 1 - c]);
  }
  out.ends = [[s.x[0], s.z[0]], [s.x[N - 1], s.z[N - 1]]]; return out;
});

test('from the front: symmetric nested loops that cross once between levels', async ({ page }) => {
  await page.goto(URL);
  const g = await geometry(page);
  expect(g.mirror).toBeLessThan(.001);
  for (let k = 1; k < 4; k++) expect(g.look[k]).toBeLessThan(g.look[k - 1] * .8);
  for (const d of g.meet) expect(d).toBeLessThan(.001);
});

test('from the side: a double helix, energy at the top, whose strands never touch', async ({ page }) => {
  await page.goto(URL);
  const g = await geometry(page);
  for (const w of g.wide) expect(Math.abs(w / g.wide[0] - 1)).toBeLessThan(.02);          // not smaller, only farther
  for (let k = 1; k < 4; k++) expect(g.depth[k]).toBeGreaterThan(g.depth[k - 1] + .5);
  g.apart.forEach((d, k) => { expect(Math.abs(d)).toBeGreaterThan(.2); expect(Math.sign(d)).toBe(k % 2 ? -1 : 1); });   // over, under, over, under
  for (const [x, z] of g.ends) { expect(x).toBeGreaterThan(6); expect(z).toBeLessThan(g.depth[0]); }                    // both ends at the top right
  // and on the screen: the line comes in at the top right, turns round at the bottom, and goes out at the top right
  await page.goto(URL + '#tipped');
  const { first, last, low, h, w } = await page.evaluate(() => { const s = ontograph.screen(), on = s.x.map((x, i) => i).filter(i => s.a[i] > .5 && s.x[i] > 0 && s.x[i] < innerWidth); const at = i => [s.x[i], s.y[i]]; let low = on[0]; for (const i of on) if (s.y[i] > s.y[low]) low = i; return { first: at(on[0]), last: at(on[on.length - 1]), low: low / s.x.length, h: document.getElementById('stage').clientHeight, w: innerWidth }; });
  for (const p of [first, last]) { expect(p[0]).toBeGreaterThan(w * .9); expect(p[1]).toBeLessThan(h * .35); }
  expect(low).toBeGreaterThan(.3); expect(low).toBeLessThan(.7);
});

test('trouble breaks the symmetry and zazen restores it, a level to a breath', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(URL);
  await page.evaluate(() => ontograph.manual());
  const skew = () => page.evaluate(() => { const s = ontograph.screen(), n = s.x.length, { nT, nA } = ontograph.sizes, c = innerWidth; return [1, 2, 3, 4].map(k => { let m = 0; for (let i = nT + (k - 1) * nA; i < nT + k * nA; i++) m = Math.max(m, Math.abs(s.x[i] + s.x[n - 1 - i] - c)); return m; }); });
  await page.evaluate(() => { ontograph.go(4, true); ontograph.advance(1); });
  expect(Math.max(...await skew())).toBeLessThan(2);
  await page.evaluate(() => { ontograph.go(8, true); ontograph.advance(3); });
  expect(Math.min(...await skew())).toBeGreaterThan(4);
  await page.evaluate(() => { ontograph.go(9, true); ontograph.go(10); ontograph.advance(16); });
  const half = await skew(); expect(half[3]).toBeLessThan(half[0]);
  await page.evaluate(() => ontograph.advance(18));
  expect(Math.max(...await skew())).toBeLessThan(2);
});

test('motion runs through every step and back to the cover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(URL);
  const bad = await page.evaluate(() => { ontograph.manual(); const bad = []; for (let n = 1; n < 16; n++) { ontograph.go(n); for (let k = 0; k < 6; k++) { ontograph.advance(1.3, 30); const s = ontograph.screen(); if ([...s.x, ...s.y, ...s.a].some(v => !Number.isFinite(v))) bad.push(n); } } ontograph.go(0); ontograph.advance(5, 30); return [...bad, ontograph.state.kind, ontograph.state.head]; });
  expect(bad).toEqual(['n4', 1]);
});

test('keys and slider', async ({ page }) => {
  await page.goto(URL + '#tipped');
  await page.locator('#pos').fill('0');
  expect(await page.evaluate(() => ontograph.state.view)).toBe(0);
  await page.locator('#pos').blur();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#polishing$/);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/#tipped$/);
});

for (const [width, height] of [[360, 640], [844, 390], [1280, 720], [1920, 1080]]) for (const wide of [false, true]) test(`words and controls fit ${width} by ${height}${wide ? ' in a wide fallback font' : ''}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await page.goto(URL);
  if (wide) await page.addStyleTag({ content: ':root{--text:"DejaVu Sans",Verdana,sans-serif!important;--wide:"DejaVu Sans",Verdana,sans-serif!important}#cap{letter-spacing:.03em}' });
  const ids = await page.evaluate(() => ontograph.steps);
  for (let n = 0; n < ids.length; n++) {
    const over = await page.evaluate(n => { ontograph.go(n); const c = document.getElementById('cap'), b = document.getElementById('ctl').getBoundingClientRect();
      return { text: Math.max(...[...c.querySelectorAll('h1,p,label,button')].map(e => e.getBoundingClientRect().bottom)) - b.top, wide: document.documentElement.scrollWidth - innerWidth, low: b.bottom - innerHeight }; }, n);
    expect(over.text, ids[n]).toBeLessThanOrEqual(1); expect(over.wide).toBeLessThanOrEqual(0); expect(over.low).toBeLessThanOrEqual(0);
  }
});
