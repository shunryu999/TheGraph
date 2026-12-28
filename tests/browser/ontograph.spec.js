const { test, expect } = require('@playwright/test');
const { PNG } = require('pngjs');

const URL = '/prototypes/ontograph/';

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
});
test.afterEach(async ({ page }) => expect(page.errors).toEqual([]));

const inkIn = async page => {
  const { data } = PNG.sync.read(await page.locator('#stage').screenshot());
  let n = 0; for (let i = 0; i < data.length; i += 4) if (data[i] + data[i + 1] + data[i + 2] > 330) n++;
  return n;
};
const crossings = (page, view) => page.evaluate(v => { if (v !== undefined) { ontograph.state.view = v; ontograph.go(ontograph.state.step); ontograph.state.view = v; ontograph.advance(0); } return ontograph.crossings(); }, view);

test('every step draws, with its own words and a link of its own', async ({ page }) => {
  await page.goto(URL);
  const ids = await page.evaluate(() => ontograph.steps);
  expect(ids).toHaveLength(17);
  await page.getByRole('button', { name: 'Turn on the water' }).click();
  const seen = new Set();
  for (let n = 1; n < ids.length; n++) {
    await expect(page).toHaveURL(new RegExp(`#${ids[n]}$`));
    seen.add(await page.locator('h1').textContent());
    expect(await inkIn(page), ids[n]).toBeGreaterThan(900);
    if (n < ids.length - 1) await page.getByRole('button', { name: 'Next' }).click();
  }
  expect(seen.size).toBe(16);
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});

// The claim the piece exists to prove: one rigid line, crossing itself from the front and nowhere from above.
test('the tipped line does not cross itself', async ({ page }) => {
  await page.goto(URL + '#from-the-front');
  expect(await crossings(page)).toBeGreaterThanOrEqual(1);
  await page.goto(URL + '#tipped');
  expect(await crossings(page, 0)).toBeGreaterThanOrEqual(1);
  expect(await crossings(page, 1)).toBe(0);
});

test('the four loops are the same size in depth and only look smaller', async ({ page }) => {
  await page.goto(URL);
  const [real, seen] = await page.evaluate(() => {
    const s = ontograph.build('n4'), D = 1.1 / .6, real = [], seen = [];
    for (let k = 0; k < 4; k++) {
      const i = 160 + k * 190, w = f => { let a = 1e9, b = -1e9; for (let j = i; j < i + 190; j++) { const v = f(j); a = Math.min(a, v); b = Math.max(b, v); } return b - a; };
      real.push(w(j => s.x[j])); seen.push(w(j => s.x[j] * D / (D + s.z[j])));
    }
    return [real, seen];
  });
  for (const w of real) expect(Math.abs(w / real[0] - 1)).toBeLessThan(.02);
  for (let k = 1; k < 4; k++) expect(seen[k]).toBeLessThan(seen[k - 1] * .85);
});

test('keys, slider and ground', async ({ page }) => {
  await page.goto(URL + '#ambassadors');
  await expect(page.locator('h1')).toHaveText('The Ambassadors');
  await page.locator('#pos').fill('0');
  expect(await page.evaluate(() => ontograph.state.view)).toBe(0);
  await page.locator('#pos').blur();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#from-the-front$/);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/#ambassadors$/);
  await page.getByRole('button', { name: 'Paper' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-ground', 'paper');
});

test('motion: the water comes on, runs, and is drained again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(URL);
  await page.evaluate(() => ontograph.manual());
  await page.evaluate(() => { ontograph.go(1); ontograph.advance(7); });
  expect(await page.evaluate(() => ontograph.state.head)).toBe(1);
  await page.evaluate(() => { for (let n = 2; n < 17; n++) { ontograph.go(n); ontograph.advance(4, 30); } ontograph.go(0); ontograph.advance(4); });
  expect(await page.evaluate(() => ontograph.state.head)).toBe(0);
});

for (const [width, height] of [[360, 640], [844, 390], [1280, 720], [1920, 1080]]) test(`words and controls fit ${width} by ${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await page.goto(URL);
  const ids = await page.evaluate(() => ontograph.steps);
  for (let n = 0; n < ids.length; n++) {
    const over = await page.evaluate(n => { ontograph.go(n); const c = document.getElementById('cap'), b = document.getElementById('ctl').getBoundingClientRect();
      return { text: Math.max(...[...c.querySelectorAll('h1,p,label,button')].map(e => e.getBoundingClientRect().bottom)) - b.top, wide: document.documentElement.scrollWidth - innerWidth, low: b.bottom - innerHeight }; }, n);
    expect(over.text, ids[n]).toBeLessThanOrEqual(1); expect(over.wide).toBeLessThanOrEqual(0); expect(over.low).toBeLessThanOrEqual(0);
  }
});
