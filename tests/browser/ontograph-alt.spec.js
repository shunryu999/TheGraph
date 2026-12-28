const { test, expect } = require('@playwright/test');

const base = '/prototypes/ontograph-alt/';

test('mirrored folds make a single double helix with an upper right entry and upper left exit', async ({ page }) => {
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
          dir * (side.path[i].y - side.path[i-1].y) < 0;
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
      facing:[0,1,2,3].map(i=>Math.sign(side.path[inEnd+i*resolution].d)),
      mindAbove:side.path[join].y<side.path[inEnd].y,
      depthError:Math.max(...nodes.slice(inEnd,outStart+1).map((p,j)=>Math.abs(p.y-side.path[inEnd+j].d))),
      flowsLeft: front.path[0].x > 1280 && front.path.at(-1).x < 0,
      through: [[1280,720],[1920,824],[375,475]].every(([w,h])=>{
        const {path}=Thread.screen(model,{...state,angle:90},w,h);
        const first=path.find(p=>p.x<=w),last=path.findLast(p=>p.x>=0);
        return path[0].x>w && path.at(-1).x<0 && first.x>.9*w && last.x<.1*w &&
          [first,last].every(p=>p.y>0 && p.y<h*.25);
      }),
      crosses: Math.hypot(a.x - b.x, a.y - b.y) < 1e-9 && entry.z < exit.z,
    };
  });
  expect(result.ordered).toBe(true);
  expect(result.depthError).toBeLessThan(1e-8);
  expect(result.mindAbove).toBe(true);
  expect(result.facing).toEqual([1,-1,1,-1]);
  expect(result.crosses).toBe(true);
  expect(result.flowsLeft).toBe(true);
  expect(result.through).toBe(true);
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
      beginning: sample(12, 8), ripple: sample(12, 13), end: sample(12, 27),
      sequence: [13,17,21,26].map(t=>sample(12,t).fray.map(v=>v>0)),
      breaths: [0, 2.6, 6.5, 9.1, 13, 15.6, 19.5].map(t => sample(15, t))
    };
  });
  expect(result.ripple.fray[3]).toBeGreaterThan(0);
  expect(result.ripple.fray[0]).toBe(0);
  expect(result.end.fray.every(k => k > 0)).toBe(true);
  expect(result.end.zoom).toBeLessThan(result.beginning.zoom);
  expect(result.sequence).toEqual([
    [false,false,false,true],[false,false,true,true],
    [false,true,true,true],[true,true,true,true]
  ]);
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

test('the camera follows the inner fold and returns to the whole', async ({ page }) => {
  await page.goto(base);
  const result = await page.evaluate(() => {
    const states = Lesson.cues.map(({ move }, i) => Lesson.evaluate(i,move,8));
    const bounds = [];
    for(const [w,h] of [[1280,720],[390,475],[320,236]]) {
      for(let i=2;i<=4;i++) {
        const s=states[i], g=Thread.screen(Thread.build(s),s,w,h);
        const crop=p=>p.x<0||p.x>w||p.y<0||p.y>h;
        const active=g.path.filter(p=>p.id===i-1);
        const previous=g.path.filter(p=>p.id===i-2);
        bounds.push([active.every(p=>!crop(p)),previous.some(crop),previous.some(p=>!crop(p))]);
      }
    }
    return {
      bounds, sizes:states.slice(1,5).map(s=>s.folds),
      mind:Thread.radius(3), present:states[5].zoom, seat:states[6].seat,
      bubbles:states[7].bubbles, heart:states[8].letter,
      last:[states.at(-1).angle,states.at(-1).folds,states.at(-1).extra],
      titles:Lesson.cues.map(c=>c.title),
    };
  });
  expect(result.bounds.every(row=>row.every(Boolean))).toBe(true);
  expect(result.sizes).toEqual([1,2,3,4]);
  expect(result.mind).toBeCloseTo((2/3)/(1+.215*3+.112*9),8);
  expect(result.present).toBe(1);
  expect([result.seat,result.bubbles,result.heart]).toEqual([1,1,1]);
  expect(result.last).toEqual([0,4,0]);
  expect(result.titles[5]).toBe('Ontographic Present');
  expect(result.titles.slice(9,13)).toEqual(['A Tour of Hell','A Tour of Heaven','The god realm','Suffering']);
  expect(result.titles).not.toContain('The breaking point');
});

test('the two tours reverse through their own geometry before the tremor', async ({ page }) => {
  await page.goto(base);
  const view = await page.evaluate(() => {
    const at=(step,t)=>Lesson.evaluate(step-1,t,17);
    const hell=[5,14,24].map(t=>at(10,t).zoom);
    const first=Mind.field(2,24);
    Mind.field(2,27);
    const heaven=[6,14,21,29,37].map(t=>at(11,t));
    return {
      hell, crowded:first.length, collisions:first.some(b=>b.hit>.14),
      reversible:JSON.stringify(first)===JSON.stringify(Mind.field(2,24)),
      reset:heaven[0].zoom,
      stone:heaven[1].stone, gold:heaven[2].gold, gem:heaven[3].gem, spiral:heaven[4].spiral,
      pause:at(12,3).zoom-heaven.at(-1).zoom,
      retreat:at(12,11.5).zoom<at(12,4).zoom,
      continuity:at(12,11.5).zoom-at(13,0).zoom,
      present:at(13,8).zoom,
      tremor:at(13,10).red
    };
  });
  expect(view.hell[0]).toBeLessThan(view.hell[1]);
  expect(view.hell[1]).toBeLessThan(view.hell[2]);
  expect(view.crowded).toBeGreaterThan(3);
  expect(view.crowded).toBeLessThanOrEqual(7);
  expect(view.collisions && view.reversible).toBe(true);
  expect([view.reset,view.stone,view.gold,view.gem,view.spiral]).toEqual([1,1,1,1,1]);
  expect(view.pause).toBeCloseTo(0);
  expect(view.retreat).toBe(true);
  expect(view.continuity).toBeCloseTo(0);
  expect(view.present).toBe(1);
  expect(view.tremor).toBeGreaterThan(0);
});

test('a fold replaces a span of the parent and guides the current back onto that parent', async ({page}) => {
  await page.goto(base);
  const frames=await page.evaluate(()=>{
    function at(step,seconds) {
      const s=Lesson.evaluate(step-1,seconds,17);
      const g=Thread.screen(Thread.build(s),s,1024,640);
      const original=g.path.slice(), root=g.path[g.join];
      const left=g.path[g.outStart],right=g.path[g.inEnd];
      const radius=Thread.radius(3)*g.factor;
      Mind.fold(g,s);
      const current=new Set(g.path);
      const phases=[],surface=new Set();
      let continuous=true, levels=true;
      for(let i=1;i<g.path.length;i++){
        const p=g.path[i],q=g.path[i-1];
        if(p.weight>.1 && p.skin)surface.add(p.skin);
        const depth=(p.level||0)-(q.level||0);
        if(depth)phases.push(p.level||0);
        levels &&= Math.abs(depth)<=1;
        if(!p.level && !q.level)continue;
        const d=Math.hypot(p.x-q.x,p.y-q.y);
        continuous &&= d<radius*.10 && Math.abs(p.l-q.l-d)<1e-5;
      }
      return {phases, surface:[...surface], continuous,levels,
        replaced:original.filter(p=>!current.has(p)).length,
        rootPresent:current.has(root),
        leads:g.path[g.inEnd]===right && g.path[g.outStart]===left,
        unchanged:original.length===g.path.length && original.every((p,i)=>p===g.path[i])};
    }
    return [[8,7],[10,4],[10,10],[10,19],[10,25],[11,11],[11,15],[11,20.8],
      [11,28.5],[13,12],[13,18],[11,6],[13,8],[9,4.6]].map(([i,t])=>at(i,t));
  });
  for(const f of frames.slice(0,11)) {
    expect(f.continuous && f.levels && f.leads).toBe(true);
    expect(f.replaced).toBeGreaterThan(0);
    expect(f.phases[0]).toBe(1);
    expect(f.phases.at(-1)).toBe(0);
  }
  expect(frames[2].rootPresent).toBe(false);
  expect(frames[3].phases).toEqual([1,2,1,0]);
  expect(frames[4].phases).toContain(3);
  expect(frames[5].surface).toEqual([]);
  expect(frames[6].surface).toEqual([1]);
  expect(frames[7].surface).toEqual([1,2]);
  expect(frames[8].surface).toEqual([1,2,3]);
  expect(frames[8].phases).toEqual([1,2,3,2,1,0]);
  expect(frames[8].rootPresent).toBe(false);
  expect(frames.slice(11).every(f=>f.unchanged)).toBe(true);
});

test('a teacher can scrub through the long steps and their timed captions', async ({ page }) => {
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'?step=hell');
  const time = page.getByRole('slider',{name:'Seconds into this step'});
  await expect(time).toHaveValue('27');
  await expect(page.locator('#line')).toContainText('Without help');
  await time.press('Home');
  await expect(page.locator('#line')).toContainText('out of control');
  await time.press('End');
  await page.locator('#next').click();
  await expect(time).toHaveValue('37');
  await time.fill('14');
  await expect(page.locator('#angle')).toHaveText('14.0s');
  await page.locator('#next').click();
  await expect(page.locator('#line')).toContainText('Not a home.');
  expect(errors).toEqual([]);
});

test('one step at a time, teaching notes, clean projection and the turn', async ({ page }) => {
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
  await page.getByRole('dialog').getByRole('button', {name:/Meditation/}).click();
  await expect(page.locator('#number')).toHaveText('15');
  await expect(page.locator('#line')).toContainText('Take an image');
  await expect(page.locator('#stage img')).toHaveCount(0);
  await expect(page.getByRole('slider')).toHaveCount(0);
  await page.locator('#next').click();
  await expect(page.locator('#title')).toContainText('Zazen');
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
  await expect(page.locator('#line')).toContainText('Up to Mind');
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
