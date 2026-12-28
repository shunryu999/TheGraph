// Solid bands for Heaven. Each ring is still hollow. Successive scales
// carry the camera through the aperture and into the next enclosure.
const Jewel = (() => {
  'use strict';
  const tau=Math.PI*2, {cos,sin}=Math;
  function polygon(c,points) {
    c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
    c.closePath();
  }
  function pt(r,a) {return [r*cos(a),r*sin(a)];}
  function gradient(c,from,to,colors) {
    const g=c.createLinearGradient(...from,...to);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function flare(c,x,y,r,alpha) {
    if(alpha<.035)return;
    c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
    Space.light(c,0,0,r,'#ffda93',alpha*.42);
    c.globalAlpha=alpha;
    polygon(c,[[0,-r],[-.065*r,-.08*r],[-r*.72,0],[-.065*r,.08*r],
      [0,r],[.065*r,.08*r],[.72*r,0],[.065*r,-.08*r]]);
    c.fillStyle='#fff4cf';c.fill();c.restore();
  }

  let seed=3217;
  function random() {
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  const grains=Array.from({length:3500},()=>[random(),random(),random(),random()]);
  // Extrude a beveled ribbon along only the material-bearing parts of
  // the live thread. Where another fold leaves the rim the bevel tapers
  // to either side, so no edge of stone or gold bridges the opening.
  const mineral=['#152141','#8595b4','#f6f8ff','#52617e','#2d3f60','#8393af',
    '#cad5eb','#657693','#e1eaff','#273a5c','#13203a','#92baff'];
  const metal=['#6e2207','#dd6a08','#ffc531','#fff4aa','#fffed9','#ffcf4d',
    '#cc6a14','#893205','#ac4d07','#fda82c','#ffeb8e','#fffbdb','#cc6f19','#672102'];
  const fleck=['#686e8c','#262f48','#e8edff','#29324e','#151d31','#e7dcca'];
  function band(c,points,skin,time,u) {
    const stone=skin===1, tones=stone?mineral:metal;
    function at(p,d) {return [p.x+p.w*d*p.nx,p.y+p.w*d*p.ny];}
    function strip(left,right) {
      c.beginPath();
      for(const p of points)c.lineTo(...at(p,left));
      for(let j=points.length-1;j>=0;j--)c.lineTo(...at(points[j],right));
      c.closePath();
    }
    c.save();
    strip(-1,1);
    c.fillStyle=stone?'#61799a':'#ffaf2c';c.fill();
    for(let j=0;j<tones.length;j++) {
      const d=2*j/tones.length-1;
      strip(d-.018,d+2/tones.length);
      c.fillStyle=tones[j];c.fill();
    }
    if(stone){
      for(const [x,y,d,hue] of grains) {
        const p=points[Math.floor(x*points.length)];
        if(p.w<.4)continue;
        const size=(.017+.093*d*d)*p.w;
        c.fillStyle=fleck[Math.floor(hue*fleck.length)];
        c.globalAlpha=.24+.62*d;
        c.fillRect(...at(p,(2*y-1)*.78),size*(1.6+1.4*x),size);
      }
    }
    // Light sweeps over the changing normals, pausing on the corners.
    c.globalCompositeOperation='lighter';
    for(let j=0;j<points.length-1;j++) {
      const p=points[j],q=points[j+1];
      const t=p.pos*tau*3+.79*time;
      const reflection=(.5+.5*cos(t))**18;
      const rim=.5+.5*cos(p.nx*2+p.ny+time*.51);
      c.globalAlpha=(stone ? .21 : .37)*reflection+.12*rim;
      c.fillStyle=stone?'#a6d6ff':'#fff9ca';
      polygon(c,[at(p,-1),at(p,1),at(q,1),at(q,-1)]);c.fill();
      if(cos(t)>.997 && cos(t)>=cos(q.pos*tau*3+.79*time) &&
         (!j || cos(t)>cos(points[j-1].pos*tau*3+.79*time))) {
        flare(c,p.x,p.y,Math.min(p.w*2,24*u),p.weight*(stone ? .44 : .86));
      }
    }
    c.globalAlpha=.84;
    c.lineWidth=u*.64;c.strokeStyle=stone?'#e2f4ff':'#ffe5a5';
    for(const d of [-.94,.9]){
      c.beginPath();
      for(const p of points)c.lineTo(...at(p,d));
      c.stroke();
    }
    c.restore();
  }
  function polish(c,g,s,r,w,h) {
    const path=g.path;
    for(let i=g.inEnd;i<g.outStart;) {
      const skin=path[i].skin;
      if(!skin||skin===3){i++;continue;}
      const width=(skin===1 ? .041 : .024)*r;
      const points=[];
      let visible=false;
      while(i<g.outStart && path[i].skin===skin) {
        const p=path[i++];
        if(p.x>=-width && p.x<=w+width && p.y>=-width && p.y<=h+width)visible=true;
        const x=p.x-g.cx, y=p.y-g.cy;
        const pos= Math.atan2(y,x)/tau;
        points.push({...p,pos,w:p.weight*width});
      }
      if(visible && points.length>1)band(c,points,skin,s.time,g.unit);
    }
  }

  function facet(c,vertices,from,to,colors,outline,u) {
    polygon(c,vertices);
    c.fillStyle=gradient(c,from,to,colors);c.fill();
    c.lineWidth=u;c.strokeStyle=outline;c.stroke();
  }
  function flower(c,r,age,t,spiral,u,limit) {
    const outer=.174*r;
    if(outer<1)return;
    c.save();
    c.rotate(.084*Math.sin(t*.31)+1.6*spiral);
    Space.light(c,0,0,Math.min(limit,outer*1.35),'#2246e3',.47*age);
    const f=.574;
    // The same cut recurs each time at a smaller scale and a new angle.
    // Cull only below the pixel threshold, leaving no final painted gem.
    for(let scale=outer,level=0;scale>1.05;level++,scale*=f) {
      c.rotate(.238+.047*sin(.51*t+level*.22));
      if(scale*f>limit)continue;
      const n=12, pitch=tau/n;
      const bright=level%3===2?'#f4baff':'#b4fff9';
      const lo=level%3===2?'#5217b6':'#092882';
      const mid=level%3===2?'#c344e9':level%2?'#069fcd':'#00cba3';
      const line=Math.max(.23,Math.min(scale*.006,.85*u));
      const ink=level%3===2?'#f596ff99':'#86fffb99';
      c.globalAlpha=age;
      for(let j=0;j<n;j++) {
        const a=j*pitch;
        const sparkle=.5+.5*cos(2.4*a+t*.76-level*.73);
        const outside=pt(scale,a), next=pt(scale,a+pitch);
        const peak=pt(scale*.948,a+pitch*.47);
        const left=pt(scale*.767,a+.053),right=pt(scale*.767,a+.053+pitch);
        const tip=pt(scale*f*.96,a+.25), hinge=pt(scale*.71,a+.329);
        const inner=pt(scale*f*.96,a+.25-pitch);
        const light=sparkle>.73?'#fcffec':bright;
        facet(c,[outside,next,peak],outside,peak,[lo,mid,light],ink,line);
        facet(c,[outside,peak,left],outside,left,[light,mid,lo],ink,line);
        facet(c,[peak,next,right],next,right,[mid,lo,'#16082e'],ink,line);
        facet(c,[left,peak,hinge],peak,hinge,[light,mid,lo],ink,line);
        facet(c,[peak,right,hinge],peak,right,[sparkle>.47?mid:lo,'#142349',mid],ink,line);
        facet(c,[left,hinge,tip,inner],left,tip,[mid,lo,'#040d29',mid],ink,line);
        facet(c,[hinge,right,tip],tip,right,[lo,mid,light],ink,line);
        if(scale>u*24 && sparkle>.78)
          flare(c,...peak,Math.min(u*27,.116*scale),age*((sparkle-.78)/.22)**2);
      }
      c.globalAlpha=age;
      c.lineWidth=line*1.75;c.strokeStyle=bright;
      c.beginPath();c.arc(0,0,scale,0,tau);c.stroke();
    }
    c.restore();
  }
  function draw(c,s,g,w,h) {
    const r=g.factor*Thread.radius(3),u=g.unit,limit=Math.hypot(w,h)*.51;
    if(s.stone && r*.20<limit)polish(c,g,s,r,w,h);
    c.save();c.translate(g.cx,g.cy);
    const age=Thread.ease((s.gem-.82)/.18);
    if(age) {
      c.translate(0,.2405*r*(1-s.gem));
      flower(c,r*s.gem,age,s.time,s.spiral,u,limit);
    }
    c.restore();
  }
  return {draw};
})();
