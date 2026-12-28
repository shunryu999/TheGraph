// One oriented centreline. Positive z goes into the page. A unit of t
// spans one colour, from one crossing to the next in elevation.
const Thread = (() => {
  'use strict';
  const tau=2*Math.PI, pitch=1.32;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function ease(t) {
    const u=clamp(t);
    return u*u*(3-2*u);
  }

  // A gently graded perspective lens. The four half-widths are all one
  // in elevation. From the front each successive turn looks smaller.
  function perspective(z) {
    const t=z/pitch-.5;
    return 1/(1+.215*t+.112*t*t);
  }
  const radius=i=>perspective((i+.5)*pitch)*(i===3?2/3:1);
  function scaleAt(z) {
    const t=z/pitch;
    const i=Math.max(0,Math.min(3,Math.floor(t)));
    const r=radius(i);
    const near=i ? 1-ease(.5+(t-i)/.46) : 0;
    const far=i<3 ? ease(.5-(i+1-t)/.46) : 0;
    return r+near*(radius(i-1)-r)+far*(radius(i+1)-r);
  }

  function arm(i,u,sign,folds) {
    const t=i+u, a=Math.PI*t;
    const next=clamp(folds-i-1), grows=clamp(folds-i);
    // Ease the change of apparent radius into the two adjacent arcs.
    const before=i ? 1-ease(.66+u/.33) : 0;
    const after=next*ease(.66-(1-u)/.33);
    let r=radius(i);
    if(before) r+=before*(radius(i-1)-r);
    if(after) r+=after*(radius(i+1)-r);
    let x=-sign*r*Math.sin(a);
    let y=r*Math.cos(a);
    if(!i)y+=.095*(1-clamp(u/.102))**2;
    // The two arms have different depths at every apparent crossing.
    // At the last bend depth eases to a stop so the return is tangent.
    const q=clamp((u-.58)/.42), turn=(1-next)*ease(q);
    const sep=.040*Math.cos(a)**2*(1-turn);
    let z=pitch*(t-(1-turn)*.042*Math.sin(tau*u)+(1-next)*(1-u)*q*q-sign*sep);
    if(grows<1) {
      const start=(i%2?-1:1)*mix(radius(i-1),radius(i),grows*ease(.66));
      x*=grows;
      y=mix(start,y,grows);
      z=mix((i-sign*.040*grows)*pitch,z,grows);
    }
    return {x,y,z,id:i,phase:i-before+after,arm:sign};
  }

  // Further involutions all belong to Mind. Both ends of the disturbance
  // meet at the bight, so the reverse motion can pay the same line back out.
  function inside(s,origin,resolution) {
    const {extra,knot,time}=s;
    const nodes=[];
    const n=Math.ceil(extra);
    let start=origin;
    for(let i=0;i<n;i++) {
      const grown=clamp(extra-i);
      const r0=.18/(1+.63*i);
      const r=mix(r0,.134-.005*i+.013*Math.sin(i*2.8),knot);
      const end=1-clamp(extra-i-1);
      for(let j=1;j<=resolution;j++) {
        const u=j/resolution,a=u*tau;
        const phase=(i+u)*2.4+.39*time;
        const wave=1
          +knot*(.27*Math.sin(3*a+phase)+.14*Math.cos(5*a-phase));
        const theta=a+knot*.77*Math.sin(2*a+phase);
        const dr=r*wave;
        let x=-Math.sin(theta)*dr+knot*.042*Math.sin(phase+1.3)*Math.sin(a/2)**2;
        let y=Math.cos(theta)*dr+knot*.038*Math.sin(phase*1.75)*Math.sin(a/2)**2;
        const rise=1-ease(u/.16), fall=end*ease((u-.84)/.16);
        x=mix(x,start.x,rise);
        y=mix(y,start.y,rise);
        x=mix(x,origin.x,fall);
        y=mix(y,origin.y,fall);
        nodes.push({x:mix(start.x,x,grown),y:j===resolution && i===n-1 ? origin.y : mix(start.y,y,grown),z:origin.z,
          id:i+4,phase:3,arm:0});
      }
      start=nodes.at(-1);
    }
    return nodes;
  }

  // Delay the wave by distance from Mind. Use the same displacement on
  // coincident end points, including the two ends of the open leads.
  function disturb(p,s) {
    // Each phase responds for one quarter of the propagation time.
    const k=s.knot*ease(s.ripple*4-(3-p.phase));
    p.strain=k;
    if(!k)return;
    const a=Math.atan2(p.y,p.x), b=s.time*1.37-p.phase*1.78;
    const r=Math.hypot(p.x,p.y);
    const wave=(.063*Math.sin(3*a+b)+.046*Math.cos(5*a-b*.87)+
      .026*Math.sin(9*a+b*1.45)+.012*Math.sin(17*a-b)+.009*Math.sin(23*a+9*b))*k*(.68+.32*clamp(r));
    p.x+=wave*Math.cos(a)+k*(.073*Math.sin(b*.84)+.06*p.y);
    p.y+=wave*Math.sin(a)+k*(.047*Math.cos(b*1.3)-.074*p.x);
    p.fray=k*(.44+.56*Math.sin(4*a+b)**2)*(.5+.5*r);
  }

  function build(state,resolution=160) {
    const {folds}=state, count=Math.ceil(folds);
    const down=[],up=[];
    for(let i=0;i<count;i++) {
      for(let j=i?1:0;j<=resolution;j++) {
        down.push(arm(i,j/resolution,1,folds));
        up.push(arm(i,j/resolution,-1,folds));
      }
    }
    const inner=inside(state,down.at(-1),resolution);
    const body=down.concat(inner,up.reverse().slice(1));
    const leadLength=144;
    function lead(p) {
      return Array.from({length:leadLength},(_,j)=>{
        const u=(j+1)/leadLength;
        const reach=3*u+15*u**3;
        return {x:p.arm*reach,y:p.y+.29*(1-Math.exp(-2*reach)),z:p.z,
          arm:p.arm,reach,id:-1,phase:0};
      });
    }
    const nodes=lead(body[0]).reverse().concat(body,lead(body.at(-1)));
    for (const p of nodes) {
      disturb(p,state);
      const m=scaleAt(p.z);
      p.x/=m;
      p.y/=m;
    }
    const join=leadLength+down.length-1;
    return {nodes,inEnd:leadLength,outStart:nodes.length-leadLength-1,
      join,returnAt:join+inner.length,resolution};
  }

  // The paired arcs are fixed in space throughout the quarter turn.
  // Ease from the graded frontal projection to an orthographic elevation.
  function camera(angle) {
    const a=angle*tau/360, co=Math.cos(a), si=Math.sin(a);
    const pivot=2*pitch;
    // Canvas y points down. In the final view y becomes distance
    // from the viewer, and positive model depth goes up on the screen.
    // The slight azimuth in transit is zero at both ends.
    const yaw=.35*Math.sin(2*a), ct=Math.cos(yaw), st=Math.sin(yaw);
    const roll=-.14*Math.sin(2*a), cr=Math.cos(roll), sr=Math.sin(roll);
    return function project(x,y,z) {
      const X=x*cr-y*sr;
      y=x*sr+y*cr;
      const x1=X*ct+(z-pivot)*st, z1=(z-pivot)*ct-X*st;
      const d=z1*co+y*si;
      const scale=mix(1,mix(perspective(pivot+d),scaleAt(pivot+d),co**25),co**3);
      return {x:x1*scale,y:(y*co-z1*si)*scale,d,scale};
    };
  }

  // Guide the two loose ends around the right edge. The body of
  // the helix is untouched. The return rounds the foot of Energy first.
  function outlet(p,root,angle,span) {
    const u=p.reach, side=ease(angle/82);
    if(!side)return;
    const back=p.arm<0;
    const v=back ? Math.min(1,u/2.28) : 0;
    const run=back ? Math.max(0,u-2.28) : u;
    const curl=back ? -.79*Math.sin(Math.PI*v) : 0;
    const climb=ease((run-.72)/5.30);
    const reach=span+(back ? .65 : 0);
    const x=curl+reach*(1-Math.exp(-run/reach))+Math.max(0,run-3.74)**2*.34;
    const y=.33*(1-Math.exp(-1.04*u))+(back ? .44*ease(v) : 0)-4.78*climb;
    p.x=mix(p.x,root.x+x,side);
    p.y=mix(p.y,root.y+y,side)+(back ? Math.sin(Math.PI*side)*u*.85 : 0);
  }

  function screen(model,state,w,h) {
    const project=camera(state.angle), {nodes,inEnd,outStart}=model;
    const path=nodes.map(p=>({...p,...project(p.x,p.y,p.z)}));
    let top=Infinity, bottom=-Infinity, side=0;
    for(let j=inEnd;j<=outStart;j++) {
      const p=path[j];
      top=Math.min(top,p.y); bottom=Math.max(bottom,p.y);
      side=Math.max(side,Math.abs(p.x));
    }
    const b=ease(state.angle/12), cap=ease((state.angle-37)/53);
    top=mix(-1.04,top,b);
    bottom=mix(1.12,bottom,b)+.98*cap;
    side=mix(1.02,side,b);
    const reserve=state.labels*clamp(2.25-1.65*w/h)*Math.min(62,w*.17);
    const factor=Math.min(mix(.815,.865,b)*h/(bottom-top),.413*(w-reserve)/side)*state.zoom;
    const span=1.86+clamp(w/h-.83)*1.53;
    for(let j=0;j<inEnd;j++)outlet(path[j],path[inEnd],state.angle,span);
    for(let j=outStart+1;j<path.length;j++)outlet(path[j],path[outStart],state.angle,span);
    const cx=mix((w-reserve)*.5,w*.5-.31*factor,b)-state.focusX*radius(3)*factor;
    const cy=h*mix(.449,.50,Math.max(b,ease((state.zoom-1)/.53)))
      -(factor/state.zoom)*mix((top+bottom)*.5,0,ease((state.zoom-1)/.60))
      +(state.lift||0)*Math.min(w,h)
      -state.focusY*radius(3)*factor;
    let length=0,first=0;
    for(let j=0;j<path.length;j++) {
      const p=path[j];
      p.x=cx+p.x*factor;
      p.y=cy+p.y*factor;
      if(j)length+=Math.hypot(p.x-path[j-1].x,p.y-path[j-1].y);
      p.l=length;
      if(j===inEnd)first=length;
    }
    for(const p of path)p.l-=first;
    return {...model,path,factor,cx,cy};
  }
  return {ease,mix,clamp,radius,build,camera,screen};
})();
