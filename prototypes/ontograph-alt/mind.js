// The small enclosures in Mind are measured in radii of the blue loop.
const Mind = (() => {
  'use strict';
  const {ease,clamp,mix}=Thread, tau=Math.PI*2;
  const {sin,cos}=Math;
  const range=(v,a,b)=>ease((v-a)/(b-a));
  const palette=['#87e9ff','#cf80ff','#ffae42','#ff518f','#ff6941','#b799ff'];
  function outline(c,color,w,alpha=1) {
    for(const [n,a,hue] of [[10,.05,color],[5,.14,color],[2,.82,color],[.58,.91,'#fff2d4']]){
      c.strokeStyle=hue;c.lineWidth=w*n;c.globalAlpha=alpha*a;c.stroke();
    }
  }
  function ring(c,x,y,r,color,w,alpha) {
    c.beginPath();c.arc(x,y,r,0,tau);outline(c,color,w,alpha);
  }
  function foam(c,s,r,unit) {
    // The neck stays anchored on the parent arc as a fold fills and drains.
    for(let j=0;j<12;j++){
      const a=-1.08+((j*.61803399+.23)%1)*(tau-.98);
      const t=(s.time*(.132+.013*(j%4))+.38197*j)%1;
      const life=sin(Math.PI*t)**2;
      if(life<.02)continue;
      const k=(.118+.094*(.5+.5*sin(23*j)))*life;
      const d=(1-k-.18*life)*r;
      const x=d*cos(a),y=d*sin(a);
      c.save();c.translate(x,y);c.rotate(a);
      const b=k*r, gap=r-d-b;
      c.beginPath();c.moveTo(r-d,0);
      c.bezierCurveTo(b+.38*gap,0,b*.95,b*.41,b*.71,b*.71);
      c.arc(0,0,b,.25*Math.PI,1.75*Math.PI);
      c.bezierCurveTo(b*.95,-b*.41,b+.38*gap,0,r-d,0);
      const tint=j%3?'#59d7ff':'#b89bff';
      const gel=c.createRadialGradient(-.19*b,-.23*b,.06*b,0,0,b);
      gel.addColorStop(0,'#180e4420');gel.addColorStop(.74,'#3369b636');gel.addColorStop(1,tint+'91');
      c.fillStyle=gel;c.globalAlpha=s.bubbles*life;c.fill();
      outline(c,tint,unit,s.bubbles*Math.sqrt(life));
      c.beginPath();c.arc(0,0,b*.82,Math.PI-a,Math.PI*1.38-a);
      c.lineWidth=unit;c.globalAlpha=s.bubbles*life;c.strokeStyle='#fff9ed';c.stroke();
      c.restore();
    }
  }
  function six(c,s,r,unit) {
    const k=s.brood;
    c.beginPath();
    for(let j=0;j<=360;j++){
      const u=j/360, a=u*tau;
      const radius=r*mix(1,.71+.145*cos(6*a),k*range(Math.min(u,1-u),0,.047));
      c.lineTo(radius*sin(a),radius*cos(a));
    }
    outline(c,'#76cbff',unit*1.45,k);
  }

  // Contact normals drive the rebound and leave a dent that relaxes.
  // A fixed tick lets the return from Hell revisit the actual collisions.
  const layers=[
    {t0:1.1,duration:11.4, start:5.1,end:9.4,x:-.106,y:.041,r:.55,rate:.59,speed:.34,limit:13},
    {t0:11.9,duration:8.9,start:14.35,end:18.35,x:.093,y:-.065,r:.46,rate:.375,speed:.63,limit:17},
    {t0:19.8,duration:7.2,start:100,end:101,x:0,y:0,r:0,rate:.187,speed:1.08,limit:24}
  ];
  const cache=[];
  const ticks=50;
  function field(layer,age) {
    const d=layers[layer], clock=Math.min(age-d.t0,d.duration);
    if(clock<0)return [];
    const frames=cache[layer]??(cache[layer]=[[]]);
    const at=Math.floor(clock*ticks);
    while(frames.length<=at+1) {
      const f=frames.length,t=f/ticks;
      const balls=frames[f-1].map(b=>({...b}));
      if(balls.length<d.limit && balls.length*d.rate<=t) {
        const i=balls.length,a=i*2.399+layer*.96;
        const speed=d.speed*(.74+.54*Math.abs(sin(23*i+3)));
        const offset=i<2 ? (i?Math.PI:0) : a;
        balls.push({
          x:.784*cos(offset),y:.784*sin(offset),vx:-speed*cos(offset+.19*sin(i*4)),vy:-speed*sin(offset+.19*sin(i*4)),
          r:0,born:t,size:(i<3 ? .248 : .124+.076*(.5+.5*cos(i*23)))*(1-.105*layer),
          impact:0,axis:0,age:0
        });
      }
      function dent(b,a,force) {
        if(force>b.impact){b.impact=Math.min(1,force);b.axis=a;b.age=0;}
      }
      function collide(a,b,fixed) {
        const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||.0001;
        const penetration=a.r+b.r-len;
        if(penetration<=0)return;
        const nx=dx/len,ny=dy/len,k=fixed?1:.5;
        a.x-=nx*k*penetration;a.y-=ny*k*penetration;
        if(!fixed){b.x+=nx*k*penetration;b.y+=ny*k*penetration;}
        const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
        if(v<=0)return;
        const impulse=1.95*k*v;
        a.vx-=nx*impulse;a.vy-=ny*impulse;
        if(!fixed){b.vx+=nx*impulse;b.vy+=ny*impulse;}
        const axis=Math.atan2(ny,nx);
        dent(a,axis,.26+v*.65);
        if(!fixed)dent(b,axis+Math.PI,.26+v*.65);
      }
      const obstacle=d.r*range(t+d.t0,d.start,d.end);
      for(let i=0;i<balls.length;i++) {
        const b=balls[i];
        b.r=b.size*range(t-b.born,0,.84-.18*layer);
        b.impact*=.928;b.age+=1/ticks;
        b.vx+=.004*sin(3*t+i*.8);b.vy+=.004*cos(4*t-i*1.2);
        const speed=Math.hypot(b.vx,b.vy)||.01;
        const gain=1+.038*(d.speed/speed-1);
        b.vx*=gain;b.vy*=gain;
        b.x+=b.vx/ticks;b.y+=b.vy/ticks;
        for(let j=0;j<i;j++)collide(b,balls[j],false);
        if(obstacle>.01)collide(b,{x:d.x,y:d.y,r:obstacle,vx:0,vy:0},true);
        const dist=Math.hypot(b.x,b.y);
        if(dist+b.r>.964){
          const nx=b.x/dist,ny=b.y/dist;
          b.x=nx*(.964-b.r);b.y=ny*(.964-b.r);
          const v=b.vx*nx+b.vy*ny;
          if(v>0){
            b.vx-=1.97*v*nx;b.vy-=1.97*v*ny;
            dent(b,Math.atan2(ny,nx),.29+v*.58);
          }
        }
      }
      frames.push(balls);
    }
    const k=clock*ticks-at;
    return frames[at].map((b,j)=>{
      const q=frames[at+1][j];
      return {...b,x:mix(b.x,q.x,k),y:mix(b.y,q.y,k),r:mix(b.r,q.r,k)};
    });
  }

  function ragged(c,x,y,r,t,k,ball,steps) {
    c.beginPath();
    for(let i=0;i<=steps;i++) {
      const a=i*tau/steps;
      const phase=t*1.45;
      const dent=ball ? ball.impact*(.15*cos(2*(a-ball.axis))+.105*cos(3*(a-ball.axis))-.035*sin(10*a+phase)) : 0;
      const wave=.119*sin(3*a-phase)+.061*cos(5*a+1.5*t)+.039*sin(9*a-3*t)
        +.022*cos(17*a+6*t)+.019*sin(37*a-10*t)+.012*sin(63*a+16*t);
      const size=r*(1-dent+k*wave);
      c.lineTo(x+size*cos(a),y+size*sin(a));
    }
    c.closePath();
  }
  function crowd(c,s,r,unit,layer,age,alpha,tint=false) {
    const d=layers[layer];
    const pressure=layer===2?range(age,20,26):layer*.25;
    const grown=range(age,d.start,d.end);
    const clock=s.time;
    if(layer>0) {
      c.save();
      // The rim shakes in sympathy with the faster internal collisions.
      ragged(c,0,0,r,clock*.84+layer,.69+.11*layer,null,300);
      c.clip();
    }
    const balls=field(layer,age);
    for(let i=0;i<balls.length;i++){
      const b=balls[i];
      if(!b.r)continue;
      const dx=r*(b.x+.006*sin(clock*(3+layer)+i));
      const dy=r*(b.y+.006*cos(clock*4+i)), size=r*b.r;
      const k=clamp(.12+layer*.18+pressure*.41+.18*b.impact);
      const color=tint||layer===2 ? ['#ff293b','#ed132c','#ff6750','#f74718'][i%4] :
        layer===1 ? ['#ff5355','#ff932d','#e9458c','#ff372b'][i%4] : palette[i%palette.length];
      ragged(c,dx,dy,size,clock+i*1.35,k,b,92);
      const fill=c.createRadialGradient(dx,dy,0,dx,dy,size*1.03);
      fill.addColorStop(0,'#0c0125');fill.addColorStop(.63,'#210315');
      fill.addColorStop(1,color+'b9');
      c.fillStyle=fill;c.globalAlpha=.78*alpha;c.fill();
      outline(c,color,unit*(1.25+k*.67),alpha);
      if(b.impact>.19) {
        const x=dx+size*.88*cos(b.axis),y=dy+size*.88*sin(b.axis);
        Space.light(c,x,y,unit*(8+22*b.impact),'#ffbc7d',b.impact*alpha);
        ring(c,x,y,(.1+2.5*b.age)*size,'#ff885f',unit*.46,b.impact*alpha*.53);
      }
    }
    if(grown && layer<2) {
      const x=d.x*r,y=d.y*r,big=d.r*grown*r;
      c.save();c.translate(x,y);
      ragged(c,0,0,big,clock*.84+layer+1,.69+.11*(layer+1),null,300);
      const g=c.createRadialGradient(0,0,0,0,0,big*1.09);
      g.addColorStop(0,'#100215');g.addColorStop(.78,'#320413');g.addColorStop(1,'#ab0b16');
      c.fillStyle=g;c.globalAlpha=alpha;c.fill();
      outline(c,layer?'#ff171c':'#ff2f36',unit*(2.54+layer),alpha);
      for(let j=1;j<=4;j++) {
        ragged(c,0,0,big*(1+.014*j),clock*.84+layer+1+j*.038,.78+.11*layer,null,290);
        c.strokeStyle=j%2?'#ff6a3a':'#ff2637';c.globalAlpha=alpha*.48;
        c.lineWidth=unit*(j===2?1.85:.72);c.stroke();
      }
      if(age>layers[layer+1].t0)crowd(c,s,big,unit,layer+1,age,alpha);
      c.restore();
    }
    if(layer>0)c.restore();
  }
  function draw(c,s,g) {
    if(!s.bubbles && !s.brood && !s.red && s.hell===null)return;
    const r=g.factor*Thread.radius(3);
    c.save();c.translate(g.cx,g.cy);c.lineJoin='round';
    if(s.bubbles)foam(c,s,r,g.unit);
    if(s.brood)six(c,s,r,g.unit);
    if(s.hell!==null)crowd(c,s,r,g.unit,0,s.hell,range(s.hell,.75,1.8));
    if(s.red)crowd(c,s,r,g.unit*.72,0,1.2+Math.min(3.7,(s.at-8.6)*.8),s.red,true);
    c.restore();
  }
  return {draw,field};
})();
