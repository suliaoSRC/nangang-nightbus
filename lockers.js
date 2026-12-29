const lockerArt=(progress=0)=>{
  const open=progress===5,n=Math.max(0,Math.min(4,progress|0)),id='ngLock'+(open?'O':n)+'_',url=k=>'url(#'+id+k+')',
    repeat=(count,paint)=>Array.from({length:count},(_,i)=>paint(i)).join(''),
    stops=cs=>cs.map((s,i)=>{let [c,a=1]=s.split(' ');return `<stop offset="${i/(cs.length-1)}" stop-color="${c}" stop-opacity="${a}"/>`}).join(''),
    linear=(name,cs,x=0,y=1)=>`<linearGradient id="${id+name}" x2="${x}" y2="${y}">${stops(cs)}</linearGradient>`,
    radial=(name,cs)=>`<radialGradient id="${id+name}">${stops(cs)}</radialGradient>`,
    bolt=(x,y,r=3)=>`<g transform="translate(${x} ${y}) rotate(${(x*7+y*4)%150})"><circle r="${r+.8}" fill="#16132d"/><circle r="${r}" fill="${url('bolt')}"/><path d="M-${r*.7} 0h${r*1.4}" stroke="#302441" stroke-width="1.05"/></g>`,
    paw=(x,y,s,a,color)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="${color}">
      <path d="M-9 4Q-3 -5 0 -4Q5 -5 10 4C16 12 8 15 3 13Q0 12 -4 13C-10 15 -15 12 -9 4Z"/>
      <ellipse cx="-14" cy="-4" rx="3.7" ry="5" transform="rotate(-32 -14 -4)"/><ellipse cx="-5" cy="-12" rx="4.2" ry="5.8" transform="rotate(-14 -5 -12)"/>
      <ellipse cx="5.7" cy="-12.2" rx="4.1" ry="6" transform="rotate(14 5.7 -12.2)"/><ellipse cx="14" cy="-4" rx="3.6" ry="5.1" transform="rotate(33 14 -4)"/></g>`,
    shine=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff6bd"/>`,
    hinge=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 2h10v27H0z" fill="#10142d"/><rect width="8" height="26" rx="2" fill="${url('hinge')}"/><path d="M0 7h8M0 18h8" stroke="#171934" stroke-width="1.7"/></g>`,
    vent=(x,y,w)=>`<g transform="translate(${x} ${y})">${repeat(3,i=>`<g transform="translate(0 ${i*7})"><rect width="${w}" height="4" rx="2" fill="#171933"/><path d="M2 4.3h${w-4}" stroke="#93afeb" opacity=".65"/><path d="M2 -.5h${w-4}" stroke="#1f2d5a"/></g>`)}</g>`,
    wear=(seed,count,w,h)=>repeat(count,i=>{let x=(i*83+seed*37+i*i*13)%w,y=(i*i*31+seed*61+i*7)%h;return `<path d="M${x} ${y}l${i%9+1} -${i%4}" opacity=".${12+i%14}" stroke="${i%3?'#b4c5f8':'#090f37'}" stroke-width="${i%4?.65:1.3}"/>`}),
    plate=(x,y,value,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">
      <rect x="-1" y="3" width="66" height="37" rx="4" fill="#13142d"/>
      <rect width="64" height="36" rx="3.5" fill="${url('plate')}" stroke="#211936" stroke-width="1.6"/>
      <rect x="3" y="3" width="58" height="29" rx="2" fill="none" stroke="#925439" stroke-width="1"/>
      <text x="32" y="27" text-anchor="middle" font-size="26" font-weight="800" font-family="Georgia,serif" fill="#422237">${value}</text>
      ${bolt(8,18,2)}${bolt(56,18,2)}<path d="M3 1H59" stroke="#fff0ba" stroke-width="1.4"/></g>`,
    small=(i,x,y)=>`<g transform="translate(${x} ${y})">
      <rect x="-4" y="-3" width="159" height="148" rx="5" fill="#0d1129" stroke="#687ab0" stroke-width="1.5"/>
      <rect width="150" height="140" rx="4" fill="${url('door'+i%2)}"/>
      <path d="M1 137V2H148M7 6H143" stroke="#a6b9f3" stroke-width="1.5" opacity=".67" fill="none"/>
      <path d="M149 1V138H3" stroke="#151e45" stroke-width="3" fill="none"/>
      <path d="M0 16V1H149V8L57 117H6L96 16Z" fill="#c8ceff" opacity=".047"/>
      <rect x="9" y="9" width="131" height="121" rx="2" fill="none" stroke="#243769" stroke-width=".9"/>
      <path d="M13 130H136M140 10V129" stroke="#9ba9df" opacity=".43"/>${wear(i,21,139,130)}
      ${hinge(-3,16)}${hinge(-3,97)}${plate(18,18,'0'+i,.97)}${vent(21,101,54)}
      <g transform="translate(119 69)">
        <rect x="-15" y="-26" width="30" height="58" rx="9" fill="#151e42" stroke="#778fce" stroke-width="1.3"/>
        <rect x="-12" y="-24" width="24" height="53" rx="8" fill="${url('catch')}"/>
        <circle cy="-9" r="8.7" fill="#12152f"/><circle cy="-10" r="7.5" fill="${url('bolt')}"/><path d="M-1-14h2l.8 9h-3.6z" fill="#28203a"/>
        <rect x="-8" y="4" width="16" height="19" rx="5" fill="#10132b"/>
        <path d="M-6 6h12v12l-12 4Z" fill="${url('brass')}"/><path d="M-5 7h10" stroke="#ffdc8d" stroke-width="1.3"/>
      </g>
      <path d="M25 8h18l-4 2H24ZM6 56v25l2-9v-9ZM81 135h11l-3-2h-6Z" fill="#c8d1eb" opacity=".5"/>
      ${i===1?`<g transform="translate(119 59) rotate(11)"><path d="M0 0Q-8 2-3 18Q6 27 5 8" fill="none" stroke="#16162b" stroke-width="3.6"/><path d="M0 0Q-8 2-3 18Q6 27 5 8" fill="none" stroke="#e6ba74" stroke-width="1.5"/><path d="M-3 17L-12 32" stroke="#bc493e" stroke-width="3"/><path d="M-17 29h11l4 11-5 12h-10l-5-12Z" fill="#d24d38" stroke="#271936" stroke-width="2"/><circle cx="-12" cy="34" r="2" fill="#552339"/><path d="M-18 40H-6M-12 40v9" stroke="#ffca79" stroke-width="1.3"/></g>`:''}
      ${i===2?`<g transform="translate(99 113) rotate(-19)"><path d="M-13-6l9 1 6-9 3 10 10 2-8 6 2 10-9-5-9 4 2-10Z" fill="#edb578" stroke="#ffedbb" stroke-width="1.2"/><path d="M-8-3l15 8" stroke="#ba5d44"/></g>`:''}
      ${i===3?`<g transform="translate(23 67) rotate(-9)"><path d="M1 2h64v29H1Z" fill="#151c38" opacity=".6"/><path d="M0 0h65v27L47 28 14 27H0Z" fill="#f8d89a"/><path d="M0 3h65v4H0Z" fill="#c84938"/><path d="M5 12h28M5 16h19M5 21h35M47 0v27" stroke="#824939" stroke-width="1.1" stroke-dasharray="3 1"/><circle cx="55" cy="16" r="6" fill="none" stroke="#cb4434" stroke-width="2"/><path d="M17-5h24l-1 11H18Z" fill="#e6ceb1" opacity=".77"/></g>`:''}
      ${i===4?`<g opacity=".68">${paw(45,73,.63,-29,'#162149')}${paw(82,92,.55,-7,'#171d42')}</g>`:''}
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="100%" role="img" aria-label="${open?'第五号柜已经打开，里面有盖着两枚猫爪印的金色信封':'南岗站失物招领处，五号柜密码面板已亮起'+n+'盏灯'}" style="display:block;width:100%;height:auto;max-width:100%;pointer-events:none" font-family="'Noto Serif CJK SC','Songti SC','SimSun',serif" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    ${linear('sky',['#111433','#253272','#7165ad','#c68586','#2d346c'])}
    ${linear('floor',['#1b193a','#333460','#0d1229'])}
    ${linear('case',['#8295cb','#42588f','#354779','#273967','#181d44'])}
    ${linear('door0',['#6a82c7','#435fae','#344c92','#283a76'],.32,1)}
    ${linear('door1',['#7c90cb','#5669b0','#424e95','#303673'],.18,1)}
    ${linear('main',['#905366','#50509a','#323e91','#26306a','#1d244e'],.1,1)}
    ${linear('plate',['#fff2b7','#ffda8c','#c27a43','#a45c35'],.28,1)}
    ${linear('brass',['#76432f','#fbae54','#ffedaf','#d18741','#6b3732'],1,.12)}
    ${linear('bolt',['#fbf2da','#be9671','#744634'])}
    ${linear('hinge',['#24274b','#68799c','#d7b392','#747290','#172043'],1,0)}
    ${linear('catch',['#838bc0','#4a5181','#262952'])}
    ${linear('panel',['#b47352','#71404a','#3c2840','#d18750'])}
    ${linear('drum',['#0c0d24','#3d3853','#222440','#0a0b1d'])}
    ${linear('cavity',['#0c0c23','#251933','#4d2841','#ab5140'])}
    ${linear('side',['#a56c51','#7a4340','#311938'],1,0)}
    ${linear('paper',['#fff1b6','#ffce78','#eb9241'])}
    ${linear('light',['#ffdf88 .75','#ffbd56 .26','#ffae4f 0'])}
    ${linear('pool',['#fff6af .6','#ec7954 .22','#f79c57 0'])}
    ${radial('glow',['#fff7b6 .96','#ffc053 .57','#ff781b .16','#ff7421 0'])}
    ${radial('hot',['#fffbdb','#ffd65f .76','#ff9c22 0'])}
    ${radial('blue',['#acccff .97','#7986ff .49','#637aff 0'])}
    ${radial('vignette',['#0b0921 0','#0b0921 0','#0b0921 .055','#07051d .43'])}
  </defs>
  <rect width="800" height="460" fill="${url('sky')}"/>
  <!-- Lights on the far platform, softened by the rainy glass. -->
  <path d="M0 128h30V80h55v41h36v101h588V83h24v53h25v-35h42v223H0Z" fill="#232449"/>
  ${repeat(12,j=>`<g transform="translate(${j%2?706+(j*39)%95:(j*23)%102} ${112+j*17})">
    <ellipse rx="${j%3?13:22}" ry="${j%3?14:22}" fill="${url(j%2?'glow':'blue')}"/><circle r="${j%4+2}" fill="${j%2?'#ffce9c':'#bad2ff'}" opacity=".63"/></g>`)}
  <path d="M0 218L800 201V328H0Z" fill="#3f4475"/>
  ${repeat(10,i=>`<g transform="translate(${i*83-20} 223)"><rect width="69" height="46" rx="5" fill="#161b43"/><rect x="2" y="2" width="65" height="37" rx="4" fill="#d09b95"/><rect x="2" y="2" width="65" height="10" fill="#ffdb9e"/><path d="M33 2V39M3 21H65" stroke="#6a5371" stroke-width="3"/></g>`)}
  <path d="M0 279H800V297H0Z" fill="#ad3d46"/><path d="M0 278H800M0 300H800" stroke="#f69471" stroke-width="2"/>
  <path d="M0 326H800M0 338H800" stroke="#101431" stroke-width="8"/>
  ${repeat(62,i=>`<path d="M${i%2?690+i*i%135:(i*53)%119} ${i*59%349}l-4 ${7+i%23}" stroke="#ceddff" stroke-width="${i%3?.75:1.6}" opacity=".${14+i%29}"/>`)}
  <path d="M23 0H36V354H23ZM738 0H746V348H738ZM0 78H800V89H0ZM0 301H800V309H0Z" fill="#101436"/>
  <path d="M35 72V305M747 79V299M0 88H800" stroke="#858ecc" stroke-width="2"/>
  <path d="M0 0H800V49L0 61Z" fill="#121430"/><path d="M0 36H800M0 56H800" stroke="#393b6d" stroke-width="6"/>
  <path d="M0 18H800" stroke="#20254a" stroke-width="4"/>
  <rect y="349" width="800" height="111" fill="${url('floor')}"/>
  ${repeat(8,i=>`<path d="M${i*116} 349L${i*190-246} 460" stroke="#545b90" stroke-width="1.4" opacity=".65"/>`)}
  <path d="M0 362H800M0 384H800M0 421H800" fill="none" stroke="#686091" opacity=".45"/>
  <path d="M722 350h30l21 110h-60ZM42 354h22L29 460H0Z" fill="${url('pool')}" opacity=".68"/>
  <ellipse cx="381" cy="417" rx="337" ry="21" fill="#090c24" opacity=".83"/>
  <!-- Cast-iron enclosure. -->
  <path d="M67 49L79 34H679L697 52V403L688 417H71Z" fill="#121735" stroke="#0d1024" stroke-width="5"/>
  <path d="M69 54L79 36H677L693 53Z" fill="#7388b5"/><path d="M78 39H677" stroke="#b3b3d2" stroke-width="2"/>
  <rect x="68" y="49" width="624" height="355" rx="8" stroke="#8e91b0" stroke-width="2" fill="${url('case')}"/>
  <path d="M73 59H687M81 401H682" stroke="#151b46" stroke-width="5"/>
  <path d="M73 53V396M688 53V396" stroke="#bdc5e9" opacity=".58" stroke-width="2"/>
  <path d="M78 405H689L684 414H82Z" fill="#202750"/>
  <path d="M89 406H660" stroke="#7d7893" stroke-width="1.6"/>
  <path d="M91 42l-13 7M599 38h40l-10 4h-21M100 392h46l-19 3h-15M520 398h26l-12-3" fill="#c5b9b7" opacity=".7"/>
  <rect x="82" y="78" width="590" height="305" rx="7" fill="#10152d" stroke="#192045" stroke-width="4"/>
  <rect x="87" y="48" width="311" height="27" rx="3" fill="#1a2345" stroke="#c29660" stroke-width="1.5"/>
  <path d="M98 58H115M98 64H115M371 58H388M371 64H388" stroke="#d2a66c" stroke-width="2"/>
  <text x="241" y="67" fill="#ffdfaa" text-anchor="middle" letter-spacing="4" font-size="15.8" font-weight="700">南岗站 · 失物招领</text>
  ${small(1,90,86)}${small(2,250,86)}${small(3,90,235)}${small(4,250,235)}
  ${[82,412,682].map(x=>[68,393].map(y=>bolt(x,y,3.2)).join('')).join('')}
  <path d="M408 81V382" stroke="#7994d5" stroke-width="2"/>
  <rect x="414" y="78" width="260" height="306" rx="7" fill="#100f23" stroke="#b98353" stroke-width="3"/>
  ${open?`
    <rect x="419" y="83" width="247" height="295" fill="${url('cavity')}"/>
    <path d="M419 84L445 109V351L419 378Z" fill="#45253c"/><path d="M666 84L640 109V351L666 378Z" fill="${url('side')}"/>
    <path d="M419 378L445 351H640L666 378Z" fill="#bf7050"/>
    <rect x="444" y="108" width="197" height="244" rx="2" fill="none" stroke="#e7904d" opacity=".37" stroke-width="2"/>
    ${vent(513,127,61)}
    <ellipse cx="544" cy="235" rx="159" ry="163" fill="${url('glow')}"/>
    <ellipse cx="542" cy="343" rx="113" ry="11" fill="#421831" opacity=".85"/>
    <ellipse cx="544" cy="354" rx="117" ry="18" fill="${url('glow')}" opacity=".66"/>
    <g transform="translate(544 269) rotate(-6)">
      <rect x="-104" y="-64" width="212" height="136" rx="3" fill="#291329" opacity=".6"/>
      <rect x="-106" y="-68" width="212" height="134" rx="3" fill="${url('paper')}" stroke="#894025" stroke-width="2"/>
      <path d="M-104 64L-10-5Q0-13 10-5L104 64Z" fill="#f5ad53" stroke="#bf6837" stroke-width="1.8"/>
      <path d="M-105 -60L-8 16Q1 21 11 14L105-61V-66H-105Z" fill="#a54021" opacity=".54"/>
      <path d="M-105 -67L-10 7Q0 16 11 7L105-67Z" fill="#ffdd82" stroke="#b8642d" stroke-width="1.6"/>
      <path d="M-102-66H102M-103-63V47M-99 63H91" stroke="#fff6c6" stroke-width="2"/>
      <g transform="translate(0 -21) rotate(-4)">
        <rect x="-43" y="-14" width="86" height="27" fill="none" stroke="#af3827" stroke-width="2.3"/>
        <text text-anchor="middle" y="6" font-weight="900" font-size="18" fill="#a33123" letter-spacing="2">跨年交接</text>
      </g>
      ${paw(-65,22,.69,-20,'#954335')}${paw(61,31,.75,17,'#954335')}
      <circle cy="14" r="18" fill="#793122"/><circle cy="11.5" r="17.2" fill="#c5412a" stroke="#923323" stroke-width="1.8"/>
      <circle cy="11.5" r="13.4" fill="none" stroke="#ff9360" stroke-width="1.2"/>
      <path d="M0 6C-10-4-15 10 0 19C15 10 10-4 0 6" fill="#ffe19c"/>
    </g>
    ${shine(454,191,1.2)}${shine(477,171,.55)}${shine(624,169,.8)}${shine(655,299,1)}
    <path d="M440 375L648 375L705 460H394Z" fill="${url('pool')}" opacity=".65"/>
    <path d="M666 83L754 49L763 51V414L752 417L666 377Z" fill="#1c1b38" stroke="#0d1028" stroke-width="4"/>
    <path d="M668 85L750 54V411L668 375Z" fill="${url('side')}" stroke="#f0ae64" stroke-width="2.2"/>
    <path d="M678 95L743 75V388L678 364Z" fill="#343052" stroke="#df8051" stroke-width="2"/>
    <path d="M686 103L736 88V377L686 356Z" fill="#272445"/>
    <path d="M753 52V415M762 57V409" stroke="#8383b4" stroke-width="2"/>
    ${hinge(664,103)}${hinge(664,318)}
    <g transform="translate(711 143) scale(.6 1) translate(-32 -18)">${plate(0,0,'05')}</g>
    <path d="M716 203h15v61h-15Z" fill="#1b1935" stroke="#c58956" stroke-width="1.5"/>${bolt(724,211)}${bolt(724,255)}
    <path d="M761 189h8v20h-8M761 265h8v20h-8" fill="#a9613c"/>
    <path d="M766 199H778V276H766" stroke="url(#${id}brass)" stroke-width="8" fill="none"/>`:`
    <rect x="419" y="84" width="249" height="294" rx="4" fill="${url('main')}" stroke="#16162d" stroke-width="2"/>
    <path d="M420 376V86H666M427 369H659V93" fill="none" stroke="#9996c1" stroke-width="1.7"/>
    <rect x="429" y="94" width="229" height="274" rx="3" fill="none" stroke="#d49c5f" stroke-width="1.5"/>
    <path d="M436 114V101H455M436 345V361H455M651 114V101H632M651 345V361H632" fill="none" stroke="#caa578" stroke-width="2"/>
    <path d="M429 155L488 94H574L429 245Z" fill="#adc4ff" opacity=".053"/>
    <g transform="translate(431 94)">${wear(15,41,211,263)}</g>
    ${hinge(663,102)}${hinge(663,320)}
    ${plate(497,107,'05',1.42)}
    <path d="M450 132h32m-25 5h25M603 132h32m-32 5h25" fill="none" stroke="#ebbc75" stroke-width="1.7"/>
    <g transform="translate(450 185)">
      <rect x="-3" y="3" width="148" height="93" rx="9" fill="#111327" opacity=".92"/>
      <rect width="143" height="89" rx="7" fill="${url('panel')}" stroke="#151329" stroke-width="2.5"/>
      <rect x="3" y="3" width="137" height="83" rx="5" fill="#3b2b45" stroke="#f4bf76" stroke-width="1.1"/>
      <rect x="8" y="27" width="127" height="51" rx="4" fill="#100e24" stroke="#c68a52" stroke-width="1.4"/>
      ${bolt(9,9,2.5)}${bolt(134,9,2.5)}${bolt(9,81,2.5)}${bolt(134,81,2.5)}
      ${repeat(4,i=>`<g transform="translate(${25+31*i} 0)" data-led="${i<n?'on':'off'}">
        <rect x="-12.5" y="30" width="25" height="45" rx="3.4" fill="${url('drum')}" stroke="#903f3c" stroke-width=".8"/>
        <path d="M-11 35H10M-11 70H10" stroke="#a09293" stroke-width="1" opacity=".58"/>
        <path d="M-7 52.5H7" stroke="${i<n?'#ffdaa0':'#726984'}" stroke-width="3.5"/>
        <circle cy="16" r="7.5" fill="#120f25" stroke="#bb8457" stroke-width="1.4"/>
        <circle cy="16" r="4.7" fill="${i<n?'#ffb735':'#54435c'}"/>
        ${i<n?`<circle cy="16" r="18.5" fill="${url('hot')}"/><circle cy="16" r="3.8" fill="#fff9c4"/>`:''}
        <path d="M-3 14q1-2 4-2" stroke="#fff0ce" stroke-width="1.35" opacity=".75" fill="none"/>
      </g>`)}
    </g>
    <g transform="translate(624 228)">
      <rect x="-16" y="-60" width="33" height="124" rx="13" fill="#13132b"/>
      <rect x="-15" y="-62" width="30" height="121" rx="13" fill="${url('plate')}" stroke="#663534" stroke-width="2"/>
      <rect x="-12" y="-55" width="24" height="108" rx="9" fill="#5f3036"/>
      <path d="M0-39H9V41H0" fill="none" stroke="#261933" stroke-width="12"/>
      <path d="M-7-42Q4-42 4-32V32Q4 41-7 41" stroke="${url('brass')}" stroke-width="12.5" fill="none"/>
      <path d="M-5-46Q3-46 5-40M0-28V30" fill="none" stroke="#ffefb9" stroke-width="1.6"/>
      ${bolt(0,-53,3.5)}${bolt(0,51,3.5)}
    </g>
    <g transform="translate(469 303) rotate(-7)">
      <path d="M1 4H108V52L96 61H2Z" fill="#121331" opacity=".64"/>
      <path d="M0 0H106V46L95 56H0Z" fill="#ffe3ac" stroke="#784746" stroke-width="1.5"/>
      <path d="M1 17H105M1 30H105M1 43H97" stroke="#b6846e" stroke-width=".7" opacity=".58"/>
      <path d="M95 56V45H106" fill="#c78156"/>
      <path d="M27-7H72L70-3L73 5H25L28 1Z" fill="#e4b18a" opacity=".9"/>
      <text x="11" y="36" font-size="17.5" font-weight="800" fill="#572537" letter-spacing="1.3">你哋两个</text>${paw(92,15,.46,16,'#b0392d')}
    </g>
    ${paw(617,329,.73,21,'#191936')}${paw(642,310,.56,10,'#18183b')}
    ${shine(561,114,.56)}${shine(626,188,.66)}
  `}
  <!-- Scalloped enamel lamp, shared by the two door positions. -->
  <path d="M485 65L613 65L682 198H403Z" fill="${url('light')}" opacity=".51"/>
  <ellipse cx="545" cy="69" rx="136" ry="72" fill="${url('glow')}" opacity=".83"/>
  <rect x="498" y="25" width="91" height="30" rx="7" fill="#14142c" stroke="#a27661" stroke-width="2"/>
  <path d="M480 45Q490 34 511 34H577Q602 34 611 45L624 61H463Z" fill="${url('panel')}" stroke="#1d192c" stroke-width="3"/>
  <path d="M483 44Q496 36 512 36H577Q600 36 608 44" stroke="#ffce82" stroke-width="2" fill="none"/>
  <rect x="461" y="56" width="164" height="13" rx="5.8" fill="#372237" stroke="#de914a" stroke-width="2"/>
  <rect x="469" y="61" width="148" height="8.5" rx="4" fill="#fff2a2"/>
  <path d="M476 64H609" stroke="#fffdd1" stroke-width="3.6"/>
  <ellipse cx="543" cy="67" rx="112" ry="19" fill="${url('glow')}"/>
  ${repeat(19,i=>`<circle cx="${447+i*43%188}" cy="${81+(i*i*7)%100}" r="${i%3*.43+.55}" fill="#ffe5a3" opacity=".${3+i%6}"/>`)}
  <path d="M444 419L635 419L710 460H338Z" fill="${url('pool')}" opacity=".25"/>
  <path d="M489 428h98m-128 3h82m-135 7h45m95 0h81m-135 8h22M304 431h21M86 440h83M700 409h48" stroke="#f4bf99" opacity=".35" stroke-width="1.6"/>
  <!-- A folded umbrella left on the platform. -->
  <g transform="translate(64 411) rotate(-10)">
    <ellipse rx="39" ry="5" fill="#10112a"/>
    <path d="M0-4V-159Q0-174 13-172Q26-171 22-157" stroke="#12152f" stroke-width="8" fill="none"/>
    <path d="M-2-130V-162Q0-174 13-174Q26-171 23-159" stroke="#d18b50" stroke-width="4.6" fill="none"/>
    <path d="M-16-137L-7-131 0-141 9-131 18-136 4-13-3-7Z" fill="#732c42" stroke="#18162f" stroke-width="2"/>
    <path d="M0-139L10-131 0-18Z" fill="#e75a40"/><path d="M-14-132L-6-129-2-31Z" fill="#aa3e43"/>
    <path d="M-12-118L-4-44M12-122L6-76" stroke="#f38b64" stroke-width="1.3"/>
    <path d="M-12-89H13L12-79H-11Z" fill="#f1b255" stroke="#3c2236" stroke-width="1.4"/>${bolt(6,-84,2.3)}
  </g>
  <rect width="800" height="460" fill="${url('vignette')}"/>
  <path d="M478 64H607" stroke="#fff7c5" stroke-width="3.1"/>
  <ellipse cx="543" cy="66" rx="101" ry="17" fill="${url('glow')}" opacity=".49"/>
</svg>`;
};
