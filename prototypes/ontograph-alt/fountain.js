// Silk-thin currents and beads of water ride a single sampled spine.
// Offsets are along its screen normal, never across the field as a whole.
const Fountain = (() => {
  'use strict';
  const {clamp,mix,ease} = Thread;
  const gold='#F9F0D4', ink='#ECE6D8', red='#E8765C';
  // A single continuous gradient, with the changes concentrated at
  // the transitions. Champagne stays in the specular line and the spray.
  const lights=['#ff7c83','#ffb865','#76f6b4','#8bdeff'];
  const shades=['#ff3040','#ff562d','#ff741e','#ff8620','#ff9521',
    '#ffd12d','#bded44','#6ced57','#23ed86','#29e8a6','#34e4d6','#41d9fa','#4bcaff'];
  const tau=2*Math.PI;
  function patina(hex,k) {
    if(!k)return hex;
    const rgb=parseInt(hex.slice(1),16);
    const target=[169,86,39];
    return 'rgb('+target.map((v,i)=>Math.round(mix((rgb>>(16-8*i))&255,v,k*.63))).join(',')+')';
  }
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
    const res = s.extra>2 ? 96 : quality ? 180 : 124;
    const model=Thread.build(s,res);
    const shape=Thread.screen(model,s,w,h);
    Mind.fold(shape,s);
    const {path,inEnd,outStart}=shape;
    const unit=Math.max(.62, Math.min(2.75,Math.min(h/552,w/660)));
    const travel=s.time*.48;
    const d = Math.max(82,Math.min(w*.405,h*.39))*Math.pow(s.zoom,.53);
    // Arc length, measured from the first bend, keeps the spray moving
    // from the right lead all the way across the footprint of the drawing.
    let start=0, end=path.length-1;
    const outside=p=>p.x>w+unit*32 || p.x<-unit*32 || p.y<-unit*32 || p.y>h+unit*32;
    while (start<inEnd && outside(path[start+1]))start++;
    while (end>outStart && outside(path[end-1]))end--;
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
      const narrow = p.id>=4 && i<=outStart ? .57-.25*s.knot : 1;
      p.nx=-dy*inv; p.ny=dx*inv;
      p.f=f; p.near=nearness;
      p.color=Math.round(p.phase*4);
      p.stain=Math.round(12*p.strain)/12;
      p.rad=unit*spread*narrow*s.flow*(p.level ? .69+.36*p.heat-.52*(p.skin?p.weight:0) : 1);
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
      const sway=p.rad*(.56*p.a+.42*p.b+.67*p.c);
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
    const bright='#fff9e8';
    function stroke(lo,hi,color,width,alpha,style,j=0) {
      let down=false;
      c.beginPath();
      for(let i=lo;i<=hi;i++) {
        const p=path[i];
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
    // Use the colour of the local arc. A screen-space radial gradient
    // would paint the crossing incorrectly as soon as the camera moved.
    let lo=start;
    while(lo<end){
      let hi=lo+1;
      while(hi<end && path[hi].hue===path[lo].hue && path[hi].color===path[lo].color && path[hi].stain===path[lo].stain &&
          (path[hi].id>=4)===(path[lo].id>=4))hi++;
      const p=path[lo], folded=p.id>=4, shade=patina(p.hue||shades[p.color],p.stain);
      const amp=folded ? .50-.26*s.knot : 1;
      const spread=folded ? .65 : 1;
      const bright=folded && dense?'#ed483b':shade;
      c.lineCap='butt';
      if(!folded || !dense) {
        stroke(lo,hi,shade,32*spread,.043*amp,0);
        stroke(lo,hi,shade,20*spread,.092*amp,0);
        stroke(lo,hi,shade,12*spread,.16*amp,0);
      }
      const count=folded?4:p.level?7:quality?14:10;
      for(let j=0;j<count;j++) {
        const a=j/count;
        stroke(lo,hi,j%5===0 ? gold:bright,.52+.36*(j%3),.084+.13*a,12-7*a,j+6);
      }
      stroke(lo,hi,bright,6.2*spread,.42*amp,0);
      stroke(lo,hi,bright,3.96*spread,.85*amp,0);
      stroke(lo,hi,bright,2.46*spread,folded && dense ? .66 : .95,0);
      lo=hi;
    }
    c.lineCap='round';
    // Split the outer filaments into loose, independently vibrating ends.
    if(s.knot) {
      for(let j=0;j<13;j++) {
        c.beginPath();
        let pen=false;
        for(let i=start;i<=end;i++) {
          const p=path[i];
          if(!p.fray || Math.sin(p.l/g.d*4.3+j*.91+s.time*.6)<-.33) {
            pen=false;
            continue;
          }
          const wind=Math.sin(p.f*(3.1+.12*j)+j*1.83+s.time*.61);
          const n=unit*p.fray*(wind*(21+2.5*j)+p.b*6);
          const x=p.x+p.nx*n,y=p.y+p.ny*n;
          if(pen)c.lineTo(x,y);
          else c.moveTo(x,y);
          pen=true;
        }
        c.globalAlpha=(.26+.18*Math.sin(j))*s.knot;
        c.lineWidth=unit*(.57+.31*(j%3));
        c.strokeStyle=[gold,'#ffc5c6','#69cdff'][j%3];
        c.stroke();
      }
    }
    for(let j=0;j<(dense?1:5);j++) {
      stroke(start,end,j%3? '#ffecd2':gold,.60+.085*(j%4),.20,3.7-.16*j,j+36);
    }
    function highlight(lo,hi) {
      stroke(lo,hi,ink,1.24,.56,0);
      stroke(lo,hi,bright,.68,.92,0);
    }
    if(dense){
      highlight(start,g.join);
      highlight(g.returnAt,end);
      stroke(g.join,g.returnAt,gold,.66,.43,0);
    } else highlight(start,end);
    // Alternating ribbons of specular highlights, brightest on the near arc.
    for (let j=0;j<5;j++) {
      c.beginPath();
      let last=-1;
      for(let i=start+1;i<=end;i++){
        const p=path[i],a=path[i-1];
        const band=Math.floor(4.99*clamp((.35+.65*p.near)*p.shine));
        if(band!==j || (dense && p.id>=4))continue;
        if(last!==i-1)c.moveTo(a.x,a.y);
        c.lineTo(p.x,p.y);
        last=i;
      }
      c.strokeStyle=j<=1?'#140627':bright;
      c.globalAlpha=[.42,.27,.16,.35,.56][j]*s.thread;
      c.lineWidth=unit*[3.7,2.8,1.25,1.8,2.49][j];
      c.stroke();
    }
    // Subpixel capillaries split and rejoin the brighter core.
    for(let j=0;j<(dense?1:5);j++) {
      stroke(start,end,j%2?gold:bright,.54,.41,.9+j*1.3,j+51);
    }
    // A short occlusion at each crossing separates the two arms in
    // elevation. The nearer arm alternates as the helix changes phase.
    if(s.angle>78) {
      const k=ease((s.angle-78)/12);
      for(let i=1;i<4;i++){
        const seam=i%2?g.outStart-i*g.resolution:g.inEnd+i*g.resolution;
        const index=seam+Math.round(.053*g.resolution);
        const span=Math.ceil(g.resolution*.115);
        const lo=index-span, hi=index+span;
        const gradient=c.createLinearGradient(path[lo].x,path[lo].y,path[hi].x,path[hi].y);
        gradient.addColorStop(0,'#02031300');
        gradient.addColorStop(.40,'#020313');gradient.addColorStop(.60,'#020313');
        gradient.addColorStop(1,'#02031300');
        stroke(lo,hi,gradient,12,.85*k,0);
        const color=c.createLinearGradient(path[lo].x,path[lo].y,path[hi].x,path[hi].y);
        for(let j=lo;j<=hi;j++)color.addColorStop((j-lo)/(hi-lo),shades[path[j].color]);
        stroke(lo,hi,color,5.2,.94*k,0);
        stroke(lo,hi,bright,1.24,.84*k,0);
      }
    }
    if(s.trace<1) {
      c.fillStyle=gold;c.globalAlpha=s.thread;
      c.beginPath();disc(c,path[end].x,path[end].y,3*unit);c.fill();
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
    const total=quality ? drops.length : 2450;
    c.save();
    for(let layer=0;layer<4;layer++) {
      c.beginPath();
      for(let j=layer;j<total;j+=4) {
        const b=drops[j];
        const at=(b.offset*period+b.speed*s.time*.47*d)%period;
        const first=at+Math.ceil((lo-at)/period)*period;
        for(let pt=first;pt<=hi;pt+=period) {
          const p=sample(g,pt);
          if(s.knot && pt>path[g.join].l && pt<path[g.returnAt].l && b.size<.8*s.knot)continue;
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
    // A larger travelling pearl makes the two directions unambiguous.
    // It crosses both edges of the frame and never jumps at the turn.
    if(s.mark>0){
      const t=((s.travel??s.time)%10.5+10.5)%10.5/10.5;
      const pos=mix(lo,hi,t);
      const tail=Math.min(g.factor*.78,unit*119);
      c.globalCompositeOperation='lighter';
      for(let j=32;j>=0;j--){
        const at=pos-tail*j/32;
        if(at<lo)continue;
        const p=sample(g,at);
        if(!p)continue;
        c.globalAlpha=(1-j/33)*s.mark;
        c.beginPath();
        disc(c,p.x,p.y,(3-j*.082)*unit);
        c.fillStyle='#ffb02b';
        c.fill();
        if(j===0) {
          Space.light(c,p.x,p.y,26*unit,'#ffb23f',.88*s.mark);
          c.globalAlpha=s.mark;
          c.fillStyle='#fffcec';
          c.beginPath();disc(c,p.x,p.y,5*unit);c.fill();
          c.strokeStyle=gold;c.lineWidth=unit;
          c.beginPath();disc(c,p.x,p.y,8.4*unit);c.stroke();
        }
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
      c.font=Math.round(factor*.064)+'px '+jp;
      c.fillText('心',cx,cy);
      const size=Math.max(9,Math.min(factor*.026,h*.042));
      c.font=Math.round(size)+'px '+jp;
      ['天道','人間道','修羅道','地獄道','餓鬼道','畜生道'].forEach((realm,i)=>{
        const a=tau*i/6, r=factor*.116;
        c.fillText(realm,cx+r*Math.sin(a),cy-r*Math.cos(a));
      });
    }
    if(s.object>0) {
      c.globalAlpha=s.object;
      c.beginPath();
      disc(c,cx,cy,.045*factor);
      c.fillStyle=red;
      c.fill();
      c.strokeStyle=gold;
      c.lineWidth=unit;
      c.stroke();
    }
    if(s.words>0) {
      c.globalAlpha=s.words;
      c.font=Math.round(factor*.071)+'px '+jp;
      ['解脱','心身脱落','放下着'].forEach((v,i)=>c.fillText(v,cx,cy+(i-1)*factor*.117));
    }
    if(s.labels>0) {
      const side=ease((s.angle-76)/13),front=1-ease(s.angle/12);
      c.globalAlpha=s.labels*(side+front)*s.thread;
      c.fillStyle=ink;
      c.strokeStyle='#ABA699';
      c.lineWidth=.7*fs;
      c.textAlign=side?'center':'left';
      c.font=Math.round(17*fs)+'px '+serif;
      ['Energy','Matter','Life','Mind'].forEach((name,i)=>{
        const offset=[-.19,-.079,.058,.188][i];
        const u=.5+(s.angle>45?0:(i%2?offset:-offset));
        const j=Math.round(resolution*(i+u));
        const p=path[Boolean(i%2)!==Boolean(side)?inEnd+j:g.outStart-j];
        c.strokeStyle=lights[i];c.fillStyle=lights[i];
        if(side) {
          c.shadowColor='#03030d';
          c.shadowBlur=5*fs;
          c.font=Math.round(Math.min(17*fs,.34*factor))+'px '+serif;
          c.fillText(name,cx,p.y);
          return;
        }
        const x=Math.min(w-69*fs,cx+factor*1.39);
        const y=s.angle>45?p.y:cy+factor*(i*.355-.625);
        c.beginPath();
        c.moveTo(p.x+6*fs,p.y);
        c.lineTo(x-9*fs,y);
        c.stroke();
        c.fillText(name,x,y);
      });
    }
    c.restore();
  }
  function paint(c,s,w,h,quality=true) {
    Space.paint(c,s,w,h);
    if(!s.thread || !s.trace)return;
    // Only the facets remain in view at the deepest scale. Keep the
    // complete spine until the outer lip of the gemstone leaves the frame.
    const blue=Math.min(h*.377,w*.404)*s.zoom*Thread.radius(3);
    const far=s.gem===1 && blue*.166>.52*Math.hypot(w,h)+48;
    const g=far ? Thread.screen(Thread.build(s,24),s,w,h) : geometry(s,w,h,quality);
    if(far)g.unit=Math.max(.62,Math.min(2.75,h/552,w/660));
    if(!far){
      if(s.bubbles||s.hell!==null||s.red)Mind.underlight(c,s,g,w,h);
      stream(c,g,s,quality);
      beads(c,g,s,quality);
    }
    if(s.seat)Sitting.draw(c,g,s);
    Mind.draw(c,s,g);
    if(s.heaven!==null)Jewel.draw(c,s,g,w,h);
    writing(c,g,s,w,h);
  }
  return {paint};
})();
