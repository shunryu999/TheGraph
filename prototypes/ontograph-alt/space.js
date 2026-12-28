// A low horizon and slowly revolving cut glass. The sky, unlike the
// camera on the thread, stays level throughout the lesson.
const Space = (() => {
  'use strict';
  const tau=Math.PI*2;
  let seed=773;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const stars=Array.from({length:490},()=>[random(),random()*.71,random(),random()*tau]);

  function light(c,x,y,r,color,opacity=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    c.globalAlpha=opacity;
    c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  function grid(c,w,h,time,mood) {
    const horizon=h*.629, cx=w/2, depth=h-horizon;
    c.save();
    c.translate(cx,horizon);
    c.scale(w/h,.235);
    light(c,0,0,h*.70,'#182bba',.53);
    light(c,0,-.005*h,h*.48,'#7a2cca',.25);
    c.restore();
    const g=c.createLinearGradient(0,horizon,0,h);
    g.addColorStop(0,'#5344c1');
    g.addColorStop(.08,'#203dbf');
    g.addColorStop(.51,'#196eff');
    g.addColorStop(.84,'#155dfc84');
    g.addColorStop(1,'#155dfc00');
    c.strokeStyle=g;
    const stride=Math.max(52,h*.211);
    c.beginPath();
    for(let j=-44;j<=44;j++){
      const dx=j*stride;
      c.moveTo(cx+dx*.037,horizon);
      c.lineTo(cx+dx,h);
    }
    const offset=(time*.145)%1;
    for(let j=0;j<24;j++){
      const z=1+(j-offset)*.39;
      if(z<1)continue;
      const y=horizon+depth*(1/z-.037);
      c.moveTo(0,y);c.lineTo(w,y);
    }
    const unit=Math.max(.72,h/640);
    c.lineWidth=3.3*unit;c.globalAlpha=.10*mood;c.stroke();
    c.lineWidth=.93*unit;c.globalAlpha=.68*mood;c.stroke();
    c.beginPath();
    c.moveTo(0,horizon);c.lineTo(w,horizon);
    c.strokeStyle='#6363fc';
    c.globalAlpha=.42*mood;c.stroke();
  }

  // A pair of softly lit octahedra with an indigo shadow and two rim
  // lights. Shared vertices give all eight facets the same rigid rotation.
  const vertices=[[1,0,0],[0,1.25,0],[0,0,1],[-1,0,0],[0,-1.25,0],[0,0,-1]];
  const faces=[[0,1,2],[0,2,4],[0,4,5],[0,5,1],[3,2,1],[3,4,2],[3,5,4],[3,1,5]];
  function crystal(c,x,y,r,a,opacity,rose) {
    c.save();
    c.translate(x,y);
    light(c,0,0,2*r,rose?'#7537fe':'#135adc',.21*opacity);
    c.rotate(.34*Math.cos(.74*a));
    const co=Math.cos(a),si=Math.sin(a);
    const tilt=.46*Math.sin(a*.7),ct=Math.cos(tilt),st=Math.sin(tilt);
    const points=vertices.map(([x,y,z])=>{
      const X=x*co+z*si, Z=z*co-x*si;
      const d=Z*ct-y*st, f=r/(1-.13*d);
      return [X*f,(y*ct+Z*st)*f,d];
    });
    for(const ids of faces) {
      const [p,q,u]=ids.map(i=>points[i]);
      const nx=q[0]-p[0],ny=q[1]-p[1],mx=u[0]-p[0],my=u[1]-p[1];
      if(nx*my-ny*mx<=0) continue;
      const lum=.5-(p[1]+q[1]+u[1])/(5*r)-(p[0]+q[0]+u[0])/(6*r);
      const gradient=c.createLinearGradient(p[0],p[1],(q[0]+u[0])/2,(q[1]+u[1])/2);
      gradient.addColorStop(0,rose?'#ee88fd':'#8debff');
      gradient.addColorStop(.35,rose?'#9023eb':'#215df8');
      gradient.addColorStop(.97,rose?'#3d1b92':'#10178f');
      c.beginPath();
      c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(u[0],u[1]);c.closePath();
      c.fillStyle=gradient;c.globalAlpha=opacity*(.18+.92*lum);c.fill();
      c.lineWidth=Math.max(.5,r*.023);
      c.strokeStyle=rose?'#ee8eff':'#74cfff';
      c.globalAlpha=opacity*(.31+.60*lum);c.stroke();
    }
    c.restore();
  }

  function paint(c,s,w,h) {
    const t=s.time;
    const unit=Math.min(w/1100,h/537), mood=1-.54*Thread.clamp((s.zoom-1)/1.3);
    c.save();
    c.fillStyle='#030410';c.fillRect(0,0,w,h);
    light(c,w*.50,h*.44,h*.61,'#17235d',.32);
    c.fillStyle='#b7daff';
    for(const [x,y,r,a] of stars) {
      const k=Math.max(.55,unit)*(.45+1.15*r*r);
      c.globalAlpha=(.35+.22*Math.cos(.47*t+a))*(.32+.68*r)*(1-Thread.ease((y-.42)/.23));
      c.fillRect(x*w,y*h,k,k);
      if(r>.975){
        c.globalAlpha*=.51;
        c.fillRect(x*w-2*k,y*h,k*5,k*.52);
        c.fillRect(x*w,y*h-2*k,k*.52,k*5);
      }
    }
    grid(c,w,h,t,mood);
    const depth=Thread.ease((s.zoom-2.4)/2.7);
    if(depth){
      c.fillStyle='#020316';
      c.globalAlpha=.82*depth;c.fillRect(0,0,w,h);
    }
    const inset=Thread.clamp((w/h-1.06)/1.14);
    const f=.5+.5*inset, op=mood*(1-depth)*(.57+.33*inset);
    for(const side of [-1,1]) {
      const x=w*(.5+side*(.436-.077*inset));
      const y=h*(.351+.038*Math.sin(.31*t));
      crystal(c,x,y,32*unit*f,side*(.8+t*.20),op,side>0);
      crystal(c,w*(.5+side*(.393-.132*inset)),h*(.531-.016*Math.sin(.25*t)),13*unit*f,side*(2.8+t*.13),op*.64,side<0);
    }
    c.restore();
  }
  return {paint,light};
})();
