// The model is in units of the radius of a full turn. y points down, +z away.
// Only the two leads and the short bends at their ends leave the cylinder.
const Thread = (() => {
  'use strict';
  const tau = 2 * Math.PI, pitch = 1.07, lens = 2.08;
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a,b,x) => a + (b-a)*x;
  function ease(t) {
    const u = clamp(t);
    return u*u*(3-2*u);
  }
  // Slow the advance slightly opposite the foot of each turn. The pitch stays
  // strictly positive even there. No two points on the wire share a depth.
  const depth = (n,u) => pitch * (n + ((n===0 && u<.5) ? .63 : 1) *
      (u - .5 + .40*Math.sin(tau*u)/tau));
  const scaleAt = z => lens / (lens+z);
  const radius = n => scaleAt(n*pitch);

  // Projection of one complete turn, with optional entry and exit tangencies.
  function turn(n,u,exit) {
    const z = depth(n,u), s = scaleAt(z);
    const x = -Math.sin(tau*u)*s;
    let y = Math.cos(tau*u)*s;
    const b = .199;
    // Hermite end corrections let the two tails cross in the frontal view.
    if ((n===0 && u<b) || u>1-b) {
      const start = u<b, t = (start ? u : 1-u)/b, dir = start ? 1 : -1;
      const s0 = scaleAt(depth(n,start?0:1));
      const dy = -dir*(start ? .882 : 1.4)*pitch*s0*s0/lens;
      const reach = (.53+.60*radius(n)-s0)*(1+2*t);
      const tangent = (-(start ? .66 : 1.09)*tau*s0 - dy)*b*t;
      y += (start ? 1 : exit) * (reach+tangent)*(1-t)*(1-t);
    }
    return {x,y,z};
  }

  // All interim forms grow from the outgoing strand. Fractional counts
  // deform a section of the live curve instead of cross-fading two rings.
  function build(state, resolution=224) {
    const {folds, extra, petals, knot, pull, time} = state;
    const nodes = [];
    const add = (x,y,z,id,gap=false) => nodes.push({x,y,z,id,gap});
    let foot = turn(0,0,1);
    function lead(inward) {
      const dir = inward ? 1 : -1;
      for (let j=inward ? 0 : 1; j<=150; j++) {
        const t = (inward ? 150-j : j)/150;
        const distance = 2.8*t + 11*t*t*t;
        const bow = .28 + .89*Math.max(0,1.13-foot.y);
        const y = foot.y + bow*(1-Math.exp(-(inward ? .66 : 1.09)*distance/bow));

        const z = foot.z - dir*.226*(1-Math.exp(-distance*(inward ? .74 : 1.05)/scaleAt(foot.z)));
        add(dir*distance,y,z,inward?-1:10);
      }
    }
    lead(true);
    const inEnd = nodes.length-1;
    const count = Math.ceil(folds);
    for (let i=0; i<count; i++) {
      const grown = clamp(folds-i), begin = foot;
      const base = turn(i,0,0);
      const exit = i===count-1 ? 1-clamp(extra*1.4) : 1-clamp(folds-i-1);
      for (let j=1; j<=resolution; j++) {
        const u = j/resolution, dest = turn(i,u,exit);
        const y = mix(begin.y,dest.y+(begin.y-base.y)*(1-ease(u/.19)),grown);
        add(dest.x*grown,y,mix(begin.z,dest.z,grown),i);
      }
      foot = nodes[nodes.length-1];
    }
    const join = nodes.length-1;
    if (extra>0) {
      const begin = foot;
      const n = Math.ceil(extra);
      for (let i=0; i<n; i++) {
        const grown=clamp(extra-i), start=foot;
        const r0 = .234 / (1+.61*i);
        const tight = .185 - .009*Math.min(10,i) + .017*Math.sin(i*2.8);
        const r = mix(mix(r0,.244,petals),tight,knot);
        const end = i===n-1 ? 1 : 1-clamp(extra-i-1);
        for (let j=1; j<=resolution; j++) {
          const u = j/resolution, a = u*tau;
          const phase = (i+u)*2.4 + .32*time;
          const wave = 1 + petals*.215*Math.cos(6*a)
                       + knot*(.24*Math.sin(3*a+phase)+.12*Math.cos(5*a-phase));
          const theta = a + knot*.64*Math.sin(2*a+phase);
          const dr = r*wave;
          const dx = knot*.055*Math.sin(phase+1.3) * Math.sin(a/2)**2;
          const dy = knot*.050*Math.sin(phase*1.75) * Math.sin(a/2)**2;
          const raise = 1-ease(u/.2);
          let x = -Math.sin(theta)*dr + dx;
          let y = Math.cos(theta)*dr + dy;
          // Join the folded part to Mind and to the outgoing tail.
          if(i===0) {
            const origin = r*(1+.215*petals+
              knot*(.24*Math.sin(.32*time)+.12*Math.cos(.32*time)));
            y += (begin.y-origin)*raise;
          } else y = mix(y,start.y,raise);
          x = mix(start.x,x,1-raise);
          x *= 1-end*ease((u-.86)/.14);
          y = mix(y,begin.y,end*ease((u-.78)/.22));
          const tighten = 1-.23*pull*ease(u/.2)*(1-ease((u-.78)/.22));
          x*=tighten;
          y*=tighten;
          const cut = i===n-1 ? pull : 0;
          const h = (u-.5)*6;
          const release = cut*(1-ease((Math.abs(h)-.28)/1.07));
          x = mix(x,.13*Math.sign(h)+.018*h,release);
          y = mix(y,-.27+.08*Math.abs(h),release);
          const gap = cut>0 && Math.abs(h)<cut*.24;
          add(mix(start.x,x,grown),mix(start.y,y,grown),
              start.z + grown*u*.16,4+i,gap);
        }
        foot=nodes[nodes.length-1];
      }
    }
    const outStart = nodes.length-1;
    lead(false);
    // The folds were choreographed in the first view. Lift them into world
    // space once. All cameras below take the same coordinates as input.
    for (const p of nodes) {
      const s=scaleAt(p.z);
      p.x/=s;
      p.y/=s;
    }
    return {nodes,inEnd,outStart,join,resolution};
  }

  // Rotate around the x axis. Pull the camera back as we turn, ending
  // in an orthographic elevation. x,y,z in world space never change.
  function camera(angle) {
    const a = angle*Math.PI/180, co = Math.cos(a), si = Math.sin(a);
    const pivot = 1.5*pitch;
    const k = co*co/(lens+pivot);
    const size = 1-k*pivot*co;
    return function project(X,Y,z) {
      const Z=z-pivot;
      const d = co*Z - si*Y;
      const scale = size/(1+k*d);
      return {x:X*scale, y:(Y*co+Z*si)*scale, d, scale};
    };
  }
  function screen(model,state,w,h) {
    const project=camera(state.angle), {nodes,inEnd,outStart}=model;
    const path=nodes.map(p => ({...p,...project(p.x,p.y,p.z)}));
    let top=Infinity, bottom=-Infinity, side=0;
    for (let j=inEnd;j<=outStart;j++) {
      const p=path[j];
      top=Math.min(top,p.y);
      bottom=Math.max(bottom,p.y);
      side=Math.max(side,Math.abs(p.x));
    }
    // Keep the frontal composition steady while the inner folds change.
    const b = ease(state.angle/26);
    top=mix(-1.01,top,b);
    bottom=mix(1.17,bottom,b);
    side=mix(1.02,side,b);
    const reserve=state.labels*clamp(2.25-1.65*w/h)*Math.min(62,w*.17);
    const factor=Math.min(.812*h/(bottom-top),.425*(w-reserve)/side)*state.zoom;
    const cx=(w-reserve)*.5, cy=h*mix(.453,.50,b)-factor*(top+bottom)*.5/state.zoom;
    let length=0, first=0;
    for (let j=0;j<path.length;j++) {
      const p=path[j];
      p.x=cx+p.x*factor;
      p.y=cy+p.y*factor;
      if(j) length+=Math.hypot(p.x-path[j-1].x,p.y-path[j-1].y);
      p.l=length;
      if(j===inEnd) first=length;
    }
    for(const p of path) p.l-=first;
    return {...model,path,factor,cx,cy};
  }
  return {ease,mix,clamp,build,camera,screen};
})();
