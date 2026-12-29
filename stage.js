const theatreArt=(()=>{
  let serial=0,lastStep=0,start=[null,null];
  return function theatreArt(phase=0,moved=-1){
  const step=(Number(phase)||0)&3,final=step===3,prefix='ngTeaCurtain'+(++serial)+'-';
  const duration=800,now=typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
  const active=(moved===0||moved===1)&&Boolean(step&(1<<moved))&&
    !(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  // A second push replaces the SVG. Resume the other chair at its original time.
  if(!active||lastStep!==(step^(1<<moved)))start=[null,null];
  if(active)start[moved]=now;
  lastStep=step;
  const cue=active&&final,css=[],group=(key,content,vars='')=>
    '<g class="'+prefix+key+'"'+(key==='far'||key==='eyes'?' opacity="0"':'')+(vars?' style="'+vars+'"':'')+'>'+content+'</g>';
  const motion=(key,frames,time,delay='0ms',ease='linear')=>{
    css.push('@keyframes '+prefix+key+'{'+frames+'}.'+prefix+key+
      '{animation:'+prefix+key+' '+time+' '+ease+' '+delay+' both}');
  };
  if(active){
    const push=(key,frames,ease='ease-in-out')=>motion(key,frames,duration+'ms','var(--teaElapsed)',ease);
    // Turn through a front elevation. Each panel has its own depth and pivot.
    const pose=(key,matrix)=>push(key,'0%,68%,100%{transform:matrix(1,0,0,1,0,0)}34%{transform:matrix('+matrix+')}');
    push('roll','0%{transform:translate(-124px,0)}19%{transform:translate(-121px,1px) rotate(-1.3deg)}34%{transform:translate(-98px,4px)}55%{transform:translate(-49px,3px) rotate(1.1deg)}84%{transform:translate(1px,0) rotate(.5deg)}100%{transform:translate(0,0)}','cubic-bezier(.25,.35,.68,.94)');
    push('turn','0%{transform:scaleX(-1)}34%,100%{transform:scaleX(1)}','steps(1,end)');
    pose('pad','1.31,0,-.21,1,23,0');
    pose('leather','1.54,0,-.26,1,16.8,0');
    pose('grip','1.12,0,-.17,1,7,0');
    pose('rear','1,0,0,1,-1,1');
    pose('front','1,0,-.04,1,-10,0');
    pose('cushion','.94,.06,0,1,-8,0');
    pose('rail','.24,0,0,1,-40,0');
    push('near','0%,68%,100%{opacity:1}32%,36%{opacity:0}');
    push('far','0%,12%,56%,100%{opacity:0}28%,40%{opacity:1}');
    push('spark','0%,66%{opacity:0;transform:scale(.3)}82%{opacity:1;transform:scale(1.65)}100%{opacity:1;transform:scale(1)}');
  }
  if(cue){
    motion('glow','0%{opacity:0}55%{opacity:1}78%{opacity:.81}100%{opacity:1}','410ms','var(--teaCue)','ease-out');
    motion('warm','0%{opacity:.5}100%{opacity:1}','820ms','380ms','ease-out');
    motion('peek','0%{opacity:0;transform:translate(18px,-12px) scale(.68)}40%{opacity:1}76%{transform:translate(-1px,0) scale(1.015)}100%{opacity:1;transform:translate(0,0) scale(1)}','750ms','625ms','ease-out');
    motion('ears','0%{transform:translate(10px,15px) rotate(11deg)}45%{transform:translate(-3px,-3px) rotate(-5deg)}80%{transform:translate(1px,0) rotate(3deg)}100%{transform:translate(0,0)}','1110ms','660ms','ease-in-out');
    motion('eyes','0%,79%{opacity:1}84%,100%{opacity:0}','890ms','680ms');
    motion('blink','0%,79%{opacity:0}84%,100%{opacity:1}','890ms','680ms');
    motion('fall','0%{transform:translateY(var(--teaStart));opacity:0}9%{opacity:1}77%{opacity:1}94%{transform:translateY(var(--teaLand))}96%{transform:translateY(var(--teaBounce))}100%{transform:translateY(var(--teaLand));opacity:var(--teaDim)}','var(--teaDrop)','var(--teaCue)','cubic-bezier(.38,.16,.72,.84)');
    motion('drift','0%{transform:translateX(0)}16%{transform:translateX(var(--teaWind))}36%{transform:translateX(var(--teaBack))}55%{transform:translateX(var(--teaWind))}72%{transform:translateX(var(--teaBack))}93%,100%{transform:translateX(0)}','var(--teaDrop)','var(--teaCue)','ease-in-out');
    motion('twist','0%{transform:rotate(0deg) scaleY(.28)}17%{transform:rotate(115deg) scaleY(1)}32%{transform:rotate(187deg) scaleY(.14)}54%{transform:rotate(303deg) scaleY(1)}75%{transform:rotate(424deg) scaleY(.18)}89%{transform:rotate(555deg) scaleY(.96)}97%,100%{transform:rotate(630deg) scaleY(.42)}','var(--teaDrop)','var(--teaCue)','ease-in-out');
  }
  const paint=n=>'url(#'+prefix+n+')',
    range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),
    xy=(x,y,str,extra='')=>`<g transform="translate(${x} ${y}) ${extra}">${str}</g>`,
    d=(path,fill='none',edge='none',weight=1,opacity=1)=>`<path d="${path}" fill="${fill}" stroke="${edge}" stroke-width="${weight}" opacity="${opacity}"/>`,
    l=(path,edge,weight=1,opacity=1)=>d(path,'none',edge,weight,opacity),
    e=(x,y,rx,ry,fill,edge='none',weight=1,opacity=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${edge}" stroke-width="${weight}" opacity="${opacity}"/>`,
    c=(x,y,r,fill,edge='none',weight=1,opacity=1)=>e(x,y,r,r,fill,edge,weight,opacity),
    box=(x,y,w,h,r,fill,edge='none',weight=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="${weight}"/>`,
    stops=arr=>arr.map((a,i)=>{let [f,o='1']=a.split(' ');return `<stop offset="${i/(arr.length-1)}" stop-color="${f}" stop-opacity="${o}"/>`}).join(''),
    grad=(name,arr,x=0,y=1)=>`<linearGradient x2="${x}" y2="${y}" id="${prefix+name}">${stops(arr)}</linearGradient>`,
    glow=(name,arr)=>`<radialGradient id="${prefix+name}">${stops(arr)}</radialGradient>`,
    flip=(side,art)=>side?'<g transform="translate(900 0) scale(-1 1)">'+art+'</g>':art,
    gem=(x,y,s,clr='#fff1b8')=>xy(x,y,d('M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11',clr),'scale('+s+')'),
    rim='#30152b',gold='#f2b65b',ivory='#ffefbf',amber='#ad552a';
  const defs=
    grad('back',['#131231','#24225d','#39377b','#6b5497','#bb7196','#e69174'])+
    grad('water',['#8c5b96','#393572','#201e4a'])+
    grad('floor',['#643445','#995038','#d48348','#ad5d3f','#502234'])+
    grad('wood',['#321433','#8d3432','#ea8740','#9c4031','#37142c'],1,0)+
    grad('trim',['#ffeda8','#e19338','#963721','#e99340','#ffdb83'])+
    grad('gold',['#843221','#f6a647','#ffea96','#e09036','#723028'],1,.18)+
    grad('bronze',['#4d2034','#bc6635','#f4a94d','#78312b','#451831'],1,.08)+
    grad('plaque',['#571932','#8d2425','#49172a'])+
    grad('velvet',['#48112a','#a42629','#ee4325','#b41e25','#67132a','#35102c'],1,.15)+
    grad('drape',['#58102a','#d6241a','#f05226','#a71a1c','#510c27'])+
    grad('fold',['#330e2c','#8f1022','#d62b24','#801326','#38132b'],1,0)+
    grad('silk',['#490e2d','#a31c22','#ed4227','#b41623','#53122c'],.74,1)+
    grad('lamp',['#fff6c6 .68','#ffe390 .28','#ffb34c .11','#ffac41 0'])+
    grad('steel',['#51405c','#ffe9a0','#fff9e6','#c09378','#5e4455'],1,.16)+
    grad('seat',['#b54b48','#84324b','#582344','#371a38'],.18,1)+
    grad('sitting',['#dc6956','#9d394c','#5c2141'])+
    grad('linen',['#e69662','#ffe6b1','#fff4d5','#ffc982','#c46643'],1,.08)+
    grad('cup',['#c27561','#ffe0a0','#fff6d8','#efb972','#833f39'],1,.12)+
    grad('cane',['#a14922','#eb8d34','#f9bd55','#d67828','#7b3323'],1,.03)+
    grad('cat',['#ffbd52','#f2782d','#c53d28'],.3,1)+
    glow('shine',['#fffbb8 .96','#ffd365 .55','#ff8c23 .15','#ff7b22 0'])+
    glow('pool',['#fff4b5 .95','#ffde82 .63','#ffae4f .35','#ffb84e 0'])+
    glow('beam',['#ffe9ad .8','#ffcc6e .42','#ffb755 0'])+
    glow('fog',['#ffcc8c .46','#ff9f8a .15','#ef9584 0'])+
    glow('vignette',['#110828 0','#160d2e 0','#160822 .04','#0f041e .42']);
  const crane=(x,y,s)=>xy(x,y,
    d('M-24 0L-10-49H-2L-15 0M9 0L14-54H20L19 0M-29-53H35V-46H-29ZM-5-56L7-97L20-56H14L7-88L0-56Z','#312756')+
    l('M-18 -2L18-42H-8L16-5M-17-65L-39-64L-39-55H89L93-64H-17M-37-64L7-94L89-64M-16-64L7-93L68-64M-26-55H-40V-65M72-55V-17l3 2-3 3', '#302651',2.2)+
    l('M-36-62H89M-18-45L-6-44M-21-10H22M-18-32H20', '#57416d',1.6)+
    range(9,i=>l('M'+(-35+14*i)+' -63l7 7 7-7','#372c58',1.6))+
    box(-27,-54,12,12,1,'#2e254e')+box(21,-51,10,14,1,'#352952')+c(7,-96,2,'#fe8e6f')+c(7,-96,9,paint('fog')),'scale('+s+')');
  const harbor=box(0,0,900,365,0,paint('back'))+
    e(450,262,302,110,paint('fog'))+
    range(60,i=>{let x=135+(71*i+i*i*9)%633,y=74+(i*53+i*i*29)%143;return c(x,y,.55+(i*7%4)*.24,i%4?'#c5c7fc':'#ffdfa8','none',1,.34+(i%6)*.1)})+
    gem(306,151,.7)+gem(618,173,.62)+gem(534,110,.55)+gem(391,185,.46)+gem(500,212,.5)+
    d('M127 246Q203 202 250 227Q312 226 342 250Q400 233 436 242Q507 213 562 244Q669 209 775 232V305H127Z','#514274','none',0,.8)+
    d('M152 264L313 237L313 244L152 269ZM489 260L749 229L754 238L495 265Z','#8471a0','none',0,.68)+
    range(29,i=>{let x=131+22*i,y=239+(i*37)%45;return box(x,y,20+((i*3)%11),58,0,['#3a3467','#4e4176','#574175'][i%3])+
      range(5,k=>box(x+3+k*3,y+5+(k*11+i*3)%20,1.7,2.5,0,k%3?'#cf91a0':'#f4b46f'))})+
    crane(234,279,1.12)+crane(328,284,.68)+crane(635,278,.91)+crane(711,279,.72)+
    d('M99 291H801V314H99Z','#201a43')+box(100,294,710,54,0,paint('water'))+
    range(34,i=>{let x=110+(41*i+7*i*i)%671;return c(x,288-i%3,1.65,i%3?'#f0ad72':'#fae5ae')+l('M'+x+' '+(297+i%8)+'l7 0m-10 5h14m-7 4h6','#ffd294',1.15,.54)})+
    d('M375 298H561L553 306H396Z','#251d4e')+box(431,286,68,14,1,'#231d47')+
    l('M435 290h8m4 0h8m4 0h8m4 0h8m5 0h9','#ffb67f',2)+
    l('M150 330H750M150 340H750','#13132f',4)+
    range(21,i=>l('M'+(156+30*i)+' 331v10','#161533',2));
  const warm=art=>cue?group('warm',art):art;
  const deck=box(0,344,900,134,0,paint('floor'))+
    range(24,j=>l('M'+(59+j*34)+' 345L'+(-230+j*59)+' 478','#472031',1.6,.69))+
    range(96,j=>{let x=30+(j*73+j*j*19)%838,y=348+j*31%117;return l('M'+x+' '+y+'l'+Math.round((x-450)*.04)+' '+(1+j%10),j%4?'#ffe5ae':'#511e32',.66+(j%2)*.85,.19)})+
    l('M0 345H900M0 376H900M0 420H900M0 460H900','#562237',1.1,.55)+
    l('M0 377H900M0 421H900M0 461H900','#ffcd8e',.95,.41)+
    warm(e(450,400,409,76,paint('pool'),'none',1,final?.84:.6))+
    d('M301 74L335 74L529 409Q413 460 165 407Z',paint('lamp'),'none',1,.14)+
    d('M565 74H598L746 414Q521 462 381 409Z',paint('lamp'),'none',1,.15)+
    warm(d('M405 85H495L657 411Q436 488 247 411Z',paint('lamp'),'none',1,final?.38:.2));
  const curtain=side=>flip(side,
    d('M0 0H248C232 83 194 176 99 218Q161 292 166 364Q145 378 124 370Q93 393 70 378Q28 395 0 381Z',paint('velvet'),rim,4)+
    d('M51 0H211Q212 99 86 211Q127 144 137 0Z',paint('fold'))+
    d('M7 0H155Q157 124 73 213Q105 144 89 0Z',paint('velvet'))+
    d('M12 12H96Q110 143 62 223Q79 133 54 0Z',paint('fold'))+
    d('M65 210Q90 215 110 213Q153 294 159 363Q134 380 111 362Q108 280 65 210Z',paint('fold'))+
    d('M58 212Q86 219 89 226Q133 306 127 371Q100 391 74 373Q82 270 58 212Z',paint('velvet'))+
    d('M57 218Q84 277 82 378Q44 396 25 371L32 230Z',paint('fold'))+
    l('M229 65Q197 162 96 217Q154 288 162 360M221 66Q191 158 90 211Q151 292 156 357',gold,2.35)+
    l('M112 30Q133 133 76 202M183 61Q169 139 84 204M70 228Q102 302 94 367M113 247Q130 299 131 356','#fe7950',2.3,.55)+
    l('M31 209Q56 211 99 194M31 218Q60 219 105 201M33 225Q59 228 107 209','#542034',8)+
    l('M31 209Q56 211 99 194M31 218Q60 219 105 201M33 225Q59 228 107 209',gold,4.2)+
    l('M78 214Q95 224 91 248M87 211Q111 218 105 237','#deb15a',3.4)+
    range(2,i=>xy(90+i*15,244-i*10,c(0,0,6.5,paint('gold'),rim,1.7)+d('M-4 6Q-10 22-8 33L8 33Q9 16 4 6Z',paint('gold'),amber,1.5)+l('M-6 12H6M-7 29H8','#e77732',2)))+
    box(0,0,30,399,1,paint('wood'))+box(10,0,10,396,1,paint('gold'))+
    range(11,k=>xy(15,38+k*31,d('M0-8L5 0L0 8L-5 0Z','#973d36',ivory,1.2)))+
    box(0,386,41,21,3,paint('trim'))+box(0,407,53,26,1,paint('wood'))+
    box(0,433,67,10,1,paint('trim')));
  const valance=side=>flip(side,
    d('M0 -6H452V40Q338 112 285 63C226 110 159 125 105 68Q61 119 0 101Z',paint('drape'),rim,3)+
    d('M4 2Q66 48 118 32Q201 97 302 21Q362 48 445 2V29Q395 59 334 45Q206 127 116 59Q48 81 4 38Z','#791321')+
    l('M8 62Q56 105 108 54Q169 140 294 53Q344 94 447 29','#ff7a3d',4,.65)+
    l('M0 92Q73 106 106 60Q155 120 217 96Q250 86 284 59Q344 103 447 34',gold,3.8)+
    l('M115 56Q159 98 202 89Q259 77 304 39M12 11Q86 59 116 30M300 17Q351 44 393 15','#fc6338',2.4,.77)+
    range(14,i=>{let x=113+i*12,y=75+Math.sin((i+.4)*Math.PI/14)*31-i*.4;return l('M'+x+' '+y+'v6',gold,1.3)+c(x,y+7,2.15,'#ffbf67')})+
    xy(105,58,c(0,0,13,paint('gold'),rim,1)+c(0,0,8.5,'#9b1921',gold,2)+gem(0,0,.83)+l('M-3 12V34M3 12V34',gold,2.1)+
      d('M-4 26L-8 52H9L4 26Z',paint('gold'),amber,1.3)+c(0,26,5.5,paint('trim')))+
    l('M177 100Q290 186 385 70','#4a1a34',2)+
    range(8,i=>{let t=(i+.55)/8,x=Math.round(177*(1-t)*(1-t)+580*(1-t)*t+385*t*t),y=Math.round(100*(1-t)*(1-t)+372*(1-t)*t+70*t*t);
      return xy(x,y,l('M0 0V7','#522039',2)+box(-3,5,6,4,1,'#bb7247')+c(0,13,21,paint('shine'),'none',1,.65)+c(0,13,4.8,'#ffe7a0','#c68342',.9)+c(-1,12,2.7,'#fffde0'))}));
  const plaque=xy(450,50,
    d('M-119-27H119Q116-10 133-10V24Q116 23 115 39H-115Q-115 23-133 24V-10Q-116-10-119-27Z','#361335',rim,6)+
    d('M-119-32H119Q116-15 133-15V19Q116 18 115 34H-115Q-115 18-133 19V-15Q-116-15-119-32Z',paint('trim'),rim,3)+
    d('M-111-26H111Q110-10 126-9V12Q111 14 110 28H-110Q-111 14-126 12V-9Q-110-10-111-26Z',paint('plaque'),'#79282b',2)+
    d('M-106-21H106Q107-9 120-5V8Q106 10 104 23H-104Q-106 10-120 8V-5Q-107-9-106-21Z','none','#ffd87b',1.45)+
    range(2,i=>xy(0,0,l('M-60-11H-83L-93 0L-83 11H-60L-51 0H-74L-79 5M-93 0H-104',gold,1.8)+
        c(-92,0,3.2,gold)+gem(-68,1,.61),i?'scale(-1 1)':''))+
    '<text x="4" y="16" fill="#421027" stroke="#421027" stroke-width="2" font-size="41" letter-spacing="9" text-anchor="middle" font-weight="900">搭枱</text>'+
    '<text x="4" y="14" fill="#ffdf86" stroke="#ffcf6c" stroke-width=".65" font-size="41" letter-spacing="9" text-anchor="middle" font-weight="900">搭枱</text>'+
    gem(-105,-21,.66)+gem(109,22,.62));
  const chair=(right,inPlace)=>{
    const elapsed=now-start[+right],moving=inPlace&&start[+right]!==null&&elapsed>=0&&elapsed<duration;
    const part=(key,art)=>moving?group(key,art):art;
    const shadow=e(1,69,83,10,'#281328','none',1,.55)+e(-5,66,68,6,'#1c1021','none',1,.37);
    const rails=l('M-54-40L-48-13Q-45 0-38 0L7-6Q15-7 18 0L20 19',rim,9.5)+
    l('M-54-40L-48-13Q-45 0-38 0L7-6Q15-7 18 0L20 19',paint('steel'),5.3)+
    l('M-52-34L-48-18M-34 0L4-5','#fff0c0',1.5)+
    d('M-46-5L4-13Q11-13 13-6L-41 2Z','#b35f30',rim,2)+
    l('M-39-5L6-11','#ffbf64',2)+c(20,20,3.5,paint('gold'),rim,1);
    const frame=part('rear',
    l('M-44 17L-48 60H-28M42 11L51 57H35M-27 29H45',rim,10)+
    l('M-44 17L-48 60H-28M42 11L51 57H35M-27 29H45','#7e5166',5))+part('front',
    l('M-26 15L-37 65H-15M50 18L62 66H42',rim,10.5)+
    l('M-26 15L-37 65H-15M50 18L62 66H42',paint('steel'),6.5)+
    l('M-34 62L-26 27M55 45L59 61','#efbf87',1.25));
    const back=part('grip',
    d('M-46-68Q-47-82-35-82L-1-83Q10-83 11-73L15-55H-42Z','#c38552',rim,3)+
    d('M-39-69Q-40-76-33-76H-3Q5-75 4-68L-3-61L-38-63Z','#3a203b','#ffcea2',1.7)+
    l('M-46-69Q-45-81-35-81H-3Q7-81 9-75','#ffdea8',2.5))+part('pad',
    d('M-66-51Q-67-65-50-68L-5-69Q12-69 13-53L22 1L4 15L-40 19Q-54 19-55 5Z',paint('seat'),rim,3.5)+l('M-45-64L-8-67','#ffba80',1.45)+part('near',
    d('M-66-51Q-67-64-53-64L-47-59L-31 7L-38 16L-49 14L-57 0Z','#4d203f',rim,1.5)))+part('leather',
    d('M-49-58Q-49-63-40-64L0-65Q7-64 9-55L17-6Q16-2 9 0L-31 7Q-37 7-38-1Z',paint('seat'),'#ed996f',1.8)+
    range(4,j=>l('M'+(-41+j*12)+' -58l10 54','#dd8174',1.7,.62)+l('M'+(-39+j*12)+' -58l10 54','#551b3d',1.45,.77))+
    d('M-48-58Q-33-70 4-63L9-48L-42-43Z','#e09573','none',1,.14)+
    c(-14,-28,10,'#65213c','#e6a960',1.6)+
    l('M-21-28H-7M-18-32H-10M-18-24H-10',gold,1.6));
    const seat=part('cushion',
    d('M-45 4L15-6Q23-9 31-8L58-2Q67 0 67 10V18Q67 25 55 27L-30 30Q-50 30-50 17Z','#42213d',rim,3.4)+
    d('M-43 5L15-5Q25-8 39-4L61 1Q71 9 55 13L-25 17Q-48 15-43 5Z',paint('sitting'),'#d8806a',1.9)+
    d('M-33 18L58 15L65 10V18L55 23L-30 25Z','#7c2c47')+
    l('M-43 12Q-34 20-20 18L48 15L62 12','#ffba80',1.45));
    const far=moving?group('far','<g transform="scale(-1 1)">'+part('rail',rails)+'</g>'):'';
    const shine=inPlace?xy(6,-69,part('spark',gem(0,0,.65))):'';
    let model=shadow+part('turn',frame+back+seat+far+part('rail',rails)+shine);
    if(moving)model=group('roll',model,'--teaElapsed:'+(-Math.floor(elapsed))+'ms');
    return xy(right?(inPlace?626:750):(inPlace?274:150),372,model,
      'scale('+((right!==inPlace)?1:-1)+' 1)');
  };
  const pot=xy(407,299,
    e(-6,12,43,6,'#713833','none',1,.41)+
    l('M17-22Q38-39 39-17Q39-6 23-3',rim,9)+l('M17-22Q38-39 39-17Q39-6 23-3',ivory,4.8)+
    d('M-16-13Q-33-13-38-26L-53-28Q-43-22-41-12Q-37 1-21 3Z',paint('cup'),rim,2.5)+
    d('M-16-26Q-31-21-30-8Q-29 10-12 12H13Q29 7 27-10Q25-24 12-26Z',paint('cup'),rim,2.4)+
    d('M-24-23Q0-39 20-23Q11-17-24-23Z','#ffe4a9',rim,2.1)+
    c(-2,-32,4.6,'#eb9450',rim,1.7)+
    l('M-24-15Q0-9 23-15M-19 5Q-2 10 17 5','#48457a',2.3)+
    l('M-10 2Q-7-5 5-5M-3-2L-6-6','#47426e',1.35)+
    c(3,-5,3.2,'#cd402b')+c(8,-7,2.5,'#f35b32')+c(7,-2,2.2,'#da3925')+
    l('M-18-19Q-23-16-23-10','#fffde2',3));
  const basket=xy(494,291,
    e(1,18,46,6,'#693139','none',1,.4)+
    d('M-40-10V11C-35 25 34 25 40 11V-10Z',paint('cane'),rim,2.5)+
    l('M-39 0Q-2 14 39 0M-39 7Q0 22 39 7','#924627',1.65)+
    l('M-37 3Q0 17 38 3M-37 10Q0 24 37 10','#ffe193',1.4)+
    l('M-29-3V13M-9 1V18M18 0V17M32-5V12','#9f532d',1.2,.67)+
    e(0,-11,40,12,'#ffc362',rim,2.2)+e(0,-11,34,8.2,'#863420','#bf632c',1.4)+
    range(3,i=>xy(-19+i*19,i===1?-16:-11,d('M-11 2Q-13-7-6-7Q-4-14 1-10Q8-13 9-5Q14-2 9 4Q-1 8-11 2Z',paint('cup'),'#804038',1.55)+l('M-6-6L-3-2M2-9L2-4M7-5L5-2','#df9879',1.3)))+
    l('M-39-9Q1 9 39-9',gold,3.1)+
    range(3,i=>xy(-22+21*i,-23-i%2*9,
      d('M0 0Q-10-13 0-27Q8-39-3-50Q13-41 5-25Q0-14 4-1Z',ivory,'none',1,.37)+l('M-1-5Q-5-17 2-26','#fff1b5',1.45,.56))));
  const cup=(x)=>xy(x,321,e(0,9,23.5,5.2,'#7d3f40','none',1,.4)+
    e(0,6,21,5.8,'#ffe8ba',rim,1.85)+e(0,5,15,3,'#ebad75','#a36b58',1.1)+
    d('M-14-7Q-13 3-6 7H6Q13 3 14-7Z',paint('cup'),rim,1.9)+
    l('M-10 0Q0 4 10 0','#413c7b',2.1)+
    e(0,-7,14,4.4,'#fff1c7',rim,1.6)+e(0,-6.6,10.9,2.65,'#c56323')+l('M-6-7L-2-8','#ffe292',1.4));
  const table=
    e(449,430,117,22,'#451b2a','none',1,.47)+
    l('M387 358L379 423H397M511 358L519 423H501',rim,13)+
    l('M387 358L379 423H397M511 358L519 423H501',paint('bronze'),8)+
    d('M343 316L338 374Q341 383 356 379Q370 391 388 382Q406 395 422 385Q452 397 474 385Q497 394 512 382Q531 390 542 379Q554 381 561 374L556 316Z',paint('linen'),rim,2.6)+
    d('M349 326L356 378L363 335ZM380 335L388 382L394 339ZM414 342L421 385L427 342ZM464 342L474 386L480 341ZM504 337L512 382L518 334ZM533 331L541 378L547 326Z','#c47153','none',1,.42)+
    l('M340 368Q349 373 356 371Q375 383 389 374Q405 389 422 378Q451 391 474 378Q498 386 512 375Q530 381 541 372Q551 375 559 368','#b7432a',3.4)+
    l('M340 363Q350 368 356 366Q375 378 389 369Q406 383 422 373Q451 385 474 373Q498 381 512 370Q530 376 541 367Q552 370 559 363','#ce8744',1.25)+
    e(450,315,107,28,paint('linen'),rim,2.7)+e(450,314,101,24.7,'#ffedd0','#ce8b47',1.4)+
    e(450,314,96,22.3,'#ffdeb2','#f0aa59',1.2)+pot+basket+cup(396)+cup(505)+
    gem(385,290,.48)+gem(528,296,.43);
  const cuePart=(key,art,vars='')=>cue?group(key,art,vars):art;
  const cat=xy(449,417,cuePart('peek',
    e(0,23,69,9,'#291329','none',1,.51)+
    d('M-21 15Q-18-15 18-13Q44-11 48 11Q55 23 37 25L-27 25Z',paint('cat'),rim,2.5)+
    d('M-5 1Q22 1 24 18L7 24H-9Z',ivory)+
    l('M17-9Q13 0 18 5M28-7Q23-1 28 4M38-2Q33 1 35 6','#b3381e',3.5)+
    cuePart('ears',d('M-42-20L-44-37L-29-31Q-20-37-10-31L4-38L2-20Q10-5-3 4Q-21 16-40 4Q-50-4-42-20Z',paint('cat'),rim,2.6)+
    d('M-40-24L-41-32L-33-28ZM-6-28L1-33L-1-23Z','#c7433b')+
    d('M-42-6Q-35-15-28-11L-21-21L-16-9Q-7-14 2-8Q5 4-20 8Q-39 7-42-6Z','#fff1ce')+
    l('M-26-30L-24-24M-19-32L-18-26M-13-30L-12-25','#b94126',2.9)+
    cuePart('blink',l('M-37-12Q-33-8-29-12M-14-12Q-10-8-6-12',rim,2.1))+
    (cue?group('eyes',e(-33,-11,2.8,3.5,rim)+e(-10,-11,2.8,3.5,rim)+c(-34,-12,.86,ivory)+c(-11,-12,.86,ivory)):'')+
    l('M-25-4Q-22 0-20-5Q-18-1-15-5',rim,2.1)+
    d('M-24-8H-17L-20-4Z','#75302c')+
    l('M-35-4L-50-7M-33-1L-49 2M-9-4L8-7M-10-1L5 2',rim,1.13))+
    e(-31,16,13,7.8,ivory,rim,1.9)+e(-9,16,11,7.4,ivory,rim,1.9)+
    l('M40 9Q51 23 25 23H-4',rim,15)+l('M40 9Q51 23 25 23H-4','#f6822f',11.3)+
    l('M33 18L34 26M23 19L24 27M13 19L13 27','#ba3823',3.3)+l('M1 23H-5',ivory,10)));
  const lights=i=>'--teaCue:'+(380+Math.abs(i-9)*40)+'ms';
  const apron=box(0,468,900,52,0,paint('plaque'))+
    box(0,466,900,7,0,paint('trim'))+box(0,503,900,8,0,paint('trim'))+
    range(19,i=>xy(22+i*47.5,486,
      d('M-21 0L-12-8H12L21 0L12 8H-12Z','none','#b26936',1.3)+
      c(0,1,11,'#2b1428',gold,1.5)+c(0,0,7,'#965044',rim,1.6)+l('M-4-3Q-2-6 3-4','#df9963',1.5)+
      (final?cuePart('glow',c(0,0,7,'#ffe696',rim,1.6)+c(0,0,27,paint('shine'))+c(0,-1,5,'#fff7c2'),lights(i)):'')))+
    box(0,511,900,9,0,'#280f27');
  const confetti=final?range(45,i=>{
    let x=129+(i*79+3*i*i)%643,y=88+(i*67+7*i*i)%171;
    if(x<225||x>675)y+=24;
    const chip=d('M-2-5L3-4L2 5L-3 3Z',['#ffc942','#f55739','#fab5ac','#f8e5b4','#9ba5f9'][i%5])+l('M-2-4L2-3','#fff1b3',.8);
    if(!cue)return xy(x,y,chip,'rotate('+(i*149%180)+')');
    const wind=(i%2?-1:1)*(13+i*31%29),floor=379+i*71%82;
    const vars='--teaCue:'+(425+i*223%775)+'ms;--teaDrop:'+(3040+i*467%1510)+'ms;--teaStart:'+(65-y)+'px;--teaLand:'+(floor-y)+'px;--teaBounce:'+(floor-y-5)+'px;--teaWind:'+wind+'px;--teaBack:'+(-wind*.75)+'px;--teaDim:'+(i%3?0:.7);
    // The streamers emerge from behind the valance and settle on the boards.
    return xy(x,y,group('fall',group('drift',xy(0,0,group('twist',chip),'scale('+(i%2?-1:1)+' 1)')),vars));
  }):'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 520" role="img" aria-label="广式茶楼小戏台，戏名搭枱。${final?'两把巴士椅都已就位，茶桌下趴着橘白猫。':(step?(step&1?'左':'右')+'椅已就位。':'左右两把巴士椅都背向桌子。')}" style="display:block;width:100%;height:auto;pointer-events:none" font-family="Station,STKaiti,KaiTi,SimSun,serif" stroke-linecap="round" stroke-linejoin="round">
    <defs>${defs}${active?'<style>@media (prefers-reduced-motion:no-preference){'+css.join('')+'}</style>':''}</defs>
    ${harbor}${deck}${confetti}${curtain(0)}${curtain(1)}${valance(0)}${valance(1)}${plaque}
    ${chair(false,!!(step&1))}${chair(true,!!(step&2))}${table}${final?cat:''}${apron}
    ${box(0,0,900,520,0,paint('vignette'))}
    ${final?range(19,i=>cuePart('glow',c(22+i*47.5,485,4.8,'#fff4a9')+c(22+i*47.5,485,18,paint('shine')),lights(i))):''}
  </svg>`;
  };
})();
