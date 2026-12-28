// Original contour in a coordinate system anchored at the head and
// sacrum. Robe, crossed legs and the oval of the thumbs share that axis.
const Sitting = (() => {
  'use strict';
  const shape=new Path2D(
    'M0 -173 C-81 -173 -122 -116 -116 -39 C-137 -60 -146 7 -115 38 '+
    'Q-110 49 -100 47 Q-89 89 -72 106 L-74 155 Q-114 158 -143 186 '+
    'C-214 215 -287 193 -329 299 Q-351 349 -362 471 '+
    'C-375 546 -403 596 -399 678 Q-420 788 -390 869 L-363 939 '+
    'Q-411 994 -526 1024 C-607 1047 -727 1130 -716 1234 '+
    'C-706 1344 -621 1362 -526 1349 Q-338 1327 -208 1297 '+
    'C-115 1272 55 1350 253 1341 Q435 1340 559 1355 '+
    'C672 1361 732 1305 718 1201 Q696 1084 549 1032 '+
    'C438 996 398 980 363 939 L390 869 Q420 788 399 678 '+
    'C403 596 375 546 362 471 Q351 349 329 299 '+
    'C287 193 214 215 143 186 Q114 158 74 155 L72 106 '+
    'Q89 89 100 47 Q110 49 115 38 C146 7 137 -60 116 -39 '+
    'C122 -116 81 -173 0 -173Z');
  const details=new Path2D(
    // Chin, neck and overlapping collar.
    'M-74 103 Q-30 152 0 151 Q30 152 74 103 M-112 -29 L-104 3 M112 -29 L104 3 '+
    'M-74 155 C-124 195 -39 266 4 303 M74 155 Q107 204 -124 416 '+
    'M136 185 Q112 279 -207 582 M-145 187 Q-138 235 -41 355 '+
    // Sleeves around the forearms and the drape of the kesa.
    'M-261 368 Q-219 489 -241 590 C-252 662 -200 778 -182 840 '+
    'M260 368 Q218 489 241 590 C252 662 200 778 182 840 '+
    'M-395 650 C-352 796 -265 894 -197 892 M-347 534 Q-313 675 -278 726 '+
    'M396 649 C355 789 272 891 197 892 M349 534 Q313 675 279 727 '+
    'M-357 937 Q-321 1002 -182 989 M357 937 Q321 1002 182 989 '+
    'M-213 691 C-144 674 115 519 232 426 M-202 737 C-25 684 144 569 217 490 '+
    'M-224 812 Q-86 787 39 722 M101 740 Q177 714 215 655 '+
    // Two cuffs and the cosmic mudra.
    'M-243 891 Q-178 817 -147 836 Q-204 914 -169 984 Q-194 983 -219 954 '+
    'M243 891 Q178 817 147 836 Q204 914 169 984 Q194 983 219 954 '+
    'M-157 856 C-108 894 -77 808 0 829 C77 808 108 894 157 856 '+
    'M0 830 Q-7 858 -47 861 Q-98 868 -89 901 C-78 933 72 933 89 901 '+
    'Q98 868 47 861 Q7 858 0 830 M-171 953 C-72 1015 83 1015 171 953 '+
    'M-111 942 Q-25 969 85 942 '+
    // Leg folds.
    'M-539 1035 Q-377 1004 -237 1060 Q-140 1090 -48 1110 '+
    'M535 1031 Q414 1011 317 1035 C190 1072 164 1135 39 1156 '+
    'M-553 1225 Q-406 1155 -193 1164 C-5 1172 257 1271 504 1234 '+
    'M-335 1293 C-204 1283 -61 1170 18 1190 M-184 1278 Q-123 1247 -59 1230 '+
    'M-656 1212 Q-637 1135 -539 1112 M644 1213 Q609 1109 524 1105 '+
    'M180 1175 Q345 1125 461 1150');
  const face=new Path2D('M-83 -20 Q-57 -32 -20 -20 M83 -20 Q57 -32 20 -20 '+
    'M-73 -1 Q-48 11 -25 2 M73 -1 Q48 11 25 2 M0 5 L-9 42 L5 46 M-24 76 Q0 83 24 76');
  function draw(c,g,s) {
    const {path,inEnd,outStart,cx,cy,unit}=g;
    const root=(path[inEnd].y+path[outStart].y)*.5;
    const scale=(root-cy)/1095;
    const pulse=.5+.5*Math.cos(s.time*.91);
    c.save();
    c.translate(cx,cy);
    c.scale(scale*(1+.006*pulse),scale);
    c.lineCap=c.lineJoin='round';
    const fill=c.createLinearGradient(0,-180,0,1180);
    fill.addColorStop(0,'#2b1562c4');fill.addColorStop(.49,'#311366b5');fill.addColorStop(1,'#1c0e4ba3');
    c.fillStyle=fill;c.globalAlpha=s.seat;c.fill(shape);
    const stroke=(p,width,color,alpha)=>{
      c.globalAlpha=alpha*s.seat;
      c.lineWidth=width*unit/scale;
      c.strokeStyle=color;c.stroke(p);
    };
    for(const width of [23,13,7,4]){
      stroke(shape,width,'#9f3cff',.08+1/width);
      stroke(details,width*.54,'#a03bff',.05+.64/width);
    }
    stroke(shape,2.75,'#c27aff',.98);
    stroke(shape,1.08,'#f7dcff',.97);
    stroke(details,1.42,'#d492ff',.89);
    stroke(details,.48,'#ffe4ff',.86);
    stroke(face,1.06,'#edbfff',.82);
    c.restore();
    Space.light(c,cx,root,unit*(18+6*pulse),'#ffb894',s.seat*.78);
    c.globalAlpha=s.seat;
    c.beginPath();c.arc(cx,root,2.1*unit,0,Math.PI*2);c.fillStyle='#fff7db';c.fill();
    c.globalAlpha=1;
  }
  return {draw};
})();
