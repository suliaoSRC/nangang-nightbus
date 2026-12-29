// 05 号车。房主只接收可校验的短指令；选中格、提示级别和阅读状态留在各自手机上。
const Dispatch=(()=>{
 'use strict';
 const ids=[0,1,2,3], columns=['o','t'], duties=['乘客','道具'];
 const col=r=>columns[r], choices=(q,r)=>r?q.items:q.people;
 const group=r=>ids.filter(k=>k%2===r);
 const mine=(list,r)=>group(r).filter(i=>list.includes(i)).length;
 const who=n=>n>3?1:0;
 const badge=n=>n?(n>3?'B'+(n-3):'A'+n):'共';
 const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
 const solved=(s,q)=>same(s.o,q.owners)&&same(s.t,q.things);
 const local=[{},{}];
 function ui({s,q,r}){
  const token=[s.seed,s.page,q.tags.join('')].join('/');
  if(local[r].token!==token)local[r]={token,row:-1,rough:false,lamp:false,level:0};
  return local[r]
 }
 function init(){
  return {found:[],o:['','','',''],t:['','','',''],shared:[],pencil:{},calls:[],digits:'',dStation:-1,dPast:[[],[]]}
 }
 function done({s,q,r}){
  if(r!==0&&r!==1)return false;
  switch(s.page){
   case 'bus':return mine(s.found,r)===2;
   case 'wall':return solved(s,q);
   case 'report':return mine(s.calls,r)===2;
   case 'lock':return s.digits.length===4&&s.digits===q.code;
   default:return false
  }
 }
 function action(c){
  const {s,r}=c,ok=done(c);
  switch(s.page){
   case 'bus':return ok?'收好照片，回值班室':'再找 '+(2-mine(s.found,r))+' 件道具';
   case 'wall':return ok?'交给总机，接听回电':s[col(r)].includes('')?'填好你的'+duties[r]+'栏':s[col(1-r)].includes('')?'等搭档完成登记':'有出入，核对证词';
   case 'report':return ok?'更正登记，去五号柜':'再接 '+(2-mine(s.calls,r))+' 通回电';
   case 'lock':return ok?'一起打开五号柜':s.dStation<0?(r?'等司机叫站':'请先叫站'):(r?'请在照片上报数':'等售票员报数');
   default:return ''
  }
 }
 // 同一格已被另一张牌占用时，只交换自己这一列。铅笔字留在格底，不随牌走。
 function apply({s,q,r},key,val){
  const phase={take:'bus',set:'wall',draft:'wall',undo:'wall',pin:'wall',call:'report',station:'lock',digit:'lock'};
  if(typeof key!=='string'||!Object.prototype.hasOwnProperty.call(phase,key))return false;
  if(phase[key]!==s.page)return '这段已经过去了。';
  if(r!==0&&r!==1)return '请先领一张工作证。';
  if(s.ready[r])return '你已确认。想修改，先取消等待。';
  const bad='请用当前画面上的选项。';
  if(typeof val!=='string')return bad;
  const ix=Number(val),k=col(r);
  if(key==='take'||key==='call'){
   if(!/^[0-3]$/.test(val))return bad;
   if(ix%2!==r)return key==='take'?'那一排归搭档检查。':'这通电话在搭档的分机上。';
   const list=key==='take'?s.found:s.calls;
   if(!list.includes(ix))list.push(ix);
   return true
  }
  if(key==='pin'){
   if(!/^[1-6][01]$/.test(val))return bad;
   const n=Number(val[0]);
   if(who(n)!==r)return '只有记录的主人可以贴出或取下这句。';
   s.shared=s.shared.filter(j=>j!==n);
   if(val[1]==='1')s.shared.push(n);
   return true
  }
  if(key==='draft'){
   if(!/^[0-3]([0-3][01]|x)$/.test(val))return bad;
   const id=k+val[0],num=Number(val[1]);
   const marks=(s.pencil[id]||[]).filter(j=>j!==num);
   if(val[2]==='1')marks.push(num);
   if(val[1]==='x'||!marks.length)delete s.pencil[id];
   else s.pencil[id]=marks;
   return true
  }
  if(key==='set'||key==='undo'){
   const past=s.dPast[r],list=choices(q,r);
   if(key==='undo'){
    if(val!=='')return bad;
    if(!past.length)return '没有可以撤回的登记。';
    s[k]=past.pop().split('').map(x=>list[+x]||'')
   }else{
    if(!/^[0-3][0-4]$/.test(val))return bad;
    const i=+val[0],v=list[+val[1]]||'',pos=s[k].indexOf(v);
    if(s[k][i]===v)return true;
    past.push(s[k].map(name=>name?list.indexOf(name):4).join(''));
    if(past.length>3)past.shift();
    if(v&&pos>=0)s[k][pos]=s[k][i];
    s[k][i]=v
   }
   s.ready=[false,false];return true
  }
  if(s.digits.length>=4)return '四声都齐了。';
  const next=3-s.digits.length;
  if(key==='station'){
   if(r!==0)return '请司机先叫站。';
   if(!/^[0-3]$/.test(val))return bad;
   if(s.dStation!==-1)return '先等搭档报完这一站。';
   if(ix!==next)return '站牌翻过来了。从去程最后一站往回叫。';
   s.dStation=ix
  }else{
   if(r!==1)return '请售票员对照照片报数。';
   if(!/^[0-3][01]$/.test(val))return bad;
   if(s.dStation!==next)return '等司机叫站后再点数。';
   const item=+val[0],side=+val[1];
   if(q.things[next]!==q.items[item])return '拿错吊牌了。问问司机，这一站管哪样道具？';
   if(q.tags[item][side]!==q.code[s.digits.length])return '这一边有雨痕。看看哪边挨窗。';
   s.digits+=q.tags[item][side];s.dStation=-1
  }
  s.ready=[false,false];return true
 }
 // 所有片段也能单独放在对话框里。只把昵称当纯文字显示。
 const btn=(key,val,label,cls='ds-btn',attrs='')=>b('d:'+key+':'+val,label,cls,attrs);
 const active=on=>'aria-pressed="'+!!on+'"';
 const svg=paths=>'<svg aria-hidden="true" class="ds-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';
 const ico={
  check:svg('<path d="m4 12 5 5L20 6"/>'),
  lamp:svg('<path d="M8 16a7 7 0 1 1 8 0l-1 2H9zM10 21h4m-2-4v-6m-2-1 2 2 2-2"/>'),
  pin:svg('<path d="m14 3 7 7-3 1-4 5-1 4-9-9 4-1 5-4zM9 15l-6 6"/>'),
  undo:svg('<path d="M9 5 3 11l6 6m-6-6h11q7 0 7 8"/>'),
  edit:svg('<path d="M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zm10-10 4 4M4 16l4 4"/>'),
  phone:svg('<path d="M6 3h3l2 5-3 2q2 4 6 6l2-3 5 2v3q0 3-3 3C11 21 3 13 3 6q0-3 3-3Z"/><path d="M15 3q6 0 6 6m-6-2q2 0 2 2"/>'),
  shoot:svg('<rect x="2" y="6" width="20" height="14" rx="3"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>')
 };
 const head=(time,title,desc,extra='')=>'<div class="ds-heading"><div><div class="ds-meta">'+time+'　/　05 号车</div><h2>'+title+'</h2></div>'+extra+'</div><p class="ds-lead">'+desc+'</p>';
 const iconArt=i=>'<span class="ds-art" aria-hidden="true">'+itemArt(i)+'</span>';
 const rolestrip=(c,doneList,verb)=>'<div class="ds-strip">'+[0,1].map(r=>{
  const n=mine(doneList,r);
  return '<span class="'+(r===c.r?'ds-self':'')+'">'+roles[r]+(c.r===r?' · 你':'')+'<b>'+verb+' '+n+'/2</b></span>'
 }).join('')+'</div>';
 const caption=i=>['左排中段','右排近处','左排近处','右排中段'][i];
 const scene=overlay=>'<div class="ds-scene"><img src="assets/bus.webp" alt="夜雨中的末班车，两侧各有两件道具">'+overlay+'</div>';
 const thread=(q,i)=>q.fold.thread.some(cell=>q.fold.items[cell]===i);
 function exhibit(c,i){
  const {q}=c;
  c.modal(q.items[i]+' · '+caption(i),'<div class="ds-detail">'+iconArt(i)+'<b class="ds-tag">'+q.tags[i]+'</b></div><p>'+props[i]+'</p><p class="ds-thread">'+(thread(q,i)?'吊牌的小孔上，还缠着半截红棉线。':'吊牌的小孔里，没留下一根线。')+'</p>'+btn('close','','收好原位照片','gold'))
 }
 function bus(c){
  const {s,q,r}=c,lit=ui(c).lamp;
  const photo=scene('<span class="ds-viewfinder" aria-hidden="true"></span>'+spots.map(([x,y,w,h],i)=>{
   const hit=s.found.includes(i),ours=i%2===r;
   return btn(hit?'exhibit':'take',i,hit?ico.check:'','ds-spot'+(hit?' found':ours&&lit?' lit':''),
    'style="left:'+(x+w/2)+'%;top:'+(y+h/2)+'%;width:'+w+'%;height:'+h+'%" aria-label="'+caption(i)+(hit?'，查看'+q.items[i]:ours?'，拍下道具':'，搭档负责')+'" '+(!ours&&!hit?'disabled':''))
  }).join(''));
  return head('23:44','雨里的末班车','师傅叮嘱，别挪动座位上的东西。你查<b>'+ (r?'画面右排':'画面左排')+'</b>，点两件道具，拍下它们原来的位置。',
   btn('light','',ico.lamp+(lit?'收灯':'照亮'),'ds-btn',active(lit)))+
   photo+rolestrip(c,s.found,'已拍')+
   '<div class="ds-subhead"><h3>原位照片</h3><span>点照片复查吊牌</span></div><div class="ds-album">'+[0,3,2,1].map(i=>{
     const hit=s.found.includes(i);
     return btn('exhibit',i,hit?iconArt(i)+'<span>'+q.items[i]+'<small>'+caption(i)+'</small></span><b>'+q.tags[i]+'</b>':ico.shoot+caption(i),'ds-print'+(hit?' shot':''),hit?'':'disabled')
   }).join('')+'</div>'+
   (done(c)?'<p class="ds-foot">'+(s.found.length===4?'雨把交接单打湿了。回值班室，找找猫爪下那张纸。':'你这一排拍齐了。趁搭档找道具，看看吊牌上有没有红线。')+'</p>':'')
 }
 function cell(c,i,r){
  const {s,q}=c,k=col(r),v=s[k][i],self=c.r===r;
  const notes=(s.pencil[k+i]||[]).slice().sort().map(n=>choices(q,r)[n]);
  const text=v||(notes.length?'<span class="ds-scribble">'+notes.map(n=>'<span>'+n+'</span>').join('')+'</span>':self?'＋':'—');
  const label=q.stations[i]+'，'+roles[r]+'登记'+duties[r]+'，'+(v||(notes.length?'候选 '+notes.join('、'):'待填'));
  if(!self)return '<div class="ds-cell ds-other" aria-label="'+label+'">'+text+'</div>';
  const selected=ui(c).row===i;
  return btn('row',i,text,'ds-cell '+(v?'ink':'')+(selected?' selected':''),'aria-label="'+label+'" aria-expanded="'+selected+'"')
 }
 function picker(c){
  const {s,q,r}=c,{row:i,rough}=ui(c);
  if(i<0)return '';
  const k=col(r),values=s[k],notes=s.pencil[k+i]||[];
  const cards=choices(q,r).map((v,j)=>{
   const n=values.indexOf(v),used=n!==-1,picked=rough?notes.includes(j):n===i;
   const label=rough?(picked?'已暂记':'候选'):(n===i?'已放此站':used?'换自'+q.stations[n]:'放入');
   return btn(rough?'draft':'set',''+i+j+(rough?(picked?'0':'1'):''),'<b>'+v+'</b><small>'+label+'</small>','ds-card',active(picked))
  }).join('');
  return '<section class="ds-picker"><div class="ds-line"><strong>'+q.stations[i]+' · '+duties[r]+'</strong>'+
   btn('rough','',ico.edit+(rough?'改为放牌':'铅笔暂记'),'ds-link',active(rough))+'</div><div class="ds-cards">'+cards+'</div>'+
   '<div class="ds-line">'+(rough?btn('draft',i+'x','清空本格草稿','ds-link',notes.length?'':'disabled'):btn('set',i+'4','取下名牌','ds-link',values[i]?'':'disabled'))+
   '<span class="ds-small">'+(rough?'可多选，双方可见':'已用的牌会对调')+'</span>'+btn('row',i,'收起','ds-link')+'</div></section>'
 }
 function testimony(c,n){
  const {s,q,r}=c,own=n!==0&&who(n)===r,pinned=s.shared.includes(n);
  return '<div class="ds-note'+(n===0?' common':own?'':' remote')+'"><span class="ds-id">'+badge(n)+'</span><p>'+q.clues[n]+'</p>'+
   (own?btn('pin',''+n+(pinned?'0':'1'),ico.pin+(pinned?'收回':'公开'),'ds-share',active(pinned)+' aria-label="'+(pinned?'收回':'公开给搭档')+badge(n)+'证词"'):'')+'</div>'
 }
 function wall(c){
  const {s,q,r}=c,notes=[1,2,3].map(n=>n+r*3),theirs=s.shared.filter(n=>who(n)!==r).sort();
  return head('23:51','四站登记簿','一站下一人，一人管一件。你填<b>'+duties[r]+'</b>，搭档填'+duties[1-r]+'。可以先用铅笔暂记。')+
   '<div class="ds-ledger"><div class="ds-row ds-band"><span>去程</span>'+duties.map((n,i)=>'<span>'+(r===i?'你填 · ':'')+n+'</span>').join('')+'</div>'+
   q.stations.map((name,i)=>'<div class="ds-row"><span class="ds-stop"><i>'+(i+1)+'</i>'+name+'</span>'+cell(c,i,0)+cell(c,i,1)+'</div>').join('')+
   '</div>'+picker(c)+'<div class="ds-line ds-tools">'+btn('undo','',ico.undo+'撤回我的登记','ds-link',s.dPast[r].length?'':'disabled')+
   btn('verify','',ico.check+'核对登记','ds-btn')+'</div>'+
   '<div class="ds-subhead"><h3>'+(r?'后门':'前门')+'记录</h3><span>先讲给搭档听，或逐句公开</span></div>'+
   '<section class="ds-notes">'+testimony(c,0)+notes.map(n=>testimony(c,n)).join('')+'</section>'+
   '<div class="ds-subhead"><h3>搭档公开的证词</h3><span>'+theirs.length+' / 3</span></div>'+
   (theirs.length?'<section class="ds-notes">'+theirs.map(n=>testimony(c,n)).join('')+'</section>':'<p class="ds-foot">搭档贴出来的记录会出现在这里。铅笔字不计入核对。</p>')
 }
 function verify(c){
  const {s,q,r}=c,wrong=RoutePuzzle.check(q,s.o,s.t);
  if(!wrong.length)return c.toast(solved(s,q)?'四站都对上了，可以交给总机。':'暂时没有直接冲突。空格和铅笔字不计入核对。');
  const n=wrong[0],open=n===0||who(n)===r||s.shared.includes(n);
  c.modal('记录 '+badge(n)+' 对不上',(open?'<p class="quote">'+q.clues[n]+'</p><p>看看这句话里的先后和距离，再同搭档对一次。</p>':
   '<p>这句在搭档的记录里。请对方复查 '+badge(n)+'，再一起找出放错的名牌。</p>')+btn('close','','回去看看','gold'))
 }
 const bios={'阿棉':'旧街裁缝。生意最淡那年，给四个人各缝了一套行头。','阿宽':'茶楼伙计。熟客还没揭壶盖，他就拎着热水来了。','阿喜':'点心师傅。台上只露过半回脸，台下有一条街的熟人。','阿澄':'戏班里最小的那个。上台前总要数三遍人头，怕漏了谁的饭。'};
 const talks=[
  '“每年清柜对戏，最怕念错人。我在两件道具上系了红线。第一折，两根红线头得碰头。”',
  '“帽子里的两颗铃铛是找车房师傅借的。你们一前一后，平时用铃说话，连吵架也没耽误过发车。”',
  '“今晚排到一半，棚顶穿了。师傅借车给我们存一宿。四件道具照戏台的位置摆，千万别挪动啊！”',
  '“鱼嘴里那枚铜扣，是留给你们读戏单的。最底下垫着第一位下车的人管的那件。折反了，台词可就串了。”'
 ];
 function phone(c,i){
  const {q}=c,k=q.items.indexOf(q.things[i]);
  c.modal('雨棚下 · '+q.owners[i],'<div class="ds-who">'+iconArt(k)+'<div><strong>'+q.stations[i]+'　'+q.items[k]+'</strong><p>'+bios[q.owners[i]]+'</p></div></div><p class="quote">'+talks[k]+'</p>'+btn('close','','记下了','gold'))
 }
 function report(c){
  const {s,q,r}=c,all=s.calls.length===4;
  const line=i=>{
   const heard=s.calls.includes(i),other=i%2!==r;
   const content=iconArt(q.items.indexOf(q.things[i]))+'<span><strong>'+q.owners[i]+'</strong><small>'+q.stations[i]+' · '+q.things[i]+'</small></span>';
   return btn('call',i,content+'<span class="ds-receiver">'+(heard?ico.check+'重读':other?'等搭档接听':ico.phone+'接听')+'</span>',
    'ds-call'+(heard?' answered':''),!heard&&other?'disabled':'')
  };
  return head('23:53','雨棚下的四通回电','四个人，都忘了拿？总机把电话接进两部分机。记住他们说的<b>红线和铜扣</b>。')+
   rolestrip(c,s.calls,'已接')+'<div class="ds-subhead"><h3>你的分机</h3><span>'+roles[r]+'　0'+(r+1)+'</span></div>'+
   '<div class="ds-list">'+group(r).map(line).join('')+'</div><div class="ds-subhead"><h3>搭档的分机</h3><span>接听后可重读</span></div>'+
   '<div class="ds-list">'+group(1-r).map(line).join('')+'</div>'+
   (all?'<div class="ds-change"><span>交接更正　/　南岗站</span><strong><s>失物四件</s>　寄存四件</strong><p>戏棚漏雨，车厢借住一晚。另有两份旧街茶楼的投稿，锁在五号柜。</p></div>':'')+
   btn('reason','','复盘四站推理','ds-link')
 }
 function lockPhoto(c){
  const {s,q,r}=c,can=r===1&&s.dStation>=0&&s.digits.length<4;
  return scene(spots.map(([x,y,w],i)=>{
   const name=q.items[i],tag=q.tags[i];
   return '<div class="ds-pair" style="left:'+(x+w/2)+'%;top:'+ [28,55,57,28][i]+'%">'+tag.split('').map((v,j)=>
    btn('digit',''+i+j,v,'ds-digit'+(s.digits.includes(v)?' used':''),'aria-label="'+name+(j?'右':'左')+'边的 '+v+'" '+(can?'':'disabled'))
   ).join('')+'</div>'
  }).join(''))
 }
 function lock(c){
  const {r,s,q}=c,progress=s.digits.length,called=s.dStation,all=progress===4;
  const prompt=all?'四声到齐，锁芯轻轻转了一下。':called<0?(r?'等司机叫站。先认一认原位照片。':'请叫第 '+(progress+1)+' 站，等搭档报数。'):
   (r?'司机叫到 '+q.stations[called]+'，点一个数字。':'已叫 '+q.stations[called]+'，告诉搭档这站的道具。');
  const route=q.stations.map((name,i)=>{
   const isDone=3-i<progress;
   return btn('station',i,'<span class="ds-stop"><i>'+(i+1)+'</i>'+name+'</span>'+iconArt(q.items.indexOf(q.things[i]))+
    '<b>'+q.things[i]+'</b><small>'+(isDone?'已报 '+s.digits[3-i]:called===i?'已叫站':'叫站')+'</small>','ds-route'+(isDone?' answered':called===i?' current':''),isDone||called!==-1?'disabled':'')
  }).join('');
  return head('23:55','最后一次报号',r?'你站在过道剪票。车窗缝里渗进雨来，挨窗的半张都洇了墨。<b>每站只抄干的那半张。</b>':'你留着去程登记簿。<b>按回程顺序</b>，从原来的终点叫回头一站。每叫一站，告诉搭档对应的道具。')+
   '<div class="ds-lock"><div class="ds-safe" aria-hidden="true">'+lockerArt(all?5:progress)+'</div><div><div class="ds-meta">05 号柜　/　已报 '+progress+' 位</div><div class="ds-code" aria-label="已报 '+progress+' 位">'+ids.map(i=>'<span class="'+(progress===i?'next':'')+'">'+(s.digits[i]||'·')+'</span>').join('')+'</div></div></div>'+
   '<p class="ds-prompt" role="status">'+prompt+'</p>'+
   (r?lockPhoto(c)+'<p class="ds-foot">请司机告诉你这站对应哪件道具。照片左边是左排，右边是右排。</p>':
    '<div class="ds-subhead"><h3>去程登记簿</h3><span>叫站后，等搭档报数</span></div><div class="ds-list">'+route+'</div>')
 }
 function hint(c){
  const {s,r,q}=c,u=ui(c);
  const hints={
   bus:['司机看画面左排，售票员看右排。点「照亮」能看见自己那排的轮廓。',
    group(r).map(i=>caption(i)+'是'+q.items[i]).join('，')+'。拍好后还能翻看吊牌。'],
   wall:[...q.hints,'从南岗到鱼珠，你的'+duties[r]+'栏依次是'+(r?q.things:q.owners).join('、')+'。请搭档独立核对另一栏。'],
   report:['你的分机上有两通电话。接过的可以重读，搭档接过的也一样。',
    '木棉扇和鱼形拖鞋的主人各记着一条折戏单的规矩，记住「红线」和「底层」。'],
   lock:r?['让司机先报站，再问那站管哪件道具。拍照时，吊牌靠走道的一半没有淋湿。',
    '画面左排取右数，右排取左数。每站只能抄一位，零也算。','从终点起，四个数依次是 '+q.code.split('').join('、')+'。每一声都得等司机叫完站。']:
    ['你手里的是去程登记簿。把次序翻过来。','叫出站名后，告诉搭档这一站的道具，让对方在照片里找吊牌。','依次叫 '+q.stations.slice().reverse().join('、')+'。每次等搭档报完数字再叫下一站。']
  }[s.page];
  if(!hints)return '';
  const pos=Math.min(u.level,hints.length-1);
  return '<p class="ds-meta">本机提示　'+(pos+1)+' / '+hints.length+'</p><p class="quote">'+hints[pos]+'</p><div class="ds-line">'+
   (pos?btn('hint',pos-1,'上一条','ds-link'):'<span></span>')+
   (pos<hints.length-1?btn('hint',pos+1,pos===hints.length-2?'查看解法':'再提示一点','soft'):btn('close','','知道了','gold'))+'</div>'
 }
 function click(c,key,val){
  const {s,r}=c,u=ui(c),i=Number(val);
  switch(key){
   case 'close':c.close();return true;
   case 'hint':u.level=Number.isInteger(i)?Math.max(0,Math.min(i,3)):0;c.modal('叉烧的提示',hint(c));return true;
   case 'light':u.lamp=!u.lamp;c.update();return true;
   case 'row':u.row=u.row===i?-1:i;c.update();return true;
   case 'rough':u.rough=!u.rough;c.update();return true;
   case 'verify':verify(c);return true;
   case 'exhibit':if(s.found.includes(i))exhibit(c,i);return true;
   case 'take':
    if(i%2!==r)return true;
    c.send(key,val);exhibit(c,i);return true;
   case 'call':
    if(!s.calls.includes(i)){if(i%2!==r)return true;c.send(key,val)}
    phone(c,i);return true;
   case 'reason':
    if(s.page==='report')c.modal('从南岗到鱼珠','<ol class="ds-reason">'+c.q.reason.map(t=>'<li>'+t+'</li>').join('')+'</ol>'+btn('close','','收好登记簿','gold'));
    return true;
   case 'set':u.row=-1;c.send(key,val);return true;
   case 'undo':case 'draft':case 'pin':case 'station':case 'digit':c.send(key,val);return true;
   default:return false
  }
 }
 function render(c){
  const page={bus,wall,report,lock}[c.s.page];
  return page?'<section class="ds-page ds-page-'+c.s.page+'">'+page(c)+'</section>':''
 }
 return {init,render,apply,click,hint,done,action}
})();
