'use strict';
const Story=(()=>{
 const hd=(title,desc='')=>'<h2>'+title+'</h2>'+(desc?'<p class="sub">'+desc+'</p>':'');
 const pill=(t,on)=>'<span class="badge '+(on?'lit':'')+'">'+t+'</span>';
 const chip=(id,t,on)=>b(id,t,'chip '+(on?'picked':''),'aria-pressed="'+on+'"');
 const name=(s,r)=>esc(s.names[r]||roles[r]);
 const tag=r=>r?'后门':'前门';
 const intro=(r)=>r?'收摊时，伙计往你对面多摆了一副碗筷。你没叫他撤，一直留到埋单。':'雨刮坏了。搭档站在雨里，隔着挡风玻璃，替你擦出刚好能看见彼此的半个圈。';
 function lobby({s,r,m,d}){
  const available=r<0,other=s.seats[1-m.who];
  const my=r>=0?name(s,r):'';
  const seats=roles.map((t,i)=>{
    const busy=other===i,on=r===i;
    return b('seat:'+i,'<span class="seatTop">'+ic(i?'card':'driver')+'<small>0'+(i+1)+'</small></span><strong>'+t+'</strong><span>'+(i?'听后门铃 · 核道具':'看前窗 · 记乘客')+'</span><em>'+(busy?name(s,i)+' 已入座':on?'✓　我 · '+my:'坐这边')+'</em>','seatCard '+(on?'chosen':'')+(busy?' filled':''),busy?'disabled':'aria-pressed="'+on+'"')
  }).join('');
  return '<div class="lobbyPic"><div><small>12.31　广州 · 黄埔</small><h2>05 号车，今晚收工</h2></div></div>'+
  (!m.who&&!m.live?'<div class="inviteLine"><div><b>还差一位搭档</b><p class="fine">发专属链接，或让对方扫码。</p></div>'+b('invite','邀请搭档','gold')+'</div>':'')+
  '<p class="storyText">过了今晚，这辆车就不再载客了。你们在车上搭了许多年班。一个看着前窗，一个守着后门，说话时，眼睛总在倒后镜里碰上。</p>'+
  '<div class="between"><h3>'+(available?'选你的身份':'你的座位')+'</h3>'+(available?'<span class="fine">先到先选</span>':b('rename','改昵称','textBtn'))+'</div>'+
  (available?'<input id="nick" placeholder="我的昵称（可留空）" aria-label="我的昵称" autocomplete="off" maxlength="8" value="'+esc(d.nick||'')+'">':'')+
  '<div class="grid2">'+seats+'</div><p class="fine">各自在手机上选一个身份。两人都确认后才发车，途中不能互换。</p>'
 }
 function memory({s,r,d}){
  const n=s.ready[r]?s.snacks[r]:d.snack, t=s.ready[r]?s.notes[r]:d.note;
  if(s.ready[r])return '<div class="memoryArt"></div>'+hd('你的纸条已压在碟底')+'<div class="paper slip"><span>旧街茶楼　/　'+(r?'九月':'三月')+'</span><h3>'+treats[r][n]+'</h3><p>'+lines[r][t]+'</p><div class="wax">封</div></div><p class="sub">先别告诉搭档。等两张纸都收好，就去看看末班车上留下了什么。</p>';
  return '<div class="eyeline">'+(r?'九月 · 后门':'三月 · 前窗')+'　/　只给你看</div>'+hd(r?'多出来的一副碗筷':'玻璃上的半个圈',intro(r))+
  '<div class="paper receipt"><div class="between"><h3>那晚，你点了什么？</h3><span>茶档存根</span></div><div class="snacks">'+treats[r].map((v,i)=>chip('snack:'+i,v,n===i)).join('')+'</div><p>伙计记不住名字，认得你常点的那一碟。</p></div>'+
  '<h3>'+(r?'如果那个人开了口，你会怎么回？':'在点心纸背面，悄悄留一句话。')+'</h3><div class="vList">'+lines[r].map((v,i)=>b('ink:'+i,'<span>'+v+'<small>'+gloss[r][i]+'</small></span>','lineOpt '+(i===t?'on':''),'aria-pressed="'+(i===t)+'"')).join('')+'</div><p class="fine">没有标准答案。记住你的夜宵，别让对方先猜到。</p>'
 }
 const glyphs=['<path d="M8 18a5 5 0 0 1 1-10 7 7 0 0 1 13 2 4 4 0 1 1 1 8H7M10 22l-2 5m9-5-2 5m9-5-2 5"/>','<path d="M11 25h10M13 29h6m-8-8c0-4-5-5-5-10a10 9 0 0 1 20 0c0 5-5 6-5 10z"/>','<path d="M3 18h26l-5 7H8zM16 17V3l9 11H16M12 8l-6 6h6zM3 28h26"/>','<path d="M5 13V5l7 5a15 15 0 0 1 8 0l7-5v9c7 19-30 19-22-1zM11 16v2m10-2v2m-7 3 2 2 2-2"/>'];
 const bell=i=>'<svg class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">'+glyphs[i]+'</svg>';
 function keys(q,r){
   const visit=Game.bellSeq(q),map=Game.bellKey(q);
   return visit.filter((x,i)=>i%2!==r).sort((a,b)=>a-b).map(n=>(n+1)+' 号是'+Game.bells[map[n]]).join('，')
 }
 function desk({s,q,r}){
  const picks=s.marks[r],ok=Game.done({s,q,r});
  if(!s.wiped[r])return '<div class="catPhoto"></div>'+hd('猫爪底下，两张湿票','值班猫叉烧慢慢松开爪子。票上只剩半行字，另一半沾在热茶杯底。')+'<p class="quote">末班车，四人留物。另有第 05 号失物，数量 30，单位……</p>'+
  b('wipe',r?'用杯口的热气烘干票背':'趁它打哈欠，抽出铃票','gold wide');
  const seq=Game.bellSeq(q).filter((x,i)=>i%2===r);
  return hd('两张票，四声铃','旧记录匣要听见前后门各响两声。你知道搭档的铃声，搭档知道你的。')+
  '<div class="paper receipt"><div class="between"><h3>你手上的对照表</h3>'+ic('card')+'</div><h2>'+keys(q,r)+'</h2>'+b('giveKey',ic('card')+'把对照表递给搭档','inkBtn')+'</div>'+
  '<div class="between"><h3>'+tag(r)+' · 请按这个顺序</h3>'+pill(ok?'铃声吻合':'只按两声',ok)+'</div>'+
  '<div class="grid2">'+seq.map((n,i)=>'<div class="bellSlot"><span>'+(n+1)+' 号</span><b>'+(Game.bells[picks[i]]||'？')+'</b></div>').join('')+'</div>'+
  '<div class="bellPad">'+Game.bells.map((x,i)=>b('bell:'+i,bell(i)+x,'soft',picks.length>=2?'disabled':'')).join('')+'</div>'+
  '<div class="between"><p class="fine">'+(ok?'记录匣里传来咔哒一声。':picks.length===2?'次序对不上，再问搭档看看。':'去下方传话，找对方的两条对照。')+'</p>'+b('resetBell','重敲','textBtn')+'</div>'
 }
 function letters({s}){
  return '<div class="eyeline">12 月 31 日　/　23:59</div>'+hd('两个人，都在等回音')+
   '<div class="paper invitation"><div class="between"><b>旧街茶楼</b><span>开年第一枱　·　两位</span></div>'+
   [0,1].map(i=>'<section><small>'+(i?'九月':'三月')+'　/　'+treats[i][s.snacks[i]]+'</small><p>'+name(s,i)+'　请　'+name(s,1-i)+'</p></section>').join('')+
   '<i class="roundStamp">搭枱</i></div><p class="quote">“一个问我，开年仲有冇靠窗位。另一个问我，靠窗可唔可以坐两个。”</p>'+
   '<p class="storyText">交完钥匙，司机最后一次扶正倒后镜。镜子里，后门那个人还没走。</p><p class="storyText">两个人撑着一把伞出了站。</p>'
 }
 function stage({s,q,r},moved=-1){
  const both=s.chairs===3,mine=!!(s.chairs&(1<<r)),tea=!!(s.tea&(1<<r));
  return '<div class="eyeline">元旦　/　'+Watch.time(q.watch.answer)+' · 车房开锣</div>'+
  '<div class="stageArt" id="art">'+theatreArt(s.chairs,moved)+'</div>'+
  (!both?hd('桌边的两把椅子','红绒布拉开。台上竟是从 05 号车卸下来的座椅，一张朝前，一张朝后。')+
   (mine?'<p class="quote">椅子挪了半尺。还有一个人，正在等另一声铃。</p>':b('chair',ic(r?'card':'driver')+'转过我的椅子','gold wide')):
   '<div class="vList">'+[0,1].map(i=>'<div class="lineOpt script"><small>'+name(s,i)+'　/　'+treats[i][s.snacks[i]]+'</small><strong>'+lines[i][s.notes[i]]+'</strong><small>'+gloss[i][s.notes[i]]+'</small></div>').join('')+'</div>'+
   (s.tea===3?'<p class="quote">'+finalGesture(s)+'</p>':tea?'<p class="sub">茶还暖。等对面回应。</p>':'<p class="fine">可以把你的那句念给对方听。念完，轻叩桌面。</p>'+b('thank','我来叩指谢茶','gold wide')))
 }
 function date({s,q,r}){
  const select=(key,list,n)=>'<div class="row">'+list.map((t,i)=>chip(key+':'+i,t,i===n)).join('')+'</div>';
  const order=i=>s.food[i]<0?'还没点':dishes[s.food[i]];
  return '<div class="afterRain"><p>戏唱完了。'+name(s,1)+'照旧抬头去找那块倒后镜。镜子已经摘了。旁边的人把最后一只虾饺夹了过来。</p><strong>“今日我唔揸车。我坐你隔篱。”</strong><small>今天我不开车。我坐你旁边。</small></div>'+
   hd('把改天，换成这一天','第 05 号失物 · 两个人的三十分钟。现在，约一个戏外也能见到彼此的日子。')+
   '<div class="paper receipt"><div class="between"><b>'+Game.days[s.day]+'　'+Game.times(q)[s.when]+'</b><span>'+Game.venues[s.venue]+'</span></div>'+
   [0,1].map(i=>'<div class="between orderRow"><span>'+name(s,i)+'</span><strong>'+order(i)+'</strong>'+(s.ready[i]?'<i>已盖印</i>':'')+'</div>').join('')+
   (s.food[0]>=0&&s.food[0]===s.food[1]?'<p>你们指向了同一样点心。伙计在旁边添了个「双」字。</p>':'')+'</div>'+
   (r?'<h3>你定见面地点，司机定时间</h3>'+select('venue',Game.venues,s.venue):'<h3>你定时间，售票员定地点</h3>'+select('day',Game.days,s.day)+select('when',Game.times(q),s.when))+
   '<h3>给自己点一份</h3>'+select('food',dishes,s.food[r])+
   '<p class="fine">改约定会清除两枚印。两人盖印后一起倒数，生成纪念票，不会向商家订位。</p>'
 }
 function end(c){
  return '<div class="dawnPhoto"><div><small>05 号失物　·　两人领回</small><h2>好，就这么约好了。</h2></div></div>'+
  '<img id="ticket" alt="你们的双人纪念票"><div class="grid2">'+b('save',ic('save')+'保存纪念票','gold')+b('story','看散场手记','soft')+'</div><p class="fine">也可以长按票面保存。票上有你们的昵称和约定，请只分享给想分享的人。</p>'+b('again','换一趟车，再约一局','textBtn')
 }
 function ticket(s,q){
  const img=document.getElementById('ticket');if(!img)return;
  const c=document.createElement('canvas');c.width=1120;c.height=810;const ctx=c.getContext('2d');
  const ink='#3d2632',red='#9c3027',beige='#ffebbe';
  const txt=(t,x,y,n,color=ink,limit=1010,align='left')=>{
   ctx.fillStyle=color;ctx.textAlign=align;ctx.font='bold '+n+'px Station, "Microsoft YaHei",sans-serif';ctx.fillText(t,x,y,limit)};
  ctx.fillStyle=beige;ctx.fillRect(0,0,1120,810);ctx.fillStyle=red;ctx.fillRect(0,0,1120,136);
  txt('南 岗 站　·　双 人 票',50,93,53,beige);
  txt('№ '+s.seed,1060,90,36,beige,315,'right');
  txt(s.names.join('　＆　'),50,248,67);
  txt(Game.days[s.day]+'   '+Game.times(q)[s.when],46,377,98,red);
  txt(Game.venues[s.venue]+'　／　'+(s.food[0]===s.food[1]?dishes[s.food[0]]+' × 2':s.food.map(i=>dishes[i]).join(' · ')),50,474,48);
  ctx.lineWidth=3;ctx.strokeStyle='#ac442d99';ctx.setLineDash([18,10]);ctx.beginPath();ctx.moveTo(0,540);ctx.lineTo(1120,540);ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.globalCompositeOperation='destination-out';for(let x of [0,1120]){ctx.beginPath();ctx.arc(x,540,20,0,Math.PI*2);ctx.fill()}ctx.restore();
  txt('“今日我唔揸车。我坐你隔篱。”',44,643,48,ink,810);
  txt('《搭枱》　'+s.snacks.map((n,i)=>treats[i][n]).join('  ×  ')+'　/　05 号车 · 30 分钟',48,744,32,'#784a3f',766);
  ctx.save();ctx.translate(951,679);ctx.rotate(-.16);ctx.strokeStyle=red;
  for(const r of [98,89]){ctx.lineWidth=r===98?7:3;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}
  ctx.fillStyle=red;for(const [x,y,r] of [[-33,-37,9],[-11,-52,10],[12,-52,10],[33,-37,9],[0,-19,19],[-14,-13,12],[14,-13,12]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  txt('已签收',0,49,34,red,150,'center');ctx.restore();img.src=c.toDataURL('image/png');
 }
 function hint({s,q,r}){
  return '<p>'+({lobby:'两部手机打开同一张邀请。选座后两人各自确认一次。',memory:'挑一份夜宵和一句真心话。没有对错。到时候认自己的那一碟。',desk:'每人只收到另外一人要用的对照表。把你的表递过去，再用对方的表查自己那两个号码。'+(s.wiped[r]?'<br><br>还卡住的话，展开看本人的两声铃。<details><summary>查看答案</summary>'+Game.answers(q,r).split('').map(x=>Game.bells[x]).join(' → ')+'</details>':''),letters:'两张纸上，夜宵就是落款。收件人写在封着的那半边。',stage:'两人在各自手机上转椅。各念一句、各叩一次，才能收回那半小时。',date:'司机负责日期和时间，售票员选择会面地点。每人挑一样点心，再各自盖印。',end:'纪念票为本局生成。长按图片可以保存。'}[s.page]||'和你的搭档商量下一步。')+'</p>'
 }
 function button(c){
  const {s,r,d}=c,part=Game.engine(s.page);
  if(r<0)return ['先选一个身份',false];
  if(s.ready[r])return ['已确认 · 取消等待',true];
  if(part)return [part.action(c),part.done(c)];
  const ok=Game.done(c);
  switch(s.page){
   case 'lobby':return ['我坐好了',true];
   case 'memory':return ['叠好，压在碟底',d.snack>=0&&d.note>=0];
   case 'desk':return [ok?'一起打开记录匣':'敲对自己的两声铃',ok];
   case 'letters':return ['元旦 '+Watch.time(c.q.watch.answer)+'　去看戏',true];
   case 'stage':return [s.tea===3?'听完这半小时':s.tea&(1<<r)?'等对面叩指':s.chairs===3?'请叩指谢茶':s.chairs&(1<<r)?'等对面入座':'请转过椅子',ok];
   case 'date':return [ok?'盖印，一起倒数':'等两人点好茶点',ok]
  }
  return ['',false]
 }
 function render(c,moved){const part=Game.engine(c.s.page);return part?part.render(c):({lobby,memory,desk,letters,stage,date,end})[c.s.page](c,moved)}
 return {render,hint,button,ticket,keys}
})();
