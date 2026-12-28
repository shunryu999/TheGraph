// Silk-thin currents and beads of water ride a single sampled spine.
// Offsets are along its screen normal, never across the field as a whole.
const Fountain = (() => {
  'use strict';
  const {clamp,mix,ease} = Thread;
  const gold='#F9F0D4', ink='#ECE6D8', red='#E8765C';
  const tau=2*Math.PI;
  const serif='"Iowan Old Style", "Palatino Linotype", Palatino, "Times New Roman", serif';
  const jp='"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  // Fixed seeds keep droplets attached to the current on redraw and resize.
  let seed=389;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const drops = Array.from({length:3800},()=>({
    offset:random(), breeze:random()*tau, speed:.56+random()*.74,
    scatter:(random()-.5)*Math.pow(random(),2), size:random()
  }));
  function disc(c,x,y,r) {
    c.moveTo(x+r,y);
    c.arc(x,y,r,0,tau);
  }

  function geometry(s,w,h,quality) {
    const res = s.extra>2 ? 104 : quality ? 288 : 208;
    const model=Thread.build(s,res);
    const shape=Thread.screen(model,s,w,h);
    const {path,inEnd,outStart}=shape;
    const unit=Math.max(.62, Math.min(2.75,Math.min(h/552,w/660)));
    const travel=s.time*.48;
    const d = Math.max(82,Math.min(w*.405,h*.39))*Math.pow(s.zoom,.53);
    // Arc length, measured from the first bend, keeps the spray moving
    // from the right lead all the way across the footprint of the drawing.
    let start=0, end=path.length-1;
    while (start<inEnd && path[start].x>w+unit*40) start++;
    while (end>outStart && path[end].x<-unit*40) end--;
    const head=mix(path[start].l,path[end].l,s.trace);
    while(end>start && path[end].l>head) end--;
    for (let i=start;i<=end;i++) {
      const p=path[i],a=path[i-1]||p,b=path[i+1]||p;
      const dx=b.x-a.x,dy=b.y-a.y;
      const inv=1/(Math.sqrt(dx*dx+dy*dy)||1);
      const u=p.l/d;
      const f=u-travel;
      const r=clamp(Math.abs(p.x-w*.5)/w*2);
      const away=ease(s.angle/60);
      const far=clamp(.5-.40*p.d);
      // The shadows reverse at the back of the turn.
      const nearness=mix(clamp(p.scale*1.1),.41+.59*far,away);
      const widen=.79+.39*Math.sin(f*4.3+1.1)+.2*Math.sin(f*8.3-.2*travel)+.16*Math.cos(1.8*u+travel);
      const spread = (.76+.42*nearness)*(.66+.55*widen)*(1+1.34*r*r);
      const core = .76+.24*Math.sin(3.7*f+.46*Math.cos(5.17*u+travel));
      const narrow = p.id>=4 && i<=outStart ? .59-.20*s.knot : 1;
      p.nx=-dy*inv; p.ny=dx*inv;
      p.f=f; p.near=nearness;
      p.rad=unit*spread*narrow*s.flow;
      p.a=Math.sin(3.3*f+.73*Math.cos(4*u-travel));
      p.b=Math.cos(6.31*f+.68*Math.sin(2*f-.74*travel));
      p.c=Math.sin(1.8*f+.9*travel);
      p.shine=core;
    }
    for (let i=start;i<=end;i++) {
      const p=path[i],a=path[i-3],b=path[i+3];
      if (a?.nx!==undefined && b?.nx!==undefined) {
        const curvature = Math.hypot(a.nx-b.nx,a.ny-b.ny)/(b.l-a.l||1);
        p.rad /= 1+curvature*6*unit;
      }
      const sway=p.rad*(1.59*p.a+.84*p.b+1.4*p.c);
      p.x+=p.nx*sway;
      p.y+=p.ny*sway;
    }
    return {...shape,unit,d,start,end};
  }

  function stream(c,g,s,quality) {
    const {start,end,path,unit}=g;
    if(start>=end)return;
    c.save();
    c.lineCap='round';
    c.lineJoin='round';
    const bright='#fff9e8', shadow='#8EB0BE', pale='#d1e3e4';
    // Split for the moment of rupture. Keep the break in every strand.
    function stroke(lo,hi,color,width,alpha,style,j=0) {
      let down=false;
      c.beginPath();
      for(let i=lo;i<=hi;i++) {
        const p=path[i];
        if (p.gap) {down=false; continue;}
        let n=0;
        if (style) {
          const wave=Math.sin((1.32+.095*j)*p.f+j*3.04+s.time*(.2+.04*Math.sin(j)));
          const cross=Math.cos((3.1+j*.046)*p.f-j*.79-s.time*.16);
          n=p.rad*(wave+cross*.52+p.a*Math.cos(j*1.17)*.54+p.b*Math.sin(j*.81)*.44)*style;
        }
        const x=p.x+n*p.nx, y=p.y+n*p.ny;
        if(down)c.lineTo(x,y);
        else c.moveTo(x,y);
        down=true;
      }
      c.strokeStyle=color;
      c.globalAlpha=alpha*s.thread;
      c.lineWidth=width*unit;
      c.stroke();
    }
    const dense=s.knot>0 && s.extra>2;
    const airy=dense ? 7 : quality ? 22 : 15;
    for(let j=0;j<airy;j++) {
      const a=j/airy;
      stroke(start,end,j%4===0 ? gold:shadow,.47+.38*(j%3),.073+.119*a,
        11.2-7.7*a,j+6);
    }
    for(let j=0;j<(dense?4:10);j++){
      stroke(start,end,j%3? pale:gold,.68+.19*(j%4),.22,3.5-.19*j,j+36);
    }
    stroke(start,end,shadow,4.6,.21,0);
    stroke(start,end,ink,1.68,.68,0);
    stroke(start,end,bright,.79,.94,0);
    if(s.extra && s.knot) {
      const lo=g.join,hi=g.outStart;
      stroke(lo,hi,'#BF432E',4,.63*s.knot,0);
      stroke(lo,hi,red,1.8,s.knot,0);
      stroke(lo,hi,'#FFCE9B',.67,.88*s.knot,0);
    }
    // Alternating ribbons of specular highlights, brightest on the near arc.
    for (let j=0;j<5;j++) {
      c.beginPath();
      let last=-1;
      for(let i=start+1;i<=end;i++){
        const p=path[i],a=path[i-1];
        const band=Math.floor(4.99*clamp((.35+.65*p.near)*p.shine));
        if(band!==j || p.gap || a.gap)continue;
        if(last!==i-1)c.moveTo(a.x,a.y);
        c.lineTo(p.x,p.y);
        last=i;
      }
      c.strokeStyle=j<=1?'#36464B':bright;
      c.globalAlpha=[.50,.36,.29,.45,.71][j]*s.thread;
      c.lineWidth=unit*[3.4,2.8,1.6,2.4,3.6][j];
      c.stroke();
    }
    // Subpixel capillaries split and rejoin the brighter core.
    for(let j=0;j<(dense?2:6);j++) {
      stroke(start,end,j%2?gold:bright,.53,.48,.9+j*1.3,j+51);
    }
    if (s.pull>0 || s.trace<1) {
      c.fillStyle=gold;
      c.globalAlpha=s.thread;
      c.beginPath();
      for(let i=start;i<=end;i++){
        if(!path[i].gap && (path[i-1]?.gap || path[i+1]?.gap || (i===end && s.trace<1))) {
          disc(c,path[i].x,path[i].y,(3+2*s.pull)*unit);
        }
      }
      c.fill();
    }
    c.restore();
  }

  function sample(g,at) {
    const {start,end,path}=g;
    let l=start, r=end;
    while(r>l+1) {
      const mid=(l+r)>>1;
      if(path[mid].l<at)l=mid;
      else r=mid;
    }
    const p=path[l], q=path[r];
    if(p.gap || q.gap) return null;
    const u=clamp((at-p.l)/(q.l-p.l||1));
    return {x:mix(p.x,q.x,u),y:mix(p.y,q.y,u),
      nx:mix(p.nx,q.nx,u),ny:mix(p.ny,q.ny,u),
      rad:mix(p.rad,q.rad,u),near:p.near,f:p.f};
  }

  function beads(c,g,s,quality) {
    const {path,start,end,unit,d}=g;
    if(end<=start)return;
    const lo=path[start].l, hi=path[end].l;
    const period = 24*d;
    const total=quality ? drops.length : 2360;
    c.save();
    for(let layer=0;layer<4;layer++) {
      c.beginPath();
      for(let j=layer;j<total;j+=4) {
        const b=drops[j];
        const at=(b.offset*period+b.speed*s.time*.47*d)%period;
        const first=at+Math.ceil((lo-at)/period)*period;
        for(let pt=first;pt<=hi;pt+=period) {
          const p=sample(g,pt);
          if(!p)continue;
          const wobble=Math.sin(s.time*b.speed*1.4+b.breeze);
          const dist=b.scatter*(27+layer*7+wobble*13)+1.6*wobble;
          const lift=p.rad*dist;
          const x=p.x+p.nx*lift,y=p.y+p.ny*lift;
          const glint=Math.max(0,Math.sin(s.time*2.25+b.breeze+2.3*p.f));
          const radius=unit*(.31+.67*b.size*b.size+.64*glint**6)*(.69+.31*p.near);
          disc(c,x,y,radius);
        }
      }
      c.fillStyle=[gold,'#E5F1F1','#BBCED8','#B1C3CF'][layer];
      c.globalAlpha=[.86,.69,.47,.28][layer]*s.thread;
      c.fill();
    }
    // The one vermilion bead belongs to the viewer. It traverses the entire
    // thread in the reveal, so a crossing can be followed without a legend.
    if(s.mark>0){
      const t=(s.time*.073)%1;
      const pos=path[g.inEnd].l + t*(path[g.outStart].l-path[g.inEnd].l);
      const p=sample(g,pos);
      if(p) {
        c.globalAlpha=s.mark;
        c.beginPath();
        disc(c,p.x,p.y,5*unit);
        c.fillStyle=red;
        c.fill();
        c.strokeStyle='#FFDDC2';
        c.lineWidth=1.1*unit;
        c.stroke();
      }
    }
    c.restore();
  }

  function writing(c,g,s,w,h) {
    const {unit,cx,cy,path,inEnd,resolution,factor}=g;
    const fs=Math.min(1.55,Math.max(.77,unit));
    c.save();
    c.fillStyle=ink;
    c.textAlign='center';
    c.textBaseline='middle';
    if(s.letter>0) {
      c.globalAlpha=s.letter;
      c.font=Math.round(factor*.094)+'px '+jp;
      c.fillText('心',cx,cy);
      const size=Math.max(9,Math.min(factor*.034,h*.042));
      c.font=Math.round(size)+'px '+jp;
      ['天道','人間道','修羅道','地獄道','餓鬼道','畜生道'].forEach((realm,i)=>{
        const a=tau*i/6, r=factor*.159;
        c.fillText(realm,cx+r*Math.sin(a),cy-r*Math.cos(a));
      });
    }
    if(s.object>0) {
      c.globalAlpha=s.object;
      c.beginPath();
      disc(c,cx,cy,.054*factor);
      c.fillStyle=red;
      c.fill();
      c.strokeStyle=gold;
      c.lineWidth=unit;
      c.stroke();
    }
    if(s.words>0) {
      c.globalAlpha=s.words;
      c.font=Math.round(factor*.096)+'px '+jp;
      ['解脱','心身脱落','放下着'].forEach((v,i)=>c.fillText(v,cx,cy+(i-1)*factor*.17));
    }
    if(s.labels>0) {
      const side=ease((s.angle-76)/13),front=1-ease(s.angle/12);
      c.globalAlpha=s.labels*(side+front)*s.thread;
      c.fillStyle=ink;
      c.strokeStyle='#ABA699';
      c.lineWidth=.7*fs;
      c.textAlign='left';
      c.font=Math.round(17*fs)+'px '+serif;
      ['Energy','Matter','Life','Mind'].forEach((name,i)=>{
        const p = path[inEnd+resolution*i+Math.round(resolution*(s.angle>45?.75:.66))];
        const x=Math.min(w-69*fs,cx+factor*1.39);
        const y=s.angle>45?p.y:cy+factor*(i*.246-.87);
        c.beginPath();
        c.moveTo(p.x+5*fs,p.y);
        c.lineTo(x-9*fs,y);
        c.stroke();
        c.fillText(name,x,y);
      });
    }
    c.restore();
  }
  function paint(c,s,w,h,quality=true) {
    c.clearRect(0,0,w,h);
    if(!s.thread || !s.trace)return;
    const g=geometry(s,w,h,quality);
    stream(c,g,s,quality);
    beads(c,g,s,quality);
    writing(c,g,s,w,h);
  }
  return {paint};
})();
