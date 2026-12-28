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
  const radius=i=>perspective((i+.5)*pitch);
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
    const before=i ? 1-ease(.5+u/.33) : 0;
    const after=next*ease(.5-(1-u)/.33);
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
      const start=(i%2?-1:1)*mix(radius(i-1),radius(i),grows*.5);
      x*=grows;
      y=mix(start,y,grows);
      z=mix((i-sign*.040*grows)*pitch,z,grows);
    }
    return {x,y,z,id:i,phase:i-before+after,arm:sign,gap:false};
  }

  // Further involutions all belong to Mind. Both ends of the disturbance
  // meet at the bight, so the reverse motion can pay the same line back out.
  function inside(s,origin,resolution) {
    const {extra,petals,knot,time}=s;
    const nodes=[];
    const n=Math.ceil(extra);
    let start=origin;
    for(let i=0;i<n;i++) {
      const grown=clamp(extra-i);
      const r0=.246/(1+.63*i);
      const r=mix(mix(r0,.242,petals),.194-.008*i+.016*Math.sin(i*2.8),knot);
      const end=1-clamp(extra-i-1);
      for(let j=1;j<=resolution;j++) {
        const u=j/resolution,a=u*tau;
        const phase=(i+u)*2.4+.39*time;
        const wave=1+petals*.222*Math.cos(6*a)
          +knot*(.27*Math.sin(3*a+phase)+.14*Math.cos(5*a-phase));
        const theta=a+knot*.77*Math.sin(2*a+phase);
        const dr=r*wave;
        let x=-Math.sin(theta)*dr+knot*.072*Math.sin(phase+1.3)*Math.sin(a/2)**2;
        let y=Math.cos(theta)*dr+knot*.067*Math.sin(phase*1.75)*Math.sin(a/2)**2;
        const rise=1-ease(u/.16), fall=end*ease((u-.84)/.16);
        x=mix(x,start.x,rise);
        y=mix(y,start.y,rise);
        x=mix(x,origin.x,fall);
        y=mix(y,origin.y,fall);
        nodes.push({x:mix(start.x,x,grown),y:j===resolution && i===n-1 ? origin.y : mix(start.y,y,grown),z:origin.z,
          id:i+4,phase:3,arm:0,gap:false});
      }
      start=nodes.at(-1);
    }
    return nodes;
  }

  // Delay the wave by distance from Mind. Use the same displacement on
  // coincident end points, including the two ends of the open leads.
  function disturb(p,s) {
    const k=s.knot*ease((s.ripple-(3-p.phase)*.19)/.35);
    if(!k)return;
    const a=Math.atan2(p.y,p.x), b=s.time*1.37-p.phase*1.78;
    const r=Math.hypot(p.x,p.y);
    const wave=(.078*Math.sin(3*a+b)+.046*Math.cos(5*a-b*.87)+
      .026*Math.sin(9*a+b*1.45)+.014*Math.sin(17*a-b))*k;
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
    // Strain localizes on the blue return. Its two ends spring out
    // of the dense centre so the break can be seen at classroom scale.
    if(state.pull){
      for(let j=0;j<=resolution;j++){
        const p=body[down.length-1+inner.length+j];
        const h=j/resolution-.50,cut=state.pull;
        const recoil=cut*(1-ease((Math.abs(h)-.09)/.23));
        p.gap=Math.abs(h)<.105*cut;
        p.x-=.15*recoil;
        p.y-=Math.sign(h)*.08*recoil;
      }
    }
    const leadLength=144;
    function lead(p) {
      return Array.from({length:leadLength},(_,j)=>{
        const u=(j+1)/leadLength;
        const reach=3*u+15*u**3;
        return {x:p.arm*reach,y:p.y+.29*(1-Math.exp(-2*reach)),z:p.z,
          arm:p.arm,reach,id:-1,phase:0,gap:false};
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
    // Slight azimuth in transit keeps the arcs legible edge-on.
    const yaw=.35*Math.sin(2*a), ct=Math.cos(yaw), st=Math.sin(yaw);
    const roll=-.14*Math.sin(2*a), cr=Math.cos(roll), sr=Math.sin(roll);
    return function project(x,y,z) {
      const X=x*cr-y*sr;
      y=x*sr+y*cr;
      const x1=X*ct+(z-pivot)*st, z1=(z-pivot)*ct-X*st;
      const d=z1*co-y*si;
      const scale=mix(1,mix(perspective(pivot+d),scaleAt(pivot+d),co**25),co**3);
      return {x:x1*scale,y:(y*co+z1*si)*scale,d,scale};
    };
  }

  // Only the free lengths beyond Energy swing around. Route the left
  // lead over the crown into a second, higher outlet on the right.
  function outlet(p,root,angle) {
    const u=p.reach, side=ease(angle/79);
    if(!side)return;
    let x=u, y=-.31*(1-Math.exp(-1.25*u));
    if(p.arm<0) {
      const v=Math.min(1,u/2.3);
      x=u>2.3?u-2.3:-2.75*v*(1-v);
      y=-.545*ease(v)-.52*v*(1-v)-.256*(1-(1-v)**2);
      const swing=Math.sin(Math.PI*side);
      // Carry the tip above the frame while its direction reverses.
      y-=swing*u;
    }
    p.x=mix(p.x,root.x+x,side);
    p.y=mix(p.y,root.y+y,side);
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
    for(let j=0;j<inEnd;j++)outlet(path[j],path[inEnd],state.angle);
    for(let j=outStart+1;j<path.length;j++)outlet(path[j],path[outStart],state.angle);
    const b=ease(state.angle/12), cap=ease((state.angle-37)/53);
    top=mix(-1.04,top,b)-.81*cap;
    bottom=mix(1.12,bottom,b);
    side=mix(1.02,side,b);
    const reserve=state.labels*clamp(2.25-1.65*w/h)*Math.min(62,w*.17);
    const factor=Math.min(mix(.815,.865,b)*h/(bottom-top),.413*(w-reserve)/side)*state.zoom;
    const cx=(w-reserve)*.5,cy=h*mix(.449,.50,b)-factor*(top+bottom)*.5/state.zoom;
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
  return {ease,mix,clamp,build,camera,screen};
})();
