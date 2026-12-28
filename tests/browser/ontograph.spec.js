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
  let n = 0; for (let y = 0; y < height; y++) for (let x = width * .2 | 0; x < width * .8; x++) { const i = (y * width + x) * 4; if (Math.max(data[i], data[i + 1], data[i + 2]) > 200) n++; }
  return n;
};
const moving = async page => { await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.goto(URL); await page.evaluate(() => ontograph.manual()); };
const at = (page, id, sec, from) => page.evaluate(([id, sec, from]) => {   // the step, so many seconds in, entered from another
  const n = k => ontograph.steps.indexOf(k); if (from) { ontograph.go(n(from), true); ontograph.state.t = ontograph.stage[from].dur; ontograph.advance(.05); }
  ontograph.go(n(id)); ontograph.advance(sec, 30); return ontograph.screen();
}, [id, sec, from]);

test('every step draws, with its own words and a link of its own', async ({ page }) => {
  await page.goto(URL);
  const ids = await page.evaluate(() => ontograph.steps);
  expect(ids).toEqual(['off', 'big-bang', 'energy', 'matter', 'life', 'mind', 'present', 'inheritance', 'here', 'six-realms', 'hell', 'suffering', 'meditation', 'heaven', 'zazen', 'rewind', 'sitting', 'shikantaza']);
  expect(await shine(page), 'cover').toBeGreaterThan(300);
  await page.getByRole('button', { name: 'Begin' }).click();
  const seen = new Set();
  for (let n = 1; n < ids.length; n++) {
    await expect(page).toHaveURL(new RegExp(`#${ids[n]}$`));
    await expect(page.locator('#count')).toHaveText(`${n} / 17`);
    seen.add(await page.locator('h1').textContent());
    if (ids[n] !== 'big-bang') expect(await shine(page), ids[n]).toBeGreaterThan(200);     // before the line there is only the point it all came from
    if (n < ids.length - 1) await page.getByRole('button', { name: 'Next' }).click();
  }
  expect(seen.size).toBe(17);
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});

// The figure's own claims, checked on the line it is drawn from.
test('the present: symmetric nested loops that cross once between levels, Mind a third smaller than it was', async ({ page }) => {
  await page.goto(URL + '#present');
  const g = await page.evaluate(() => { const l = ontograph.line(), n = l.x.length, { R } = ontograph.sizes; let mirror = 0; for (let i = 0; i < n; i++) if (Math.abs(l.x[i]) < 3) mirror = Math.max(mirror, Math.hypot(l.x[i] + l.x[n - 1 - i], l.y[i] - l.y[n - 1 - i]));
    const wide = [1, 2, 3, 4].map(k => Math.max(...l.x.filter((x, i) => l.K[i] > k - 1 && l.K[i] < k).map(Math.abs))); return { mirror, wide, R, nodes: ontograph.screen().nodes }; });
  expect(g.mirror).toBeLessThan(.001);
  for (let k = 1; k < 4; k++) expect(g.wide[k]).toBeLessThan(g.wide[k - 1]);
  expect(g.R[4]).toBeCloseTo(.37 * 2 / 3, 2);
  expect(g.nodes.map(n => n.j)).toEqual([0, 1, 2, 3]);
  for (const n of g.nodes) expect(Math.abs(n.x - g.nodes[0].x)).toBeLessThan(2);
});

test('each new loop is zoomed into and brought upright, with the last one running off the frame', async ({ page }) => {
  await moving(page);
  for (const [id, k, from] of [['matter', 2, 'energy'], ['life', 3, 'matter'], ['mind', 4, 'life']]) {
    const s = await at(page, id, 17, from), K = await page.evaluate(() => ontograph.line().K), node = s.nodes.find(n => n.j === k - 1);
    const loop = s.x.map((x, i) => [x, s.y[i]]).filter((_, i) => K[i] > k - 1 && K[i] < k), outer = s.x.map((x, i) => [x, s.y[i], s.a[i]]).filter((_, i) => K[i] > k - 2 && K[i] < k - 1);
    expect(node, id).toBeTruthy(); expect(Math.abs(node.x - s.cx)).toBeLessThan(3);
    expect(node.y, id).toBeGreaterThan(Math.max(...loop.filter(p => Math.abs(p[0] - node.x) > 12).map(p => p[1])));   // the crossing is the lowest point
    expect((Math.max(...loop.map(p => p[0])) - Math.min(...loop.map(p => p[0]))) / 2 / s.U, id).toBeGreaterThan(.8);     // and the loop fills the frame
    const inside = p => p[0] > 0 && p[0] < 1280 && p[1] > 0 && p[1] < 482 && p[2] > .3; expect(outer.some(inside), id).toBe(true); expect(outer.every(inside), id).toBe(false);
  }
});

test('every loop of Mind is a loop of the one line: nothing comes loose', async ({ page }) => {
  await moving(page);
  for (const [id, from, times] of [['here', 'inheritance', [8, 14, 22, 28]], ['six-realms', 'here', [5, 11, 17]], ['hell', 'six-realms', [6, 10, 14, 22, 29, 36, 45]], ['suffering', 'hell', [4, 14, 26]], ['heaven', 'meditation', [4, 14, 24, 40, 52]], ['shikantaza', 'sitting', [5, 10, 40]]]) {
    let last = 0; for (const t of times) {
      const s = last ? await page.evaluate(d => { ontograph.advance(d, 30); return ontograph.screen(); }, t - last) : await at(page, id, t, from); last = t;
      let gap = 0, cut = 0; for (let i = 1; i < s.x.length; i++) { const seen = p => s.x[p] > 0 && s.x[p] < 1280 && s.y[p] > 0 && s.y[p] < 460; if (seen(i) && seen(i - 1)) { gap = Math.max(gap, Math.hypot(s.x[i] - s.x[i - 1], s.y[i] - s.y[i - 1])); if (!(s.a[i] >= 0)) cut++; } }
      expect(gap, `${id} at ${t}`).toBeLessThan(80); expect(cut).toBe(0);
    }
  }
});

test('trouble starts in Mind and comes out one level at a time', async ({ page }) => {
  await moving(page);
  const stir = () => page.evaluate(() => { const l = ontograph.line(), n = l.x.length; return [3, 2, 1].map(k => { let m = 0; for (let i = 0; i < n / 2; i++) if (l.K[i] > k - 1 + .2 && l.K[i] < k - .2) m = Math.max(m, Math.hypot(l.x[i] + l.x[n - 1 - i], l.y[i] - l.y[n - 1 - i]) / ontograph.sizes.R[k]); return m > .02; }); });   // life, matter, energy
  await at(page, 'suffering', 6, 'hell'); expect(await stir()).toEqual([false, false, false]);
  await page.evaluate(() => ontograph.advance(6.5, 30)); expect(await stir()).toEqual([true, false, false]);
  await page.evaluate(() => ontograph.advance(4, 30)); expect(await stir()).toEqual([true, true, false]);
  await page.evaluate(() => ontograph.advance(5, 30)); expect(await stir()).toEqual([true, true, true]);
  await page.evaluate(() => { ontograph.go(ontograph.steps.indexOf('meditation')); ontograph.advance(5, 30); }); expect(await stir()).toEqual([false, false, false]);
});

test('zazen: the line is drawn level, turns white, and closes in one brush circle', async ({ page }) => {
  await moving(page);
  const flat = await at(page, 'zazen', 41, 'heaven'), on = flat.x.map((x, i) => i).filter(i => flat.x[i] > 0 && flat.x[i] < 1280);
  expect(Math.max(...on.map(i => flat.y[i])) - Math.min(...on.map(i => flat.y[i]))).toBeLessThan(8);
  for (const c of ['r', 'g', 'b']) expect(Math.min(...on.map(i => flat[c][i]))).toBeGreaterThan(.95);
  const ring = await page.evaluate(() => { ontograph.advance(6, 30); return ontograph.screen(); }), r = ring.x.map((x, i) => Math.hypot(x - ring.cx, ring.y[i] - ring.cy));
  expect(Math.max(...r) / Math.min(...r)).toBeLessThan(1.12); expect(Math.hypot(ring.x[0] - ring.x[ring.x.length - 1], ring.y[0] - ring.y[ring.y.length - 1])).toBeLessThan(Math.max(...r) * .5);
  await expect(page.locator('h1')).toContainText('The limitless whole');
  const gone = await page.evaluate(() => { ontograph.advance(7, 30); const s = ontograph.screen(); return s.x.filter((x, i) => x > 0 && x < innerWidth && s.y[i] > 0 && s.y[i] < innerHeight).length; });
  expect(gone, 'it opens until it has gone past').toBe(0);
});

test('the figure stands as a double helix that fits the one who sits in it', async ({ page }) => {
  await page.goto(URL + '#sitting');
  const s = await page.evaluate(() => { const s = ontograph.screen(), l = ontograph.line(); return { ...s, line: l }; }), y = j => s.nodes.find(n => n.j === j).y;
  expect(s.nodes.map(n => n.j)).toEqual([0, 1, 2, 3]);
  const seat = y(0), head = seat - s.cam.m, up = j => (seat - y(j)) / (seat - head);
  expect(up(1)).toBeGreaterThan(.22); expect(up(1)).toBeLessThan(.35);                    // matter crosses at the belly
  expect(up(2)).toBeGreaterThan(.48); expect(up(2)).toBeLessThan(.62);                    // life at the chest
  expect(up(3)).toBeGreaterThan(.74); expect(up(3)).toBeLessThan(.86);                    // mind at the throat, so the head is inside its loop
  const loop = s.line.y.filter((_, i) => s.line.K[i] > 3); expect(Math.max(...loop)).toBeGreaterThan(1.17); expect(Math.min(...loop)).toBeLessThan(.86);
  const on = s.x.map((x, i) => i).filter(i => s.x[i] > 0 && s.x[i] < 1280 && s.a[i] > .3); expect(s.x[on[0]]).toBeGreaterThan(1150); expect(s.x[on[on.length - 1]]).toBeLessThan(130);   // in from the right, out to the left
});

test('at the last the figure stands in the golden ratio', async ({ page }) => {
  await moving(page);
  await at(page, 'shikantaza', 28.5, 'sitting');
  const wide = await page.evaluate(() => { ontograph.state.t = 27 + 24; ontograph.advance(.02); const l = ontograph.line(), r = j => { let b = 0; l.K.forEach((k, i) => { if (i < l.K.length / 2 && Math.abs(k - j) < Math.abs(l.K[b] - j)) b = i; }); return Math.hypot(l.x[b], l.y[b] - .45); }; return [0, 1, 2, 3].map(r); });   // looking straight down on it
  for (let k = 1; k < 4; k++) expect(wide[k - 1] / wide[k]).toBeCloseTo((1 + Math.sqrt(5)) / 2, 0);
});

// The chart of the universe beside the figure.
test('the chart is to scale: measured expansion, dates in order, four and a half billion years from Earth to mind', async ({ page }) => {
  await page.goto(URL + '#present');
  const u = await page.evaluate(() => { const { AGE, expansion, events } = ontograph.universe; return { AGE, a: [0, .00038, .92, 5.9, AGE].map(expansion), t: Object.fromEntries(events.map(e => [e.id, e.t])), order: events.map(e => e.t) }; });
  expect(u.a[0]).toBe(0); expect(u.a[4]).toBeCloseTo(1, 2);
  expect(1 / u.a[2] - 1).toBeGreaterThan(5.7); expect(1 / u.a[2] - 1).toBeLessThan(6.5);   // redshift 6 or so at 920 million years
  expect(u.a[3]).toBeCloseTo(.5, 1);                                                       // half its present size at 5.9 billion years
  expect(u.order).toEqual([...u.order].sort((a, b) => a - b));
  expect(u.t.mind - u.t.earth).toBeCloseTo(4.54, 2); expect((u.AGE - u.t.mind) * 1e9).toBeCloseTo(300000, -3);
  await expect(page.locator('#labels .age')).toHaveText('13.8 billion years');
});

test('the chart runs ahead of the figure: Earth as life begins, and mind at the very end', async ({ page }) => {
  await moving(page);
  const look = (n, sec) => page.evaluate(([n, sec]) => { if (n !== ontograph.state.step) ontograph.go(n); ontograph.advance(sec); const { events, age } = ontograph.universe; return { age: age(), lit: events.filter((e, k) => ontograph.state.ev[k] > 0).map(e => e.id) }; }, [n, sec]);
  expect((await look(1, 6)).age).toBeLessThan(1e-12);
  const energy = await look(2, 10); expect(energy.age).toBeLessThan(.00038); expect(energy.lit).toEqual(['bang']);
  expect((await look(3, 6)).lit).toEqual(['bang', 'matter', 'stars', 'planets']);
  expect((await look(3, 5)).lit).not.toContain('earth');
  const earth = await look(4, 1); expect(earth.age).toBeCloseTo(9.25, 1); expect(earth.lit).toContain('earth'); expect(earth.lit).not.toContain('life');
  const life = await look(4, 8); expect(life.lit).toContain('life'); expect(life.age).toBeLessThan(10.5);
  expect((await look(5, 2)).lit).not.toContain('mind');
  const mind = await look(5, 7); expect(mind.lit).toEqual(['bang', 'matter', 'stars', 'planets', 'earth', 'life', 'oxygen', 'cells', 'brains', 'mind', 'now']);
});

test('the Big Bang is a single flash that clears, and none at all where motion is reduced', async ({ page }) => {
  await page.goto(URL + '#big-bang');
  await expect(page.locator('#flash')).toHaveCSS('opacity', '0');
  await moving(page);
  const seen = await page.evaluate(() => { ontograph.go(1); const f = document.getElementById('flash'), out = []; for (let k = 0; k < 180; k++) { ontograph.advance(.04, 50); out.push(getComputedStyle(f).backgroundColor === 'rgb(255, 255, 255)' ? +f.style.opacity : 0); } return out; });
  expect(Math.max(...seen)).toBe(1);
  expect(seen.filter((v, k) => k && v > .1 && seen[k - 1] <= .1)).toHaveLength(1);
  expect(seen[seen.length - 1]).toBe(0);
});

test('hurrying through the steps leaves the line as it should be', async ({ page }) => {
  await moving(page);
  const far = await page.evaluate(() => {
    const ids = ontograph.steps, calm = {}; for (const k of ['present', 'meditation', 'sitting']) { ontograph.go(ids.indexOf(k), true); ontograph.advance(0); calm[k] = ontograph.line(); }
    const out = {}; ontograph.go(0); for (let n = 1; n < ids.length; n++) { ontograph.go(n); ontograph.advance(.4); if (calm[ids[n]]) { ontograph.advance(12, 30); const l = ontograph.line(), c = calm[ids[n]]; out[ids[n]] = l.x.length === c.x.length ? Math.max(...l.x.map((x, i) => Math.abs(x) < 3 ? Math.hypot(x - c.x[i], l.y[i] - c.y[i]) : 0)) : 'length'; } } return out;
  });
  for (const k of ['present', 'meditation', 'sitting']) expect(far[k], k).toBeLessThan(.001);
});

for (const [width, height] of [[360, 640], [390, 844], [640, 780], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1920, 1080]]) test(`the chart stands clear of the figure at ${width} by ${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  for (const id of ['present', 'life']) {
    await page.goto(URL + '#' + id);
    const r = await page.evaluate(() => { const s = ontograph.screen(), K = ontograph.line().K, pts = s.x.map((x, i) => [x, s.y[i], s.a[i]]).filter((p, i) => p[2] > .3 && K[i] > 0), box = [...document.querySelectorAll('#labels .on.ev, #labels .on.age')].map(e => e.getBoundingClientRect()), names = [...document.querySelectorAll('#labels .on.ev')].map(e => e.getBoundingClientRect()).filter(b => b.height < 40 && b.width > b.height).sort((a, b) => a.top - b.top);
      return { n: names.length, left: Math.min(...box.map(b => b.left)), foul: box.filter(b => pts.some(([x, y]) => x > b.left && x < b.right && y > b.top && y < b.bottom)).length, close: Math.min(...names.slice(1).map((b, i) => (b.top + b.bottom - names[i].top - names[i].bottom) / 2)) }; });
    expect(r.n, id).toBeGreaterThanOrEqual(id === 'present' ? 8 : 6); expect(r.left).toBeGreaterThanOrEqual(0); expect(r.foul, id).toBe(0); expect(r.close).toBeGreaterThan(9);
  }
});

test('motion runs through every step and back to the cover', async ({ page }) => {
  await moving(page);
  const bad = await page.evaluate(() => { const bad = []; for (let n = 1; n < ontograph.steps.length; n++) { ontograph.go(n); for (let k = 0; k < 12; k++) { ontograph.advance(4.6, 12); const s = ontograph.screen(); if ([...s.x, ...s.y, ...s.a].some(v => !Number.isFinite(v))) bad.push(ontograph.steps[n]); } } ontograph.go(0); ontograph.advance(5, 30); return [...bad, ontograph.state.step]; });
  expect(bad).toEqual([0]);
});

test('keys, taps and play', async ({ page }) => {
  await page.goto(URL + '#mind');
  await page.keyboard.press('ArrowRight'); await expect(page).toHaveURL(/#present$/);
  await page.keyboard.press('ArrowLeft'); await expect(page).toHaveURL(/#mind$/);
  await page.locator('#stage').click({ position: { x: 700, y: 200 } }); await expect(page).toHaveURL(/#present$/);
  await moving(page);
  const steps = await page.evaluate(() => { document.getElementById('bPlay').click(); const seen = []; for (let k = 0; k < 120 && seen.length < 17; k++) { ontograph.advance(5, 10); const n = ontograph.state.step; if (seen[seen.length - 1] !== n) seen.push(n); } return seen; });
  expect(steps[steps.length - 1]).toBe(17);
});

const tight = page => page.evaluate(() => { const c = document.getElementById('cap'), b = document.getElementById('ctl').getBoundingClientRect(); return { text: Math.max(0, ...[...c.querySelectorAll('h1,p,button')].map(e => e.getBoundingClientRect().bottom)) - b.top, wide: document.documentElement.scrollWidth - innerWidth, low: b.bottom - innerHeight }; });
for (const [width, height] of [[360, 640], [844, 390], [1280, 720], [1920, 1080]]) for (const wide of [false, true]) test(`words and controls fit ${width} by ${height}${wide ? ' in a wide fallback font' : ''}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await page.goto(URL);
  if (wide) await page.addStyleTag({ content: ':root{--text:"DejaVu Sans",Verdana,sans-serif!important}#cap{letter-spacing:.03em}' });
  const ids = await page.evaluate(() => ontograph.steps);
  for (let n = 0; n < ids.length; n++) {
    await page.evaluate(n => ontograph.go(n), n);
    const over = await tight(page); expect(over.text, ids[n]).toBeLessThanOrEqual(1); expect(over.wide).toBeLessThanOrEqual(0); expect(over.low).toBeLessThanOrEqual(0);
  }
});
