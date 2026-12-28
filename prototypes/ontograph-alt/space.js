// A dark planetarium sky. Cache the dust, distant suns and atmosphere
// per viewport. Only the foreground stars, graticule and glass move.
const Space = (() => {
  'use strict';
  const tau=Math.PI*2;
  let seed=773;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const stars=Array.from({length:211},()=>[random(),random()*.68,random(),random()*tau]);

  function light(c,x,y,r,color,opacity=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    c.globalAlpha=opacity;
    c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  const {sin,cos,exp}=Math;
  const curve=x=>.659+.37*(x-.5)**2;
  const noise=Float32Array.from({length:256*256},random);
  function sample(x,y) {
    const ix=Math.floor(x),iy=Math.floor(y);
    const a=ix&255,b=(ix+1)&255,c=(iy&255)*256,d=((iy+1)&255)*256;
    const u=Thread.ease(x-ix),v=Thread.ease(y-iy);
    return (noise[c+a]*(1-u)+noise[c+b]*u)*(1-v)+(noise[d+a]*(1-u)+noise[d+b]*u)*v;
  }
  function mist(x,y) {
    let v=0,w=.56;
    for(let j=0;j<7;j++){
      v+=w*sample(x,y);
      const a=x*1.65-y*1.26;
      y=x*1.26+y*1.65+17.61;x=a;w*=.50;
    }
    return v;
  }
  let plate=null;
  function sky(w,h) {
    if(plate && plate.w===w && plate.h===h)return plate.canvas;
    const canvas=document.createElement('canvas');
    // Keep both layers on the same backing store as the fountain. With
    // a software GPU, reading a texture back on every frame stalls playback.
    const g=canvas.getContext('2d',{willReadFrequently:true});
    const W=canvas.width=Math.ceil(Math.min(1720,w*1.25));
    const H=canvas.height=Math.ceil(Math.min(910,h*1.25));
    const low=document.createElement('canvas');
    const a=low.width=Math.min(W,860), b=low.height=Math.min(H,510);
    const layer=low.getContext('2d',{willReadFrequently:true}), field=layer.createImageData(a,b);
    const ratio=Math.min(2.7,Math.max(w/h,.9));
    const haze=x=>exp(-x*x);
    // Multiple scales of translucent dust and a cooler foreground lane.
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){
      const x=i/a,y=j/b,d=curve(x)-y;
      const u=(x-.5)*ratio, v=y-.32+u*.37;
      const n=mist(7*u+11,6*v+4);
      const k=mist(15*u+43,18*v+5*n);
      const lane=v+.19*(n-.5)+.075*sin(u*3);
      const veil=haze((lane-.04)/.171);
      const dust=(.31+.69*veil)*Math.max(0,1.98*n+1.05*k-.97)**2;
      const core=haze((lane+.03)/.066)*(1.1-k);
      const deep=.16+.84*Thread.ease((Math.abs(u)+.1)/.82);
      const strength=deep*(dust+veil*.12)*.93;
      const warm=core*.69+.23+.14*sin(u*5);
      const tint=strength*warm;
      const dawn=haze((x-.205)/.163);
      const air=d<0?0:exp(-d*18)*(1+dawn*1.26);
      const limb=d<0?0:exp(-d*143);
      const night=Thread.ease((d+.009)/.024)*Thread.ease(y/.163);
      const glow=d>0?0:exp(d*12);
      const key=(j*a+i)*4;
      const grain=sample(i*.83,j*1.11)-.5;
      field.data[key]=3+night*(12*strength+51*tint+grain*3)+6*air+32*limb+7*glow;
      field.data[key+1]=4+night*(37*strength+18*tint+grain*3)+38*air+65*limb+15*glow;
      field.data[key+2]=14+night*(79*strength+2*tint+grain*4)+92*air+74*limb+55*glow;
      field.data[key+3]=255;
    }
    layer.putImageData(field,0,0);
    g.drawImage(low,0,0,W,H);
    const before=seed;seed=117;
    for(let i=0;i<6600;i++){
      const x=random(),band=i>3600;
      const y=band?.30-(x-.5)*ratio*.37+(random()+random()+random()-1.5)*.24:random()*.74;
      if(y<0||y>curve(x)-.006)continue;
      const size=Math.max(.42,Math.min(W/1300,H/590))*(.29+random()**4*1.15);
      const shine=(.35+.65*random())*Thread.ease(y/.12)*Thread.ease((curve(x)-y)/.075);
      g.globalAlpha=shine*(band ? .66 : .88);
      g.fillStyle=['#ffe7ca','#9ebfff','#86d6ff','#ffffff'][i%4];
      g.fillRect(W*x,H*y,size,size);
    }
    seed=before;
    // Rayleigh blue at grazing incidence with a small amber daybreak.
    const sunrise=.205*W, top=curve(.205)*H;
    g.save();g.translate(sunrise,top);g.rotate(-.218*H/W);
    g.globalCompositeOperation='lighter';
    for(const [a,b,color,op] of [[.29,.033,'#1547a2',.54],[.124,.039,'#a56745',.46],
      [.09,.012,'#ffc07f',.65],[.156,.002,'#ffda94',.78],[.014,.007,'#fff9e9',.96]]){
      g.save();g.scale(W*a,H*b);light(g,0,0,1,color,op);g.restore();
    }
    g.restore();
    plate={w,h,canvas};
    return canvas;
  }
  function grid(c,w,h,time,mood) {
    const unit=Math.max(.7,Math.min(h/600,w/720));
    const line=(y,r=1)=>{
      c.moveTo(0,(y+.0925*r)*h);
      c.quadraticCurveTo(w/2,(y-.0925*r)*h,w,(y+.0925*r)*h);
    };
    const hue=c.createLinearGradient(0,h*.657,0,h);
    hue.addColorStop(0,'#819fff');hue.addColorStop(.24,'#429aff');
    hue.addColorStop(.79,'#267aff91');hue.addColorStop(1,'#1f66d300');
    c.beginPath();
    for(let j=-32;j<=32;j++) {
      const d=j*.022*Math.min(1.42,h*2/w);
      if(Math.abs(d)>.55)continue;
      const x=.5+d;
      c.moveTo(w*x,h*curve(x));
      c.quadraticCurveTo(w*(.5+d*2.2),h*(.681+d*d*.74),w*(.5+d*6.7),h*1.06);
    }
    for(let j=1;j<=14;j++){
      const d=((j+time*.19%1)/14)**2;
      line(.659+.37*d,1-.65*d);
    }
    c.strokeStyle=hue;
    c.globalAlpha=.11*mood;c.lineWidth=3.8*unit;c.stroke();
    c.globalAlpha=.50*mood;c.lineWidth=.72*unit;c.stroke();
    c.beginPath();line(.659);
    c.lineWidth=1.16*unit;c.globalAlpha=.69*mood;c.strokeStyle='#b7dbff';c.stroke();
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
    const unit=Math.min(w/1100,h/537);
    const mood=1-.45*Thread.clamp((s.zoom-1)/1.3);
    c.save();
    c.fillStyle='#03040e';c.fillRect(0,0,w,h);
    const depth=Thread.ease((s.zoom-1.25)/4.25);
    c.globalAlpha=1-.78*depth;
    c.drawImage(sky(w,h),0,0,w,h);
    for(const [x,y,r,a] of stars) {
      const k=Math.max(.55,unit)*(.32+1.12*r**3);
      const shine=(.57+.32*cos(.43*t+a))*Thread.ease(y/.14)*Thread.ease((curve(x)-y)/.12)*mood;
      const X=x*w+sin(t*.052+a)*unit*2,Y=y*h;
      c.globalAlpha=shine;
      c.fillStyle='#f4f9ff';
      c.fillRect(X-k*.5,Y-k*.5,k,k);
      if(r>.934) {
        light(c,X,Y,k*7,'#579cff',shine*.36);
        c.fillStyle='#c8f1ff';c.globalAlpha=shine*.68;
        c.fillRect(X-3.1*k,Y-k*.18,k*6.2,k*.36);
        c.fillRect(X-k*.18,Y-4*k,k*.36,k*8);
      }
    }
    grid(c,w,h,t,mood*(1-depth));
    const inset=Thread.clamp((w/h-1.06)/1.14);
    const f=.36+.64*inset, op=mood*(1-depth)*(.23+.45*inset);
    for(const side of [-1,1]) {
      const x=w*(.5+side*(.438-.062*inset));
      const y=h*((side<0 ? .367 : .315)+.036*Math.sin(.18*t+side));
      crystal(c,x,y,24*unit*f,side*(.8+t*.16),op,side>0);
      crystal(c,w*(.5+side*(.391-.109*inset)),h*(.49-.025*Math.sin(.21*t)),10*unit*f,side*(2.8+t*.12),op*.59,side<0);
    }
    c.restore();
  }
  return {paint,light};
})();
