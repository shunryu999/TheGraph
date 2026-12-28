// Each cue has a movement in seconds, a still interval, and a reading for
// the teacher. The fountain continues to run while a completed cue is held.
const Lesson = (() => {
  'use strict';
  const {clamp,ease,mix} = Thread;
  const cues = [];
  function cue(id, move, hold, title, line, note) {
    cues.push({id,move,hold,title,line,note});
  }
  cue('involution',0,4.5,'Involution',
    'Energy folds into matter, matter into life, life into mind.',
    'The Phylograph follows evolution as life branches through time. Its companion, the Ontograph, follows involution. Begin at the lower right. See how long you can keep your eye on one thread.');
  cue('energy',6.6,2.6,'Energy',
    'Out of nothing, a thread appears.',
    'Where did it begin? Where does it end? The edges of this picture mark the limit of what we can see. Both ends of the thread run beyond them.');
  cue('matter',4.3,2.7,'Matter',
    'Energy folds back on itself. Matter takes form.',
    'Watch the strand that was on its way out of the picture. Where did the second loop come from?');
  cue('life',4.3,2.7,'Life',
    'Matter folds again. Something lives.',
    'Pick out the boundary between living and nonliving matter. Follow that boundary with your finger. Where does it take you?');
  cue('mind',4.3,3.2,'Mind',
    'Life folds into mind. Now someone is looking.',
    'Can you find the one looking at this picture anywhere in the picture?');
  cue('recursion',6.2,4,'Mind sees Mind',
    'Your mind holds another mind’s picture of the universe.',
    'Everything we perceive, including this drawing of the levels, appears at the level of Mind. So the drawing you see already contains the conditions for another drawing. Shall we start again?');
  cue('realms',5,4,'The six realms　六道輪廻',
    'A mind can make a heaven. It can make a hell.',
    'At the center is 心, heart-mind. The six lobes suggest the realms of gods, asuras, humans, animals, hungry ghosts and hell beings. Think of a single room. How many of these worlds could we live in there?');
  cue('suffering',6.4,3,'Suffering',
    'Each new involvement draws the thread tighter.',
    'A world of my own making can come to feel like the only world there is. Watch how little room is left in the middle.');
  cue('breaking',2.7,2.7,'The breaking point',
    'Wound tightly enough, the thread can snap.',
    'This is one possible outcome. Now go back a moment, to when we are still caught in the knot.');
  cue('finding',3,5,'Finding ourselves',
    'If we’re lucky, we find ourselves tangled up. If we’re unlucky, we never find ourselves.',
    'Here I am, bound up in my own thread. I have just noticed it, and I have no idea what to do. What now?');
  cue('meditation',5.8,4,'Meditation',
    'Take an image as your object. A whole world grows around it.',
    'By meditation here I mean taking an object, perhaps an image or a god, and involving myself with it. What happens if I try to solve my predicament by forming one more universe?');
  cue('zazen',9.6,3.8,'Zazen',
    'Zazen is not meditation. In sitting still, involvement unwinds.',
    'Here the direction reverses. There is no new object to take up. Give the unwinding time. When it settles, count the original folds again.');
  cue('release',2.6,5.4,'Letting go',
    'If body and mind drop away, how can the whole still be here?',
    '解脱, liberation. 心身脱落, body and mind dropping away. 放下着, put it down. What looks like dissolution can also be complete reconciliation with the limitless whole. How can that be?');
  cue('ambassadors',2.3,5.5,'The Ambassadors',
    'What lies between the men’s feet?',
    'Hans Holbein the Younger, 1533. Look at the pale streak across the floor. Describe it before moving. What could become visible if we moved to the right of the painting?');
  cue('anamorphosis',6.8,4,'Anamorphosis',
    'The skull comes into focus. The rest of the room slips from view.',
    'The paint stayed where it was. Who moved? The passage here is a virtual oblique view of that same painting. Try running it backward.');
  cue('practice',2.6,5,'Practice　修行',
    'Where would we have to stand to see our own situation differently?',
    'We may feel like little minds inside frail bodies inside a dangerous universe. Could we also be the entirety, folded comfortably upon itself? The way to take up that position is 修行, practice.');
  cue('perspective',11.5,6,'One thread',
    'All four turns are equally wide. Mind is the farthest away.',
    'Follow the same strand through the turn. The crossings belonged to our view. Where is the boundary between Energy and Matter now? Drag the angle control back and forth to compare.');
  cue('whole',5.2,4.2,'The whole',
    'What if each of us is the universe, folded comfortably upon itself?',
    'Look again at the space between the turns. What, if anything, separates the one looking from the world being looked at?');
  cue('mirror',3.9,4.5,'Polishing the mirror',
    'Zen shifts our perspective. Buddhist practice tends to the folds of our own lives.',
    'There is a shift in how we see, and there is the everyday work of cleaning up our own Ontograph. What might polishing the mirror look like today?');
  cue('sitting',8.5,6,'Just sitting　只管打坐',
    'No craving for further involvement. No pushing away what arises.',
    'Let the fountain run. When a movement arises, it has room to pass. There is nothing to add and nothing to drive out.');
  const groups = [[0,'Involution'],[5,'Worlds within Mind'],[10,'Unwinding'],[13,'Perspective'],[18,'Just sitting']];

  function evaluate(index,seconds,time,angle=null) {
    const cue=cues[index];
    const t=cue.move ? clamp(seconds/cue.move) : 1;
    const part=(a,b)=>ease((t-a)/(b-a));
    const m=ease(t);
    const s={index,time,t,angle:0,zoom:1,folds:4,extra:0,petals:0,knot:0,pull:0,
      object:0,flow:1,trace:1,thread:1,art:0,view:0,letter:0,words:0,mark:0,labels:0};
    switch(cue.id) {
      case 'energy':
        s.folds=t<.12?4:1;
        s.thread=t<.12 ? 1-part(0,.11) : 1;
        s.trace=t<.12 ? 1 : clamp((t-.16)/.84);
        break;
      case 'matter': case 'life': case 'mind':
        s.folds=index-1+m;
        break;
      case 'recursion':
        s.zoom=1+2.05*part(0,.85);
        s.extra=4*part(.12,1);
        break;
      case 'realms':
        s.zoom=3.05+.25*m;
        s.extra=4-3*part(0,.61);
        s.petals=part(.42,1);
        s.letter=part(.57,1);
        break;
      case 'suffering':
        s.zoom=3.3+.35*m;
        s.extra=1+8*part(.12,1);
        s.letter=1-part(0,.28);
        s.petals=1-part(0,.52);
        s.knot=part(.03,.88);
        break;
      case 'breaking': case 'finding':
        s.zoom=3.65;
        s.extra=9;
        s.knot=1;
        s.pull=cue.id==='breaking' ? part(.46,.58) : 1-part(.2,.72);
        break;
      case 'meditation':
        s.zoom=3.65;
        s.extra=9+4*part(.25,1);
        s.knot=1;
        s.object=part(0,.38);
        break;
      case 'zazen':
        s.zoom=3.65-2.65*part(.32,1);
        s.extra=13*(1-part(.03,.96));
        s.knot=1-part(.07,.68);
        s.object=1-part(0,.31);
        s.flow=1-.48*m;
        break;
      case 'release':
        s.flow=.52;
        s.words=m;
        break;
      case 'ambassadors':
        s.flow=.52;
        s.thread=s.words=1-part(0,.45);
        s.art=part(.39,1);
        break;
      case 'anamorphosis':
        s.art=1;
        s.thread=0;
        s.view=m;
        break;
      case 'practice':
        s.view=1;
        s.art=1-part(0,.49);
        s.thread=part(.43,1);
        s.labels=part(.76,1);
        break;
      case 'perspective':
        s.angle=90*m;
        s.labels=1;
        s.mark=part(.08,.41);
        break;
      case 'whole':
        s.angle=90-26*m;
        s.labels=1-part(.02,.47);
        s.mark=1-part(.25,1);
        break;
      case 'mirror':
        s.angle=64-12*m;
        s.flow=1-.27*m;
        break;
      case 'sitting':
        s.angle=52*(1-m);
        s.flow=.73+.63*m;
        break;
    }
    if(angle!==null) {
      s.angle=angle;
      s.labels=1;
      s.mark=ease(angle/40);
    }
    return s;
  }
  // Pose the question before the image supplies an answer.
  function textAt(s) {
    if(s.index===14 && s.view<.87)return 'Move to the right. Keep your eye on the pale streak.';
    if(s.index===16 && s.angle<80)return 'As the thread tips forward, watch each crossing.';
    return cues[s.index].line;
  }
  return {cues,groups,evaluate,textAt};
})();
