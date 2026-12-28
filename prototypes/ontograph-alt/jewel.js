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
  function granite(c,r,age,time,u) {
    const a=r*.599, b=a*.86;
    c.save();c.globalAlpha=age;
    const edge=[[-a,-a],[a,-a],[a,a],[-a,a]];
    if(age<1) {
      // Tracing clockwise from the top edge.
      c.beginPath();c.moveTo(0,0);c.arc(0,0,a*1.6,-Math.PI/2,tau*age-Math.PI/2);c.closePath();c.clip();
    }
    c.shadowColor='#608aff';c.shadowBlur=16*u;
    c.strokeStyle='#75b4ed';c.lineWidth=2.8*u;
    polygon(c,edge);c.stroke();c.shadowBlur=0;
    const mineral=['#213051','#5d6b85','#dedcea','#777e95','#9eabc0','#354060'];
    const picks=['#636881','#22273e','#e8e8ee','#2b3650','#18172a','#c5bcb4'];
    for(let side=0;side<4;side++){
      c.save();c.rotate(side*tau/4);
      const corners=[[-a,-a],[a,-a],[b,-b],[-b,-b]];
      polygon(c,corners);
      c.fillStyle=gradient(c,[0,-a],[0,-b],side%3===0?mineral:mineral.slice().reverse());
      c.fill();c.clip();
      for(let j=side;j<grains.length;j+=4) {
        const [x,y,d,hue]=grains[j];
        const size=(.0014+.007*d*d)*a;
        c.fillStyle=picks[Math.floor(hue*picks.length)];
        c.globalAlpha=age*(.35+.6*d);
        c.fillRect((2*x-1)*a,-a+(a-b)*y,size*(1.6+2*x),size);
      }
      const x=a*.81*sin(time*.43+side*1.88);
      c.fillStyle=gradient(c,[x-.45*a,0],[x+.45*a,0],['#afdef000','#ecf8ffa1','#983aaa00']);
      c.globalAlpha=age*.57;c.fillRect(-a,-a,2*a,a-b);c.restore();
      c.strokeStyle=side===1?'#c8e5ff':'#475476';c.lineWidth=1.15*u;
      c.beginPath();c.moveTo(...edge[side]);c.lineTo(...edge[side].map(v=>v*.86));c.stroke();
    }
    for(const [ratio,color] of [[1,'#d6edff'],[.97,'#9babc1'],[.90,'#283148'],[.86,'#b9c7e9']]) {
      c.strokeStyle=color;c.lineWidth=u;
      const v=ratio*a;c.strokeRect(-v,-v,v*2,v*2);
    }
    flare(c,a,-a,u*26,.58+.22*cos(time));
    c.restore();
  }

  function golden(c,r,age,time,u) {
    const R=.513*r;
    c.save();
    const band=['#813008','#fc9c23','#ffde68','#ffffeb','#ffed9f','#c56a0a',
      '#783003','#bc5a08','#ffdb67','#ffffe3','#fead38','#723409'];
    c.lineJoin='round';
    // Accumulate the three edges at the same rate as a single moving point.
    for(let i=0;i<3;i++) {
      const k=Thread.clamp(age*3-i);
      if(!k)continue;
      const a=i*tau/3-Math.PI/2,b=a+tau/3;
      const p=pt(R,a),q=pt(R,b);
      const x=p[0]+k*(q[0]-p[0]),y=p[1]+k*(q[1]-p[1]);
      c.beginPath();c.moveTo(...p);c.lineTo(x,y);
      c.strokeStyle='#ff9507';c.globalAlpha=.14;
      c.lineCap='round';c.lineWidth=R*.18;c.stroke();
      c.lineWidth=R*.126;c.globalAlpha=.65;c.stroke();
      c.globalAlpha=1;
      c.lineWidth=R*.098;
      const axis=a+tau/6;
      c.strokeStyle=gradient(c,pt(R*.451,axis),pt(R*.549,axis),i===1?band.slice().reverse():band);
      c.stroke();
      const at=.45+.46*cos(time*.66+i*1.8);
      const point=f=>[p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])];
      c.strokeStyle=gradient(c,point(at-.21),point(at+.21),['#ffc63500','#fffcc8b0','#ffffffec','#fff5b745','#ffaf0000']);
      c.stroke();
      if(k>at)flare(c,...point(at),u*21,.65+.35*cos(i+time));
      if(k<1)flare(c,x,y,32*u,.97);
      // Faceted settings protect the three tips.
      polygon(c,Array.from({length:8},(_,j)=>[p[0]+R*.063*cos(j*tau/8),p[1]+R*.063*sin(j*tau/8)]));
      c.fillStyle=gradient(c,[p[0],p[1]-R*.06],[p[0],p[1]+R*.06],['#fffdf0','#febf2a','#86350a','#fff294']);
      c.fill();c.strokeStyle='#ffeb9d';c.lineWidth=u*.82;c.stroke();
    }
    c.restore();
  }

  function facet(c,vertices,from,to,colors,outline,u) {
    polygon(c,vertices);
    c.fillStyle=gradient(c,from,to,colors);c.fill();
    c.lineWidth=u;c.strokeStyle=outline;c.stroke();
  }
  function flower(c,r,age,t,spiral,u,limit) {
    const outer=.196*r*age;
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
    c.save();c.translate(g.cx,g.cy);
    if(s.stone && r*.51<limit)granite(c,r,s.stone,s.time,u);
    if(s.gold && r*.226<limit)golden(c,r,s.gold,s.time,u);
    if(s.gem)flower(c,r,s.gem,s.time,s.spiral,u,limit);
    c.restore();
  }
  return {draw};
})();
