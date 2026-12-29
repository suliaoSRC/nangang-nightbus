// 两部手机共用一张班表、一张戏单。只有本机负责的证据会写入页面。
const Paper=(()=>{
 'use strict';
 const dirs={L:'左往右',R:'右往左',U:'上往下',D:'下往上'};
 const arrows={L:'→',R:'←',U:'↓',D:'↑'};
 const pages={turn:'clock',offer:'clock',bend:'fold',undo:'fold',clamp:'fold',claim:'match'};
 const people=['司机','售票员'], marks=['车','票'];
 const validRole=r=>r===0||r===1;
 const align=(s,q)=>s.pRings.every((n,i)=>n===q.watch.anchors[i]);
 const beforeMove=(m,k)=>!m.length||'LR'.includes(m[0])!=='LR'.includes(k);
 const stackOK=(s,q)=>{
  if(s.pMoves.length!==2)return false;
  const result=Folds.check(q.fold,s.pMoves);
  return result.thread&&result.base;
 };
 const lights=(s,q)=>{
  const other=Watch.holes(q.watch,1,s.pRings[1]);
  return Watch.holes(q.watch,0,s.pRings[0]).filter(n=>other.includes(n))
 };
 function init(){return {pRings:[0,0],pTimes:[-1,-1],pMoves:'',pRead:false,pPicks:[-1,-1]}}
 function done({s,q,r}){
  if(!validRole(r))return false;
  if(s.page==='clock')return align(s,q)&&s.pTimes.every(t=>t===q.watch.answer);
  if(s.page==='fold')return s.pRead&&stackOK(s,q);
  if(s.page==='match')return s.pPicks.every((p,i)=>p===q.fold.ids[i]);
  return false
 }
 function action(c){
  const {s,q,r}=c,ok=done(c);
  if(s.page==='clock'){
   if(ok)return '约在 '+Watch.time(q.watch.answer)+' 开锣';
   if(!align(s,q))return s.pRings[r]===q.watch.anchors[r]?'等搭档校准另一圈':'按便条校准你的时间圈';
   if(s.pTimes[r]<0)return '点一盏灯，提议开锣时间';
   if(s.pTimes[1-r]<0)return '等搭档提议时间';
   return s.pTimes[0]!==s.pTimes[1]?'商量同一个起点':'找够半小时的起点'
  }
  if(s.page==='fold'){
   if(ok)return '核好两联，去认单';
   if(s.pMoves.length===2)return '用读单夹核对';
   return s.pMoves.length===r?'由你完成第'+(r?'二':'一')+'折':'等'+people[1-r]+'折纸'
  }
  if(s.page==='match')return ok?'两人认单，一起揭封':s.pPicks[r]<0?'认领你那晚的夜宵':'等搭档认单';
  return ''
 }

 // 这一段只在权威状态上执行。方向、角色和当前步序都在这里复核。
 function apply(c,key,val){
  const {s,q,r}=c;
  if(!validRole(r)||typeof key!=='string'||typeof val!=='string'||
     !Object.prototype.hasOwnProperty.call(pages,key)||pages[key]!==s.page)return false;
  if(s.ready[r])return '已确认。要改动，先取消等待。';
  switch(key){
   case 'turn':
    if(val!=='1'&&val!=='-1')return false;
    s.pRings[r]=(s.pRings[r]+Number(val)+12)%12;
    s.pTimes=[-1,-1];
    break;
   case 'offer':{
    if(!/^(?:[0-9]|1[01])$/.test(val))return false;
    if(!align(s,q))return '先按两张交班便条分别校准车标和票标。';
    const n=Number(val);
    if(!lights(s,q).includes(n))return '这个时刻还有人值班。选两圈同时亮的灯。';
    if(s.pTimes[r]===n)return true;
    s.pTimes[r]=n;
    break
   }
   case 'bend':
    if(!/^[LRUD]$/.test(val)||s.pRead||s.pMoves.length>=2)return false;
    if(s.pMoves.length!==r)return '第一折由司机动手，第二折交给售票员。';
    if(!beforeMove(s.pMoves,val))return '横竖折痕各用一次。第二折要换一条折痕。';
    s.pMoves+=val;
    break;
   case 'undo':
    if(val!=='1'||!s.pMoves.length)return false;
    s.pMoves=s.pMoves.slice(0,-1);
    s.pRead=false;
    break;
   case 'clamp':{
    if(val!=='1'||s.pMoves.length!==2)return false;
    const ok=Folds.check(q.fold,s.pMoves);
    if(!ok.thread)return '第一折没合上红线。退回两步，先找两张红线吊牌。';
    if(!ok.base){
     const kept=Folds.lay(s.pMoves[0]).some(pile=>pile[0]===q.fold.base);
     return kept?'第二折把底角翻走了。退一步，换另一边翻。':'第一折就翻走了应垫底的角。退两步，保留折痕，换一边翻。'
    }
    if(s.pRead)return true;
    s.pRead=true;
    break
   }
   case 'claim':
    if(!/^[0-3]$/.test(val)||!s.pRead||!stackOK(s,q))return false;
    if(Number(val)!==q.fold.ids[r])return '这不是你那晚的落款。点「翻旧单」看看自己点过什么。';
    if(s.pPicks[r]===Number(val))return true;
    s.pPicks[r]=Number(val);
    break
  }
  s.ready=[false,false];
  return true
 }

 const button=(key,val,text,css='',attrs='')=>b('p:'+key+':'+val,text,'np-button '+css,attrs);
 const label=(text,title)=>'<div class="np-title"><span>'+text+'</span><h2>'+title+'</h2></div>';
 const note=(title,text)=>'<div class="np-note"><b>'+title+'</b><p>'+text+'</p></div>';
 const link=(text)=>button('note','1',ic('card')+text,'np-link');
 const person=(s,i)=>esc(s.names[i]||people[i]);
 const dist=(n,r)=>[180+Math.sin(n*Math.PI/6)*r,180-Math.cos(n*Math.PI/6)*r].map(a=>+a.toFixed(2));
 function memo(q,r){
  const n=q.watch.anchors[r];
  return r?'收钳比 '+Watch.time(n+1)+' 早一刻。把「票」转到收钳时刻。':'交钥匙比 07:00 晚 '+(n*15)+' 分钟。把「车」转到交钥匙时刻。'
 }
 function watchFace(c,lit){
  const {s,q,r}=c,selected=s.pTimes[r],indexes=Array.from({length:12},(_,i)=>i);
  const clockRing=(i)=>{
   const rad=i?79:117,ink=i?'#adccff':'#fcd492',tick=s.pRings[i];
   const open=Watch.holes(q.watch,i,tick);
   return '<circle cx="180" cy="180" r="'+rad+'" stroke="'+(i?'#29375c':'#433447')+'" stroke-width="32"/>'+
    [-16,16].map(v=>'<circle cx="180" cy="180" r="'+(rad+v)+'" stroke="'+ink+'" opacity="'+(r===i?'.85':'.43')+'"/>').join('')+
    indexes.map(n=>{
     const [x,y]=dist(n,rad),here=tick===n,shared=lit.includes(n);
     const head=here?'<text text-anchor="middle" x="'+x+'" y="'+(y+5)+'" font-size="15" font-weight="800" fill="#1e182d">'+marks[i]+'</text>':'';
     const radius=here?13:shared?8.5:open.includes(n)?7:1.9;
     return '<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+(here?ink:shared?'#ffe196':open.includes(n)?'#0d1129':ink)+'" stroke="'+(shared?'#ffe6a8':ink)+'" stroke-width="1.2"/>'+head
    }).join('')
  };
  const caption=lit.length?lit.map(Watch.time).join('、'):'暂无';
  // 时间标签和发亮的孔都可直接点。下方仍保留较大的单手操作按钮。
  const hit=align(s,q)?lit.map(n=>{
   const [x,y]=dist(n,130);
   return button('lamp',n,'','np-hit','aria-label="提议 '+Watch.time(n)+' 开锣" aria-pressed="'+(selected===n)+'" style="left:'+(x/3.6)+'%;top:'+(y/3.6)+'%;transform:translate(-50%,-50%) rotate('+(n*30)+'deg)"'+(s.ready[r]?' disabled':''))
  }).join(''):'';
  return '<div class="np-clock"><svg viewBox="0 0 360 360" fill="none" role="img" aria-label="车标 '+Watch.time(s.pRings[0])+'，票标 '+Watch.time(s.pRings[1])+'，共同空档 '+caption+'">'+
   '<circle cx="180" cy="180" r="178" fill="#10142c" stroke="#ac8660" stroke-width="1.7"/><circle cx="180" cy="180" r="174" stroke="#6f563f"/>'+
   Array.from({length:60},(_,k)=>'<path transform="rotate('+(k*6)+' 180 180)" d="M180 42v'+(k%5?2:6)+'" stroke="#e5bc83" opacity=".64"/>').join('')+
   clockRing(0)+clockRing(1)+lit.map(n=>'<path d="M180 65v34" transform="rotate('+(n*30)+' 180 180)" stroke="#ffdf96" stroke-width="3.5"/>').join('')+
   '<path d="M180 8V119" stroke="#e26854" stroke-width="2.3" stroke-dasharray="5 3" transform="rotate(-15 180 180)"/>'+
   indexes.map(n=>{
    const [x,y]=dist(n,156);
    return (selected===n?'<rect x="'+(x-23)+'" y="'+(y-11)+'" width="46" height="22" rx="5" fill="#ffda94"/>':'')+
     '<text x="'+x+'" y="'+(y+4.7)+'" text-anchor="middle" font-size="13.5" font-family="monospace" font-weight="600" fill="'+(selected===n?'#1a1630':lit.includes(n)?'#ffdd91':'#e6dcca')+'">'+Watch.time(n)+'</text>'
   }).join('')+
   '<circle cx="180" cy="180" r="56" stroke="#91652e"/><circle cx="180" cy="180" r="52" fill="#1e1b36" stroke="#806145" stroke-width=".8"/>'+
   '<text x="180" y="171" text-anchor="middle" fill="#dcc8aa" font-size="13" letter-spacing="2">'+(selected<0?'开锣':'我提议')+'</text>'+
   '<text x="180" y="197" text-anchor="middle" fill="#ffe2ac" font-weight="bold" font-size="23" font-family="monospace">'+(selected<0?'--:--':Watch.time(selected))+'</text></svg>'+hit+'</div>'
 }
 function clockView(c){
  const {s,q,r}=c,lit=lights(s,q),aligned=align(s,q),mine=s.pTimes[r],other=s.pTimes[1-r];
  const tip=!aligned?'按箭头，每格一刻钟。两圈都对好后，各挑一盏灯提议开锣时间。':
   done(c)?'约好了，'+Watch.time(mine)+' 至 '+Watch.time(mine+2)+'。这半小时，两个人都不用值班。':
   mine<0?'每盏黄灯算 15 分钟。选连续两盏的第一盏，红线两侧不能连算。':
   mine===other?'这一盏后面没有连续空档，只够坐一刻钟。再换个起点。':
   other<0?'等搭档也挑一盏灯。要连续两盏，红线两侧不能连算。':
   '两人提议不同。一起看看哪一盏后面还有整整一刻钟。';
  return label('伍　／　元旦早班','能一起坐半小时吗？')+
   '<p class="np-copy">五号柜里有两张班表，夹着一张戏单。旧街茶楼的规矩，一个人只能点半出戏。两张单能凑成一枱，元旦就开锣。车房只借半小时，两个人都得在场。</p>'+
   note('只给'+people[r]+'的交班便条',memo(q,r))+
   '<div class="np-dials">'+watchFace(c,lit)+
   '<div class="np-knob">'+[-1,1].map(v=>button('turn',v,v<0?'‹':'›','np-step','aria-label="'+(v<0?'逆':'顺')+'时针转一格"'+(s.ready[r]?' disabled':''))).join('')+
   '<strong class="np-display np-tone'+r+'">'+marks[r]+'　'+Watch.time(s.pRings[r])+'</strong></div></div>'+
   '<div class="np-meta"><span>我的'+(r?'内':'外')+'圈 · '+(r?'票':'车')+'</span><span>搭档的'+(r?'车':'票')+'标　'+Watch.time(s.pRings[1-r])+'</span></div>'+
   '<div class="np-choice"><div class="np-meta"><b>'+(aligned?'各选一盏黄灯':'共同空档')+'</b><span>'+(other<0?'搭档待提议':'搭档提议 '+Watch.time(other))+'</span></div>'+
   '<p class="np-copy" aria-live="polite">'+tip+'</p>'+
   (aligned?'<div class="np-times">'+lit.map(n=>button('offer',n,Watch.time(n),'np-time'+(n===mine?' np-selected':''),'aria-pressed="'+(mine===n)+'"'+(s.ready[r]?' disabled':''))).join('')+'</div>':'')+'</div>'
 }

 const corner=(q,n)=>q.items[q.fold.items[n]];
 const threadTags=q=>q.fold.thread.map(n=>q.tags[q.fold.items[n]]);
 const wax='<span class="np-seal" aria-label="受邀人尚未揭晓">封</span>';
 function labels(s,q){
  const list=['虾饺','烧卖','蛋挞','肠粉'];
  q.fold.ids.forEach((id,i)=>{list[id]=treats[i][s.snacks[i]]});
  return list
 }
 function sheetNote(q,r){
  if(r)return '铜扣上刻着「第一站垫底」。在南岗下车的是'+q.owners[0]+'。告诉司机，哪一角从头到尾都得留在桌面？';
  return '红线留在 '+threadTags(q).join(' 和 ')+' 号吊牌上。第一折让这两角重叠。先问搭档，哪一角不能动？'
 }
 function single(c,n){
  const {q,r}=c,k=q.fold.items[n],name=q.items[k],owner=q.owners[q.things.indexOf(name)];
  const evidence=r?owner+' 保管':'吊牌 '+q.tags[k];
  return '<div class="np-cell"><span class="np-object">'+itemArt(k)+'</span><strong>'+name+'</strong><span class="np-code">'+evidence+'</span></div>'
 }
 function paperGrid(c){
  const {s,q}=c;
  const slots=Folds.lay(s.pMoves);
  return '<div class="np-sheet np-f'+s.pMoves.length+'">'+slots.map(pile=>{
   if(!pile.length)return '<div class="np-gap" aria-hidden="true">·</div>';
   if(pile.length===1)return single(c,pile[0]);
   return '<div class="np-cell np-pile">'+pile.slice().reverse().map((cell,j)=>{
    const layer=pile.length-j;
    return '<span><i>'+(layer===1?'底':layer===pile.length?'顶':layer)+'</i><strong>'+corner(q,cell)+'</strong></span>'
   }).join('')+'</div>'
  }).join('')+'</div>'
 }
 function reader(s,q){
  const stack=Folds.lay(s.pMoves).flat(),values=Folds.read(q.fold,s.pMoves),list=labels(s,q);
  return '<div class="np-receipt"><div class="np-signrow"><b>黄铜读单夹</b><small>自底向上</small></div>'+
   stack.map((n,i)=>'<div class="np-slot"><span>0'+(i+1)+'</span><b>'+corner(q,n)+'</b><span class="np-dotline"></span>'+
    (i%2?wax:'<strong>'+list[values[i]]+'</strong>')+'</div>').join('')+
   '<p>一、二层合成上联，三、四层合成下联。左边留夜宵，右边的名字还封着。</p></div>'
 }
 function foldView(c){
  const {s,q,r}=c,m=s.pMoves,n=m.length,myTurn=n===r,complete=s.pRead;
  const turn=complete?'两道印都对上了':n===2?'两折已齐，谁来验印？':(n?'第二折':'第一折')+' · '+(myTurn?'轮到你了（'+people[r]+'）':'轮到'+people[n]);
  const steps=Array.from(m).map(k=>dirs[k]).join('　›　')||'纸头朝上';
  const where=complete?'名字还在封里。先记住两份落款。':n===2?'读单夹会核对第一折的红线和最后的底角。':
   n===1?'换一条折痕。翻起的一叠会整叠倒过来，压在另一叠上。':
   '横竖各折一次。司机先折，售票员再折，两人的证据不一样。';
  return label('陆　／　红线四联','戏班的四联底稿')+
   (complete?'':note(r?'售票员 · 铜扣拓印':'司机 · 吊牌存照',sheetNote(q,r)))+
   '<div class="np-stephead"><strong aria-live="polite">'+turn+'</strong>'+link('查原件')+'</div>'+
   (complete?reader(s,q):paperGrid(c))+
   '<div class="np-meta np-moves"><span>'+steps+'</span>'+button('undo',1,ic('undo')+'退一折','np-link',!n||s.ready[r]?'disabled':'')+'</div>'+
   '<p class="np-copy">'+where+'</p>'+
   (complete?'':n===2?button('clamp',1,'送入读单夹，核印','np-clamp',s.ready[r]?'disabled':''):
     '<div class="np-bends">'+Object.keys(dirs).filter(k=>beforeMove(m,k)).map(k=>
      button('bend',k,'<span>'+arrows[k]+'</span>'+dirs[k],'np-bend',!myTurn||s.ready[r]?'disabled':'')
     ).join('')+'</div>')
 }
 function matchView(c){
  const {s,q,r}=c,list=labels(s,q),values=Folds.read(q.fold,s.pMoves);
  const self=s.pPicks[r],other=s.pPicks[1-r],month=r?'九月':'三月';
  // 不沿用司机甲、售票员乙的称谓，不向页面写入任何受邀人的字段。
  const entries=[0,2].map(k=>'<div class="np-slip"><small>'+(k?'下':'上')+'联</small><strong>'+list[values[k]]+'</strong><span>请</span>'+wax+'</div>').join('');
  const choice=[0,1,2,3].sort((a,b)=>list[a].localeCompare(list[b],'zh-CN'));
  return label('柒　／　旧街茶楼','谁在碟底留了话？')+
   '<p class="np-copy">茶楼把写信人那晚点的夜宵当作落款。你们各认自己的那一碟，确认后一起拆封。</p>'+
   '<div class="np-receipt np-letter"><div class="np-signrow"><b>搭枱戏　·　点心纸</b><small>存根 05</small></div>'+entries+
   '<p>「两位未认单，纸背的话，一句也不许念。」</p></div>'+
   '<div class="np-stephead"><strong>你在'+month+'点了什么？</strong>'+link('翻旧单')+'</div>'+
   '<div class="np-bends">'+choice.map(j=>button('claim',j,list[j]+(self===j?' ✓':''),'np-food'+(self===j?' np-selected':''),'aria-pressed="'+(self===j)+'"'+(self>=0||s.ready[r]?' disabled':''))).join('')+'</div>'+
   '<div class="np-status" aria-live="polite"><span>你　'+(self<0?'还没认单':'已认单 ✓')+'</span><span>'+person(s,1-r)+'　'+(other<0?'还没认单':'已认单 ✓')+'</span></div>'
 }
 function render(c){
  if(!validRole(c.r))return '';
  const view={clock:clockView,fold:foldView,match:matchView}[c.s.page];
  return view?'<section class="np-root">'+view(c)+'</section>':''
 }
 function openNote(c){
  const {s,q,r}=c;
  let title='',body='';
  if(s.page==='fold'){
   title=r?'铜扣与保管记录':'吊牌上的红线';
   body=note('只给'+people[r]+'的记录',sheetNote(q,r))+
    '<div class="np-index">'+q.fold.items.map((item,n)=>{
     const k=q.things.indexOf(q.items[item]);
     return '<div><small>'+['左上','右上','左下','右下'][n]+'</small><b>'+q.items[item]+'</b><span>'+
      (r?q.owners[k]+' · '+q.stations[k]:q.tags[item]+(q.fold.thread.includes(n)?' · 有红线':' · 无红线'))+'</span></div>'
    }).join('')+'</div>'
  }else if(s.page==='match'){
   title=(r?'九月':'三月')+' · '+people[r]+'的存根';
   body=note('留给自己的记号',(r?'那晚，对面多了一副碗筷。':'那晚，挡风玻璃上有半个透亮的圈。')+'你点了'+treats[r][s.snacks[r]]+'。')
  }else if(s.page==='clock'){
   title='交班便条';body=note(people[r],memo(q,r))
  }else return;
  c.modal(title,'<div class="np-root">'+body+button('close','1','收好','np-clamp')+'</div>')
 }
 function hint(c,level=0){
  const {s,q,r}=c,fold=q.fold,w=q.watch;
  let hints;
  if(s.page==='clock')hints=[
   '铜色外圈归司机，蓝色内圈归售票员。把自己的字标对准交班时间。那格要交班，不能拿来开锣。',
   memo(q,r)+' 你要调到 '+Watch.time(w.anchors[r])+'。搭档要按另一张便条校准。',
   '一盏灯是一刻钟。找连续两盏的第一盏，不能越过 09:45 和 07:00 之间的红线。两人都选 '+Watch.time(w.answer)+'，到 '+Watch.time(w.answer+2)+' 散场。'
  ];
  else if(s.page==='fold')hints=[
   r?'你知道哪一角垫底。第一折前就告诉司机，别把那一角翻走。':'你知道哪两件系着红线。先告诉搭档它们的位置，再问对方哪一角要留在原地。',
   r?'南岗下车的是'+q.owners[0]+'，管的是'+corner(q,fold.base)+'。垫底的那角必须两次都不动。':
    threadTags(q).join(' 和 ')+' 的线头分别系在'+fold.thread.map(n=>corner(q,n)).join('和')+'上。两角同排就左右对折，同列就上下对折。',
   '从摊平开始，司机先选「'+dirs[fold.moves[0]]+'」，售票员再选「'+dirs[fold.moves[1]]+'」。两折都好后送进读单夹。'
  ];
  else if(s.page==='match')hints=[
   '回想你自己的那晚。写在点心纸上的夜宵代表写信人。两个人都认单之前，受邀人的名字会一直封着。',
   '你的夜宵是'+treats[r][s.snacks[r]]+'。点它认单，然后等搭档也认好，一起确认。'
  ];
  else return '';
  const i=Math.min(hints.length-1,Math.max(0,Number.isInteger(level)?level:0));
  return '<div class="np-root">'+note('提示 '+(i+1)+' / '+hints.length,hints[i])+
    '<div class="np-bends">'+button('close',1,'收起提示')+(i<hints.length-1?button('hint',i+1,i===hints.length-2?'看解法':'再提示一点','np-clamp'):'')+'</div></div>'
 }
 function click(c,key,val){
  if(key==='close'){c.close();return true}
  if(key==='hint'){c.modal('叉烧的提示',hint(c,Number(val)));return true}
  if(key==='note'){openNote(c);return true}
  if(key==='lamp'){c.send('offer',val);return true}
  if(!Object.prototype.hasOwnProperty.call(pages,key))return false;
  c.send(key,val);return true
 }
 return {init,render,apply,click,hint,done,action}
})();

