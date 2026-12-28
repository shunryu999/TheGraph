// All distances inside Mind are in units of the frontal blue radius.
// An enclosure borrows a span of its parent, including both tangents.
// There is no intact circle underneath it. The same operation acts on
// a red fold, or a segment that has already turned to granite or gold.
const Mind = (() => {
  'use strict';
  const {ease,clamp,mix}=Thread, {sin,cos,PI}=Math, tau=2*PI;
  const range=(v,a,b)=>ease((v-a)/(b-a));
  const blue='#4bcaff';
  const colors=['#ff8861','#b975ff','#ec4f9d','#ffb750','#f0476d','#8776ff'];
  const fire=['#ff342b','#ee1929','#ff5932','#ff283d'];
  const normalize=a=>(a+tau)%tau;
  const point=(x,y)=>({x,y});
  const lerp=(p,q,k)=>point(mix(p.x,q.x,k),mix(p.y,q.y,k));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function tint(from,to,t) {
    const k=Math.round(clamp(t)*8)/8;
    if(!k || from===to)return from;
    if(k===1)return to;
    const a=parseInt(from.slice(1),16), b=parseInt(to.slice(1),16);
    const ch=i=>Math.round(mix((a>>i)&255,(b>>i)&255,k));
    return '#'+((ch(16)<<16)+(ch(8)<<8)+ch(0)).toString(16).padStart(6,'0');
  }

  // Two folds growing from opposite edges meet first. As the pressure
  // increases the contact normal flattens both rims. The tethers remain
  // on their original arcs when the folds rebound.
  function pressure(list) {
    for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
      const a=list[i],b=list[j],d=dist(a,b)||.001;
      const overlap=a.r+b.r-d;
      if(overlap<=0)continue;
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      for(const [p,axis] of [[a,angle+PI],[b,angle]]){
        if(p.main)continue;
        const push=Math.min(.18,overlap*((a.main||b.main) ? .84 : .36));
        p.x+=cos(axis)*push;
        p.y+=sin(axis)*push;
        const hit=clamp(overlap/(p.r*.71));
        if(!p.hit || p.hit<hit){p.hit=hit;p.axis=axis+PI;}
      }
    }
  }

  const dives=[
    {start:5.1,end:9.4,base:PI/2,x:-.106,y:.041,r:.55},
    {start:14.35,end:18.35,base:-PI/2,x:.093,y:-.065,r:.46}
  ];
  function field(level,age,red=false) {
    const list=[], dive=dives[level];
    const t=age-[1.12,11.9,19.8][level];
    if(t<0)return list;
    const grown=dive&&!red?range(age,dive.start,dive.end):0;
    const speed=[1,1.28,2.08][level]*(level===2?1+.045*t:1);
    const sites=level===2?[0,PI,.78,3.89,2.29,-.82,PI/2]:
      [0,PI,-.84,2.34,.79,3.95];
    for(const [i,base] of sites.entries()) {
      const clock=t*speed-[0,.27,1.5,2.3,3.42,4.07,4.8][i];
      const span=i<2?5.78:4.5-.24*(i%3);
      if(clock<0)continue;
      const u=(clock%span)/span;
      const k=range(u,0,.27)*(1-range(u,.69,1))*(1-range(grown,.34,1));
      if(!k)continue;
      const push=.5+.5*sin(clock*4.3+i*.3);
      const reach=i<2?.20+.21*push:.43+.18*sin(clock*2.3+i);
      const drift=base+.18*sin(clock*2.7+i*7);
      const r=(i<2?.294:.192+.061*sin(i*42+clock*2))*(1-.54*grown);
      const center=lerp(point(cos(base),sin(base)),point(reach*cos(drift),reach*sin(drift)),k);
      list.push({...center,base,k,r:k*r,span:.24,seed:i,
        rough:.06+.19*level+.26*range(age,21,26),
        color:red||level===2?fire[i%4]:level===1?['#ff5257','#ff904e','#e53384'][i%3]:colors[i]});
    }
    if(grown) {
      const {base,x,y,r}=dive;
      const center=lerp(point(cos(base),sin(base)),point(x,y),grown);
      list.push({...center,base,k:grown,span:.34,r:r*grown,main:true,seed:8,
        rough:(.72+.16*level)*range(grown,.28,1),color:level?'#ff1724':'#ff303b'});
    }
    pressure(list);
    return list;
  }

  function bubbles(s) {
    const list=[];
    for(const [i,base] of [-.43,2.85,1.25,3.94,.39,2.08].entries()){
      const t=(s.time*(.127+i*.004)+.38*i)%1;
      const k=s.bubbles*range(t,0,.27)*(1-range(t,.44,.72));
      if(!k)continue;
      const r=.157+.042*cos(i*2.6), d=1-k*(r+.23+.055*cos(i*5.15));
      list.push({x:d*cos(base),y:d*sin(base),base,k,r:k*r,span:.198,
        color:i%2?'#ac88ff':'#61efff',seed:i});
    }
    return list;
  }

  function heaven(s,level) {
    const k=[s.stone,s.gold,s.gem][level];
    if(!k)return [];
    const base=[PI/2,PI,PI/2][level];
    return [{base,k,span:[.39,.365,.37][level],main:true,material:level+1,
      x:level===1?-.558*(1-k):0,y:[1,0,.2405][level]*(1-k),r:[.558,.481,.174][level]*k,
      color:['#b4d6ff','#ffae27','#5bffda'][level]}];
  }

  // Polar contours let a soft fold acquire corners gradually. Retain
  // samples exactly at the corners so the bevels never crawl as we zoom.
  function contour(b,level,t) {
    const a=b.base, n=b.main?288:88;
    const gap=b.material?[0,.155,.185,.19][b.material]:.34;
    const corner=range(b.k,.26,.94);
    const angles=Array.from({length:n+1},(_,i)=>a+gap+(tau-2*gap)*i/n);
    const sides=b.material===1?4:b.material===2?3:0;
    if(sides) {
      const unit=tau/sides;
      for(let j=0;j<sides;j++)angles.push(a+normalize(PI/2+unit*(j+.5)-a));
      angles.sort((x,y)=>x-y);
    }
    return angles.map(theta=>{
      let r=b.r;
      if(sides) {
        const unit=tau/sides, normal=theta-PI/2;
        const offset=normal-unit*Math.round(normal/unit);
        r*=mix(sides===4?1.06:.65,(sides===4?1:.5)/cos(offset),corner);
      }
      if(b.rough){
        const time=t*(.94+level*.29)+b.seed*1.35;
        const wave=.109*sin(3*theta-time)+.06*cos(5*theta+1.5*time)+.042*sin(9*theta-3*time)
          +.024*cos(17*theta+6*time)+.015*sin(37*theta-10*time)+.01*sin(61*theta+11*time);
        r*=1+b.rough*wave*range(Math.min(theta-a,a+tau-theta),gap,.85);
      }
      if(b.hit) {
        const da=theta-b.axis;
        r*=1-b.hit*(.18*cos(2*da)+.12*cos(3*da)-.034*sin(9*theta+5*t));
      }
      const contact=b.hit?b.hit*clamp(6*cos(theta-b.axis)-5):0;
      return {x:b.x+r*cos(theta),y:b.y+r*sin(theta),theta,contact};
    });
  }
  function handle(p,q,d){
    return lerp(p,q,d/(dist(p,q)||1));
  }
  function cubic(p,a,b,q,t) {
    const u=1-t;
    return point(...['x','y'].map(key=>p[key]*u*u*u+3*a[key]*u*u*t+3*b[key]*u*t*t+q[key]*t*t*t));
  }

  // Feed the open arc into a crossed neck and back through the other
  // shoulder. Subdivide the original arc as it flexes so the zero state
  // lands on the exact previous pixels, including during reverse playback.
  function splice(parent,lo,hi,b,level,s) {
    const k=b.k, ring=contour(b,level,s.hell??s.time);
    const start=parent[lo], end=parent[hi];
    const n=22, join=(p,q,u,v)=>{
      const d=.405*dist(p,q);
      const a=handle(p,u,-d), c=handle(q,v,-d);
      return Array.from({length:n+1},(_,j)=>cubic(p,a,c,q,j/n));
    };
    const enter=join(start,ring[0],parent[lo-1],ring[1]);
    const leave=join(ring.at(-1),end,ring.at(-2),parent[hi+1]);
    const raw=[...enter.slice(0,-1),...ring,...leave.slice(1)];
    const color=tint(start.hue||blue,b.color,range(k,.23,.84));
    const path=raw.map((target,j)=>{
      if(!j)return start;
      if(j===raw.length-1)return end;
      const at=mix(lo,hi,j/(raw.length-1)), i=Math.floor(at);
      const source=lerp(parent[i],parent[i+1],at-i);
      // Take up slack in the neck before the returning arms cross.
      const room=Math.min(j,raw.length-1-j)/n;
      const p=lerp(source,target,1-(1-k)**1.76);
      const edge=range(room,.04,1.05);
      const inherit=j<raw.length/2?start:end;
      p.hue=tint(inherit.hue||blue,color,edge);
      p.level=level+1;
      p.theta=target.theta;
      p.skin=b.material||0;
      p.weight=range(k,.37,1)*range(room,.51,1.63);
      if(inherit.skin && (k<.37||room<.51)) {
        p.skin=inherit.skin;
        p.weight=inherit.weight*(1-range(k,.035,.37)*range(room,0,.51));
      }
      p.heat=(b.rough||0)*edge*k;
      p.flash=(target.contact||0)*k;
      p.lobe=b;
      return p;
    });
    if(b.main && b.k===1 && level<2) {
      const next=children(s,level+1);
      if(s.hell!==null)for(const fold of next) {
        fold.x=b.x+b.r*fold.x;
        fold.y=b.y+b.r*fold.y;
        fold.r*=b.r;
      }
      if(next.length){
        const inner=weave(path.slice(n,-n),next,level+1,s);
        return [...path.slice(0,n),...inner,...path.slice(-n)];
      }
    }
    return path;
  }
  function children(s,level) {
    if(s.heaven!==null)return heaven(s,level);
    if(s.hell!==null)return field(level,s.hell);
    if(s.red)return field(0,1.12+(s.at-8.6)*.93,true).map(b=>({...b,k:b.k*s.red}));
    return bubbles(s);
  }
  function weave(parent,list,level,s) {
    // Traverse in parameter order. Each edit replaces a disjoint range
    // of parent samples, sharing the first and last point by identity.
    const edits=[];
    for(const b of list){
      if(!b.k)continue;
      const a=parent[0].theta+normalize(b.base-parent[0].theta);
      const lo=parent.findIndex(p=>p.theta>=a-b.span);
      const hi=parent.findIndex(p=>p.theta>=a+b.span);
      if(lo>0 && hi>lo && hi<parent.length-1)edits.push({lo,hi,b});
    }
    if(!edits.length)return parent;
    const result=[];
    let pos=0;
    for(const {lo,hi,b} of edits.sort((a,b)=>a.lo-b.lo)) {
      result.push(...parent.slice(pos,lo),...splice(parent,lo,hi,b,level,s));
      pos=hi+1;
    }
    result.push(...parent.slice(pos));
    return result;
  }

  function fold(g,s) {
    if(!(s.bubbles||s.hell!==null||s.red||s.heaven!==null))return;
    const list=children(s,0);
    if(!list.length)return;
    const first=g.join-g.resolution,last=g.returnAt+g.resolution;
    const r=Thread.radius(3)*g.factor;
    const segment=g.path.slice(first,last+1).map((p,i)=>({
      x:(p.x-g.cx)/r,y:(p.y-g.cy)/r,source:p,
      theta:PI*((i-Math.max(0,Math.min(g.returnAt-g.join,first+i-g.join)))/g.resolution-.5)
    }));
    const loop=weave(segment,list,0,s).map(p=>p.source||{
      ...g.path[g.join],x:g.cx+r*p.x,y:g.cy+r*p.y,
      hue:p.hue,level:p.level,skin:p.skin,weight:p.weight,heat:p.heat,flash:p.flash,lobe:p.lobe
    });
    const delta=loop.length-segment.length;
    if(s.extra){
      g.join=first+loop.indexOf(g.path[g.join]);
      g.returnAt=first+loop.indexOf(g.path[g.returnAt]);
    } else g.join=g.returnAt=first+Math.floor(loop.length/2);
    g.outStart+=delta;
    g.path.splice(first,segment.length,...loop);
    // Distance drives every filament and travelling drop. Both enter
    // each excursion, including any further excursions within it.
    for(let i=first+1;i<g.path.length;i++){
      const prev=g.path[i-1],p=g.path[i];
      p.l=prev.l+dist(prev,p);
    }
  }
  function underlight(c,s,g,w,h) {
    const R=g.factor*Thread.radius(3);
    const {path,unit}=g;
    const heat=s.hell===null?0:range(s.hell,5,25);
    c.save();
    if(heat) {
      c.save();
      c.translate(w/2,h/2);
      c.scale(w/h,1);
      Space.light(c,0,0,h*.63,'#8e000e',.32*heat);
      c.restore();
    }
    const bounds=new Map();
    for(let j=g.inEnd;j<g.outStart;j++){
      const p=path[j];
      if(!p.lobe)continue;
      if(!bounds.has(p.lobe))bounds.set(p.lobe,{lo:j,flash:p});
      const area=bounds.get(p.lobe);
      area.hi=j;
      if(p.flash>area.flash.flash)area.flash=p;
    }
    for(const [b,{lo,hi,flash}] of bounds){
      const p=path[lo];
      const x=g.cx+R*b.x,y=g.cy+R*b.y,r=R*b.r;
      if(r<3 || b.k<.12)continue;
      c.beginPath();
      for(let j=lo;j<=hi;j++)c.lineTo(path[j].x,path[j].y);
      // Light follows the two flanks of a fold. Its aperture stays dark.
      const color=p.level>1?'#f51512':b.color;
      const fill=c.createRadialGradient(x,y,0,x,y,r*1.13);
      fill.addColorStop(0,color+'06');fill.addColorStop(.64,color+'25');
      fill.addColorStop(.91,color+'aa');fill.addColorStop(1,color+'00');
      c.fillStyle=fill;
      c.globalAlpha=(s.bubbles ? .40 : .74)*range(b.k,.17,.91);
      c.fill();
      if(flash.flash>.05){
        const op=flash.flash**2;
        Space.light(c,flash.x,flash.y,unit*37,'#ff5f26',op*.62);
        Space.light(c,flash.x,flash.y,unit*13,'#ffdf9c',op*.91);
      }
    }
    c.restore();
  }

  function draw(c,s,g) {
    if(!s.brood)return;
    const r=g.factor*Thread.radius(3), k=s.brood;
    c.save();c.translate(g.cx,g.cy);c.lineJoin='round';
    c.beginPath();
    for(let j=0;j<=360;j++){
      const u=j/360,a=u*tau;
      const d=r*mix(1,.71+.145*cos(6*a),k*range(Math.min(u,1-u),0,.047));
      c.lineTo(d*sin(a),d*cos(a));
    }
    for(const [n,a,hue] of [[12,.05,'#76cbff'],[6,.14,'#76cbff'],[2.6,.82,'#76cbff'],[.81,.91,'#fff2d4']]){
      c.strokeStyle=hue;c.lineWidth=g.unit*n;c.globalAlpha=k*a;c.stroke();
    }
    c.restore();
  }
  return {draw,fold,field,underlight};
})();
