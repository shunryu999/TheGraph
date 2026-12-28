// Times are in seconds. A single-step advance plays the movement and
// holds the pose. On continuous play the hold gives the teacher a pause.
const Lesson = (() => {
  'use strict';
  const {clamp,ease,mix}=Thread;
  const cues=[];
  function cue(id,move,hold,title,line,note) {
    cues.push({id,move,hold,title,line,note});
  }
  cue('involution',0,4.5,'Involution',
    'Energy folds into matter, matter into life, life into mind.',
    'The Phylograph follows evolution as life branches through time. Its companion, the Ontograph, follows involution. Begin at the lower right. See how long you can keep your eye on one thread.');
  cue('energy',6.6,2.6,'Energy',
    'Out of nothing, a thread appears.',
    'Where did it begin? Where does it end? The edges of this picture mark the limit of what we can see. Both ends of the thread run beyond them.');
  cue('matter',5.5,2.6,'Matter',
    'Energy folds back on itself. Matter takes form.',
    'Watch the bend at the top of the red loop. Where did the second loop come from? Can you still see Energy at the edges?');
  cue('life',5.5,2.6,'Life',
    'Matter folds again. Something lives.',
    'Pick out the boundary between living and nonliving matter. Follow it with your finger. Where does it take you?');
  cue('mind',6,3,'Mind',
    'Life folds into mind. Now someone is looking.',
    'Can you find the one looking at this picture anywhere in the picture?');
  cue('present',6,3,'Ontographic Present',
    'All four folds are here, now.',
    'Let the whole drawing come back into view. Are Energy, Matter, Life and Mind four successive events, or are they here together?');
  cue('inheritance',4.8,6.2,'Your inheritance',
    'This is your inheritance, your fortunate birth as a human, your Buddha Nature, a flower bud.',
    'The red thread crosses at the base of the spine. The open blue circle surrounds the head. See how the whole drawing fits this one person sitting here.');
  cue('bubbles',9,4,'Within Mind',
    'The process of involution doesn’t stop.',
    'Watch a bubble emerge from the rim of Mind. Where does it go when it lets go? The drawing itself is already one mind’s picture appearing in another.');
  cue('realms',4.6,4.8,'The Six Realms　六道輪廻',
    'The process continues, and it can be heaven, or it can be hell.',
    'At the center is 心, heart-mind. Around it are the realms of gods, asuras, humans, animals, hungry ghosts and hell beings. How many of these worlds could we live in together in this room?');
  cue('hell',27,2.5,'A Tour of Hell',
    '…and even get out of control.',
    'Follow the red loop. Watch a stretch of blue fold in, cross itself and open again. One fold turns red and takes up most of the room. From inside it, can we remember the blue loop that held it? Watch what starts inside the next enclosure.');
  cue('heaven',37,3,'A Tour of Heaven',
    'Now a tour of heaven.',
    'Return to the whole first. Follow the blue rim into the square of polished granite. Watch the left edge of the stone fold into a gold triangle. The bottom edge curls inward. The jewel seems to offer a place to rest. How far in would we have to go to reach its center?');
  cue('trap',11.5,2.5,'The god realm',
    'The god realm is a trap. A false certainty, an illusory permanence. Not a home.',
    'Allow the jewel to keep its brilliance. Stay still for a moment, then feel the distance open up. Is anything inside it permanent?');
  cue('suffering',27,3.2,'Suffering',
    'A tremor in Mind travels through the whole.',
    'Wait for all four folds to come back into view. Watch the blue loop first. Let your eye travel outward to Life, then Matter, then Energy. Notice when each color begins to cloud.');
  cue('finding',3,5,'Finding ourselves',
    'If we’re lucky, we find ourselves tangled up. If we’re unlucky, we never find ourselves.',
    'Here I am, bound up in my own thread. I have just noticed it, and I have no idea what to do. What now?');
  cue('meditation',5.8,4,'Meditation',
    'Take an image as your object. A whole world grows around it.',
    'By meditation here I mean taking an object, perhaps an image or a god, and involving myself with it. What happens if I try to solve my predicament by forming one more universe?');
  cue('zazen',28,3.4,'Zazen',
    'Zazen is not meditation. With each breath, the thread unwinds.',
    'Allow three breaths of silence. 解脱, liberation. 心身脱落, body and mind dropping away. 放下着, put it down. All four folds remain. What if we could see the whole from another position? The way to take up that position is 修行, practice.');
  cue('perspective',12.5,13,'One thread',
    'Up to Mind, then back through Life, Matter and Energy.',
    'Let the top of the drawing come toward you. The lower crossings fall away. At 90°, Mind is at the top. Follow the drop up from Energy, around the blue bend, and back down to Energy. It leaves the picture on the upper left. Drag Tilt to look again.');
  cue('whole',5.2,4.2,'The whole',
    'What if each of us is the universe, folded comfortably upon itself?',
    'Look again at the space between the turns. What separates the one looking from the world being looked at?');
  cue('mirror',3.9,4.5,'Polishing the mirror',
    'Zen shifts our perspective. Buddhist practice tends to the folds of our own lives.',
    'There is a shift in how we see, and there is the everyday work of cleaning up our own Ontograph. What might polishing the mirror look like today?');
  cue('sitting',9.5,6,'Just sitting　只管打坐',
    'No craving for further involvement. No pushing away what arises.',
    'Let the fountain run. When a movement arises, it has room to pass. There is nothing to add and nothing to drive out.');
  const groups=[[0,'Involution'],[5,'Here and now'],[8,'The six realms'],[12,'Unwinding'],[16,'Perspective'],[18,'Just sitting']];
  const focus=[1,1,1.441,2.018,3.79];
  const lift=[0,0,.032,-.031,.055];
  const interior=4.33;
  const range=(time,a,b)=>ease((time-a)/(b-a));

  // Both tours can be played backwards without swapping in another drawing.
  function descend(s,age) {
    const part=(a,b)=>range(age,a,b);
    s.hell=age;
    s.brood=1-part(0,1.6);
    s.zoom=interior;
    const a=part(9.4,13.7);
    const b=.28*part(18,18.72)+.15*part(18.88,19.35)+.57*part(19.6,21.4);
    s.zoom*=Math.pow(1/.55,a)*Math.pow(1/.46,b);
    const shake=part(17.4,18)*(1-part(21.4,22.6))*.011+part(22,27)*.004;
    s.focusX=-.106*a+.55*.093*b+shake*Math.sin(22*age);
    s.focusY=.041*a-.55*.065*b+shake*Math.cos(19*age);
  }
  function ascend(s,age) {
    const part=(a,b)=>range(age,a,b);
    s.heaven=age;
    s.stone=part(2.8,6.6);
    s.gold=part(10,13.5);
    s.gem=part(17.3,21.2);
    s.spiral=part(22.5,29.4);
    // Multiplicative travel gives a steady apparent camera speed at depth.
    s.zoom=interior**part(0,3.9)*1.94**part(7.1,10.8)*2.33**part(14.3,18.7)*6.1**s.spiral;
  }
  function evaluate(index,seconds,time,angle=null) {
    const cue=cues[index], at=Math.min(cue.move,Math.max(0,seconds));
    const t=cue.move?clamp(at/cue.move):1, m=ease(t);
    const part=(a,b)=>range(at,a,b);
    const s={index,time,t,at,angle:0,zoom:1,folds:4,extra:0,knot:0,ripple:0,
      object:0,flow:1,trace:1,thread:1,letter:0,words:0,mark:0,labels:0,breath:0,
      seat:0,bubbles:0,brood:0,hell:null,heaven:null,focusX:0,focusY:0};
    switch(cue.id){
      case 'energy':
        s.folds=t<.12?4:1;
        s.thread=t<.12?1-part(0,.70):1;
        s.trace=t<.12?1:clamp((t-.16)/.84);
        break;
      case 'matter': case 'life': case 'mind':
        s.folds=index-1+part(.18,cue.move*.91);
        s.zoom=mix(focus[index-1],focus[index],part(.5,cue.move));
        s.lift=mix(lift[index-1],lift[index],part(.5,cue.move));
        break;
      case 'present': s.zoom=focus[4]**(1-m);s.lift=lift[4]*(1-m); break;
      case 'inheritance': s.seat=m;s.zoom=1-.073*m;break;
      case 'bubbles':
        s.seat=1-part(0,2.2);
        s.zoom=(1-.073*s.seat)*interior**part(.6,5.6);
        s.bubbles=part(3.7,5.5);
        break;
      case 'realms':
        s.zoom=interior;
        s.bubbles=1-part(0,1.65);
        s.brood=part(.4,3.8);
        s.letter=part(2.1,4.6);
        break;
      case 'hell':
        s.letter=1-part(0,1.3);
        descend(s,at);
        break;
      case 'heaven':
        if(at<5.4) {
          descend(s,27*(1-part(0,5.4)));
          s.brood=0;
          s.zoom=1+(s.zoom-1)*(1-part(3.1,5.4));
        } else ascend(s,Math.max(0,at-7));
        break;
      case 'trap': ascend(s,30-8.1*part(3.5,11.5)); break;
      case 'suffering': {
        ascend(s,21.9*(1-part(0,7)));
        if(at>=7)s.heaven=null;
        s.red=part(8.6,11.4)*(1-part(18,23));
        s.knot=part(10,14);
        s.ripple=clamp((at-10)/17);
        s.zoom*=1-.20*part(12,27);
        s.extra=9*part(13,26);
        break;
      }
      case 'finding': case 'meditation':
        s.zoom=.8;
        s.extra=9;
        s.knot=s.ripple=1;
        if(cue.id==='meditation'){
          s.extra+=4*part(1.4,5.8);
          s.object=part(0,2.2);
        }
        break;
      case 'zazen': {
        const cycle=Math.min(3,at/6.5), count=Math.floor(cycle), u=cycle-count;
        const out=ease((u-.4)/.60), settled=(count+out)/3;
        s.breath=ease(u/.4)-out;
        s.zoom=.8+.2*settled+.049*s.breath;
        s.extra=13*(1-settled)**1.43;
        s.knot=1-settled;
        s.ripple=1;
        s.object=1-part(0,4.4);
        s.flow=1-.37*settled+.12*s.breath+.37*part(24,28);
        s.words=part(19.5,21)*(1-part(23.7,25.4));
        s.labels=part(25.4,28);
        break;
      }
      case 'perspective':
        s.angle=90*m;s.labels=1;s.mark=part(12.1,12.5); break;
      case 'whole':
        s.angle=90-10*m;s.labels=1-part(.1,2.45);s.mark=1-part(1.3,5.2); break;
      case 'mirror': s.angle=80+10*m;s.flow=1-.27*m;break;
      case 'sitting': s.angle=90*(1-m);s.flow=.73+.63*m;break;
    }
    if(angle!==null && cue.id==='perspective') {
      s.angle=angle;
      s.labels=1;
      s.mark=ease((angle-68)/20);
    }
    return s;
  }
  function textAt(s) {
    const id=cues[s.index].id;
    if(id==='hell' && s.at>10.6)return 'Without help, this can go on for a long time.';
    if(id==='suffering' && s.at<8.6)return 'Back to the Ontographic Present.';
    if(id==='zazen' && s.at>=24.5)return '修行　Where would we have to stand to see this differently?';
    if(id==='zazen' && s.at>=19.5)return 'Body and mind drop away. All four folds remain.';
    if(id==='perspective' && s.angle<87)return 'The upper crossings come toward you. The lower ones recede.';
    return cues[s.index].line;
  }
  return {cues,groups,evaluate,textAt};
})();
