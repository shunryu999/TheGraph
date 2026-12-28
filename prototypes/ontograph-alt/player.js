(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {cues,groups,evaluate}=Lesson;
  const {mix,clamp,ease}=Thread;
  const last=cues.length-1;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pad=n=>String(n).padStart(2,'0');
  const canvas=$('thread');
  // Keep the intricate 2D strokes on a software backing store. Sending all
  // those paths through an emulated GPU can stall frame capture for seconds.
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const player=$('player'), stage=$('stage'), drawer=$('drawer');
  const playPath=$('playGlyph').getAttribute('d');
  const corners=$('corners').getAttribute('d');
  const speeds=[1,1.5,2,.5,.75];
  let index=0, elapsed=0, time=0, speed=0, angle=null;
  // "hold" maintains the current. Explicit Pause freezes even the water.
  let mode='hold', clean=false, dirty=true, lastTime=null;
  let width=0, height=0, ratio=1, hintTimer;
  const stops=[], chapters=[];
  function describe(button,label,tip=label) {
    button.setAttribute('aria-label',label);
    button.title=tip;
  }
  function menu() {
    $('count').textContent=pad(cues.length);
    cues.forEach((cue,i)=>{
      const heading=groups.find(([n])=>n===i);
      if(heading) {
        const h=document.createElement('h4');
        h.textContent=heading[1];
        $('sequence').append(h);
      }
      const label=pad(i+1)+' · '+cue.title;
      const stop=document.createElement('button');
      stop.setAttribute('aria-label',label);
      stop.style.left=(100*i/last)+'%';
      stop.dataset.label=label;
      stop.onclick=()=>go(i);
      stops.push(stop);
      $('stops').append(stop);
      const entry=document.createElement('button');
      const n=document.createElement('span');
      n.textContent=pad(i+1);
      entry.append(n,cue.title);
      entry.onclick=()=>{drawer.close();go(i);};
      chapters.push(entry);
      $('sequence').append(entry);
    });
  }
  function setMode(value) {
    mode=value;
    const moving=mode==='play'||mode==='step';
    const label=moving?'Pause':index===last && elapsed>=cues[last].move?'Play again':'Play all';
    describe($('play'),label,label+' (Space)');
    $('playGlyph').setAttribute('d',moving?'M6 4h4v16H6zM14 4h4v16h-4z':playPath);
    dirty=true;
  }
  function caption() {
    const cue=cues[index];
    const [en,ja]=cue.title.split('　');
    $('title').textContent=en;
    if(ja) {
      const text=document.createElement('span');
      text.lang='ja';
      text.textContent=ja;
      $('title').append(text);
    }
    $('line').textContent=Lesson.textAt(evaluate(index,elapsed,time));
    $('number').textContent=pad(index+1);
    canvas.setAttribute('aria-label',cue.title+'. '+cue.line);
    $('prev').disabled=index===0;
    $('next').disabled=index===last;
    $('progress').style.width=(100*index/last)+'%';
    [stops,chapters].forEach(list=>list.forEach((btn,i)=>{
      if(i===index) btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
      btn.classList.toggle('past',i<index);
    }));
    const art=cue.id==='anamorphosis';
    $('tilt').hidden=!(art || cue.id==='perspective');
    stage.classList.toggle('room', ['ambassadors','anamorphosis','practice','perspective','whole'].includes(cue.id));
    $('axisName').textContent=art?'View':'Tilt';
    $('axis').setAttribute('aria-label',art?'Painting, from straight on to the right':'Viewing angle in degrees');
    $('axis').max=art?'100':'90';
    $('axis').step=art?'1':'.1';
  }
  function go(i,how='step') {
    index=Math.max(0,Math.min(last,i));
    const {move}=cues[index];
    angle=null;
    elapsed=how==='hold'||(motion.matches && how==='step') ? move : 0;
    if(how==='step'&&elapsed===move) how='hold';
    caption();
    setMode(how);
    lastTime=null;
  }
  function next() { if(index<last)go(index+1); }
  function prev() { if(index>0)go(index-1,'hold'); }
  function toggle() {
    lastTime=null;
    if(mode==='play'||mode==='step') {
      setMode('pause');
    } else if(index===last && elapsed>=cues[last].move) {
      go(0,'play');
    } else if(mode==='hold' && elapsed>=cues[index].move) {
      go(index+1,'play');
    } else {
      angle=null;
      setMode('play');
    }
  }
  function scrub() {
    // Inverse smoothstep. Resuming the movement picks up at this exact view.
    const v=+$('axis').value, u=v/Number($('axis').max);
    elapsed=cues[index].move*(.5-Math.sin(Math.asin(1-2*u)/3));
    angle=cues[index].id==='perspective'?v:null;
    setMode('hold');
  }
  function hint(text) {
    const el=$('hint');
    el.textContent=text;
    el.style.opacity=1;
    clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>{el.style.opacity=0;},2300);
  }
  function focusMode() {
    clean=!clean;
    player.classList.toggle('clean',clean);
    $('restore').hidden=!clean;
    if(clean)hint('Tap to restore the controls');
    else $('hint').style.opacity=0;
    resize();
  }

  function open(which) {
    const list=which==='sequence';
    $('drawerTitle').textContent=list?'Chapters':'Teaching notes';
    $('reading').hidden=list;
    $('sequence').hidden=!list;
    if(!list) {
      $('readNum').textContent='Step '+pad(index+1)+' of '+pad(cues.length);
      $('readTitle').textContent=cues[index].title;
      $('readNote').textContent=cues[index].note;
      $('source').hidden=index!==13 && index!==14;
    }
    drawer.showModal();
    drawer.querySelector('.scroll').scrollTop=0;
    if(list)chapters[index].scrollIntoView({block:'nearest'});
  }

  const fullscreen=$('fullscreen');
  const full=()=>document.fullscreenElement||document.webkitFullscreenElement;
  const request=player.requestFullscreen||player.webkitRequestFullscreen;
  if(!request || document.fullscreenEnabled===false) fullscreen.hidden=true;
  async function expand() {
    if(fullscreen.hidden)return;
    try {
      if(full()) await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await request.call(player);
    } catch { hint('Fullscreen is unavailable in this window.'); }
  }
  function screenChange() {
    describe(fullscreen,full()?'Exit fullscreen':'Enter fullscreen','Fullscreen (F)');
    $('corners').setAttribute('d',full()?'M3 8h5V3M16 3v5h5M3 16h5v5M16 21v-5h5':corners);
    resize();
  }

  // A plane viewed obliquely. Both the men and the skull are in this one
  // 1000 × 986 reproduction. Rotate the sightline toward the long axis of
  // the streak, foreshorten it and move the framing toward the floor.
  function gallery(s) {
    const frame=$('gallery');
    frame.hidden=!s.art;
    $('credit').hidden=!s.art || s.view>.05;
    if(!s.art)return;
    const v=s.view, a=.404*v, co=Math.cos(a), si=Math.sin(a);
    const zoom=Math.min(width*.93/1000,(height-(width<=760 && height>width*.49 ? 60:22))/986);
    const finish=Math.min(width/117,height/108);
    const scale=zoom*Math.pow(finish/zoom,v);
    const squeeze=Math.pow(.11,v), recede=v/1020;
    const y=mix(493,867,ease(v*1.35));
    const m=[co*squeeze*scale,si*scale,0,-co*recede,
      -si*squeeze*scale,co*scale,0,si*recede,
      0,0,1,0,0,0,0,1];
    $('painting').style.transform='matrix3d('+m.join(',')+') translate(-500px,'+(-y)+'px)';
    frame.style.opacity=s.art;
    $('credit').style.opacity=s.art;
  }

  function resize() {
    width=stage.clientWidth;
    height=stage.clientHeight;
    if(!width||!height)return;
    ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3800000/(width*height)));
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    dirty=true;
  }
  function draw() {
    const s=evaluate(index,elapsed,time,angle);
    if(clean)s.labels=0;
    const shown=Lesson.textAt(s);
    if($('line').textContent!==shown)$('line').textContent=shown;
    const cluster=ease((s.zoom-1)/.36);
    canvas.style.maskImage=cluster?'linear-gradient(transparent, black '+(9*cluster)+'%,black '+(100-9*cluster)+'%, transparent)':'none';
    gallery(s);
    if(!$('tilt').hidden) {
      const art=cues[index].id==='anamorphosis';
      const value=art?s.view*100:s.angle;
      $('axis').value=value;
      $('angle').textContent=Math.round(value)+(art?'%':'°');
    }
    Fountain.paint(ctx,s,width,height,width>770 && ratio<1.75);
    dirty=false;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if(drawer.open||document.hidden||!height||!width) { lastTime=null; return; }
    const running=mode==='play'||mode==='step';
    const flowing=mode==='hold' && !motion.matches;
    if(!running&&!flowing&&!dirty)return;
    if(!dirty && lastTime!==null && now-lastTime<1000/48-1)return;
    const dt=lastTime===null?0:Math.min(.15,(now-lastTime)/1000);
    lastTime=now;
    if(running||flowing)time+=dt;
    if(running){
      const cue=cues[index];
      elapsed+=dt*speeds[speed];
      if(mode==='step' && elapsed>=cue.move) {
        elapsed=cue.move;
        setMode('hold');
      } else if(mode==='play' && elapsed>=cue.move+cue.hold) {
        if(index===last)setMode('hold');
        else go(index+1,'play');
      }
    }
    draw();
  }

  $('play').onclick=toggle;
  $('speed').onclick=()=>{
    speed=(speed+1)%speeds.length;
    $('speed').textContent=speeds[speed]+'×';
    describe($('speed'),'Playback speed, '+speeds[speed]+'×','Change playback speed');
  };
  $('prev').onclick=prev;
  $('next').onclick=next;
  $('axis').oninput=scrub;
  $('replay').onclick=()=>go(index||1);
  $('home').onclick=()=>go(0);
  $('notes').onclick=()=>open('notes');
  $('chapters').onclick=()=>open('sequence');
  $('close').onclick=()=>drawer.close();
  drawer.onclick=e=>{
    const r=drawer.getBoundingClientRect();
    if(e.target===drawer&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))drawer.close();
  };
  $('focusMode').onclick=$('restore').onclick=focusMode;
  fullscreen.onclick=expand;
  document.addEventListener('fullscreenchange',screenChange);
  document.addEventListener('webkitfullscreenchange',screenChange);
  stage.onclick=()=>clean?focusMode():toggle();
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||drawer.open)return;
    const k=e.key.toLowerCase();
    if(e.target.tagName==='INPUT' && (k.startsWith('arrow') || k==='home'|| k==='end'))return;
    if(e.target.tagName==='BUTTON' && k===' ' && e.target.matches(':focus-visible') && !clean)return;
    const actions={
      arrowright:next,arrowleft:prev,' ':toggle,home:()=>go(0),end:()=>go(last,'hold'),
      r:()=>go(index||1), f:expand,h:focusMode, c:()=>open('sequence'),n:()=>open('notes'),
      escape:()=>{if(clean)focusMode();}
    };
    if(!Object.hasOwn(actions,k))return;
    e.preventDefault();
    if(!e.repeat)actions[k]();
  });
  new ResizeObserver(resize).observe(stage);
  motion.addEventListener('change',()=>{dirty=true;});
  menu();
  const args=new URLSearchParams(location.search);
  const start=cues.findIndex(c=>c.id===args.get('step'));
  go(start<0?0:start,'hold');
  if(start===16 && args.has('angle') && Number.isFinite(+args.get('angle'))) {
    $('axis').value=clamp(+args.get('angle')/90)*90;
    scrub();
  }
  resize();
  requestAnimationFrame(frame);
})();
