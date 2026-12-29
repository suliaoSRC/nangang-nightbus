'use strict';
const Story=(()=>{
 const hd=(title,desc='')=>'<h2>'+title+'</h2>'+(desc?'<p class="sub">'+desc+'</p>':'');
 const pill=(t,on)=>'<span class="badge '+(on?'lit':'')+'">'+t+'</span>';
 const chip=(id,t,on)=>b(id,t,'chip '+(on?'picked':''),'aria-pressed="'+on+'"');
 const name=(s,r)=>esc(s.names[r]||roles[r]);
 const tag=r=>r?'后门':'前门';
 // 每台手机独立点播。未亮出的回答只显示在售票员手机上。
 const radio=(key,caption='')=>b('listen:'+key,
  '<span class="airDisc">'+ic('audio')+'</span><span class="airText"><span class="airTitle">阿晴的对讲机 <i>·</i> <span class="airState">听语音</span></span>'+
  (caption?'<span class="airCaption">'+esc(caption)+'</span>':'')+'</span><span aria-hidden="true" class="airWave"><i></i><i></i><i></i><i></i><i></i></span>',
  'air'+(caption?'':' brief'),'aria-pressed="false"');
 const intro=r=>r?'值班猫叉烧叼着一张投诉单进了茶楼。大伙儿认定它要申诉。你会学猫叫，伙计就让你替它写一句辩词。':'值班猫叉烧趴在茶楼的意见簿上，压住了整整三行投诉。伙计递给你一张点心纸，让你挑一件写下来。';
 function lobby({s,r,m,d}){
  const available=r<0,other=s.seats[1-m.who];
  const my=r>=0?name(s,r):'';
  const seats=roles.map((t,i)=>{
    const busy=other===i,on=r===i;
    return b('seat:'+i,'<span class="seatTop">'+ic(i?'card':'driver')+'<small>'+cast[i]+'</small></span><strong>'+t+'</strong><span>'+(i?'听后门铃 · 核道具':'看前窗 · 记乘客')+'</span><em>'+(busy?name(s,i)+' 已入座':on?'✓　我 · '+my:'坐这边')+'</em>','seatCard '+(on?'chosen':'')+(busy?' filled':''),busy?'disabled':'aria-pressed="'+on+'"')
  }).join('');
  return '<div class="lobbyPic"><div><small>12.31　广州 · 黄埔</small><h2>05 号车，今晚收工</h2></div></div>'+
  (!m.who&&!m.live?'<div class="inviteLine"><div><b>还差一位搭档</b><p class="fine">发专属链接，或让对方扫码。</p></div>'+b('invite','邀请搭档','gold')+'</div>':'')+
  '<p class="storyText">阿岚和阿晴，两个从小一起长大的姑娘，也是彼此最好的朋友。</p>'+
  '<div class="between"><h3>'+(available?'选你的身份':'你的座位')+'</h3>'+(available?'<span class="fine">先到先选</span>':b('rename','改昵称','textBtn'))+'</div>'+
  (available?'<input id="nick" placeholder="昵称可留空，沿用角色名" aria-label="我的昵称" autocomplete="off" maxlength="8" value="'+esc(d.nick||'')+'">':'')+
  '<div class="grid2">'+seats+'</div><p class="fine">两人都确认才发车。发车后不能换角色。</p>'+
  radio('last','老友，最后一班车啦！你看前门，我去后面查票。')+
  '<p class="storyText">去年跨年临时加班，她俩一人一碗泡面。今年跑完 05 号车退役前的最后一班，说好要吃顿像样的。</p>'
 }
 function memory({s,r,d}){
  const n=s.ready[r]?s.snacks[r]:d.snack, t=s.ready[r]?s.notes[r]:d.note;
  if(s.ready[r])return '<div class="memoryArt"></div>'+hd('你的纸条已压在碟底')+'<div class="paper slip"><span>旧街茶楼　/　'+(r?'九月':'三月')+'</span><h3>'+treats[r][n]+'</h3><p>'+lines[r][t]+'</p><div class="wax">封</div></div><p class="sub">台词先保密。两份稿子都收好，就回到跨年夜的末班车。</p>';
  return '<div class="eyeline">'+(r?'九月 · 后门':'三月 · 前窗')+'　/　只给你看</div>'+hd(r?'叉烧要申诉':'被猫压住的投诉簿',intro(r))+
  '<div class="paper receipt"><div class="between"><h3>那晚，你点了什么？</h3><span>茶档存根</span></div><div class="snacks">'+treats[r].map((v,i)=>chip('snack:'+i,v,n===i)).join('')+'</div><p>伙计不写名字，拿你点的夜宵当落款。</p></div>'+
  '<h3>'+(r?'替叉烧写一句，越理直气壮越好。':'要是叉烧能说话，你最想问哪件事？')+'</h3><div class="vList">'+lines[r].map((v,i)=>b('ink:'+i,'<span>'+v+'<small>'+gloss[r][i]+'</small></span>','lineOpt '+(i===t?'on':''),'aria-pressed="'+(i===t)+'"')).join('')+'</div><p class="fine">选一句写在纸背，哪句都行。记住夜宵，先别对词。</p>'
 }
 const glyphs=['<path d="M8 18a5 5 0 0 1 1-10 7 7 0 0 1 13 2 4 4 0 1 1 1 8H7M10 22l-2 5m9-5-2 5m9-5-2 5"/>','<path d="M11 25h10M13 29h6m-8-8c0-4-5-5-5-10a10 9 0 0 1 20 0c0 5-5 6-5 10z"/>','<path d="M3 18h26l-5 7H8zM16 17V3l9 11H16M12 8l-6 6h6zM3 28h26"/>','<path d="M5 13V5l7 5a15 15 0 0 1 8 0l7-5v9c7 19-30 19-22-1zM11 16v2m10-2v2m-7 3 2 2 2-2"/>'];
 const bell=i=>'<svg class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">'+glyphs[i]+'</svg>';
 function keys(q,r){
   const visit=Game.bellSeq(q),map=Game.bellKey(q);
   return visit.filter((x,i)=>i%2!==r).sort((a,b)=>a-b).map(n=>(n+1)+' 号是'+Game.bells[map[n]]).join('，')
 }
 function desk({s,q,r}){
  const picks=s.marks[r],ok=Game.done({s,q,r});
  if(!s.wiped[r])return '<div class="catPhoto"></div>'+hd('猫爪底下，两张湿票','值班猫叉烧慢慢松开爪子。票上只剩半行字，另一半沾在热茶杯底。') +radio('paw','叉烧，爪子抬一下。哎？底下怎么还有两张票啊？')+'<p class="quote">末班车，四人留物。另有第 05 号失物，数量 30，单位……</p>'+
  b('wipe',r?'用杯口的热气烘干票背':'趁它打哈欠，抽出铃票','gold wide');
  const seq=Game.bellSeq(q).filter((x,i)=>i%2===r);
  return hd('两张票，四声铃','旧记录匣要听见前后门各响两声。你知道搭档的铃声，搭档知道你的。')+
  '<div class="paper receipt"><div class="between"><h3>你手上的对照表</h3>'+ic('card')+'</div><h2>'+keys(q,r)+'</h2>'+b('giveKey',ic('card')+'把对照表递给搭档','inkBtn')+'</div>'+
  '<div class="between"><h3>'+tag(r)+' · 请按这个顺序</h3>'+pill(ok?'铃声吻合':'只按两声',ok)+'</div>'+
  '<div class="grid2">'+seq.map((n,i)=>'<div class="bellSlot"><span>'+(n+1)+' 号</span><b>'+(Game.bells[picks[i]]||'？')+'</b></div>').join('')+'</div>'+
  '<div class="bellPad">'+Game.bells.map((x,i)=>b('bell:'+i,bell(i)+x,'soft',picks.length>=2?'disabled':'')).join('')+'</div>'+
  '<div class="between"><p class="fine">'+(ok?'记录匣里传来咔哒一声。':picks.length===2?'次序对不上，再问搭档看看。':'去下方传话，找对方的两条对照。')+'</p>'+b('resetBell','重敲','textBtn')+'</div>'
 }
 function letters({s,q}){
  const playParts=['值班猫叉烧','查案的司机','报幕员','打板师傅'];
  const slips=Folds.read(q.fold,s.pMoves);
  return '<div class="eyeline">12 月 31 日　/　23:59</div>'+hd('离零点还差一分钟')+
   '<div class="paper invitation"><div class="between"><b>车房开年戏《搭枱》</b><span>头场</span></div>'+
   [0,1].map(i=>'<section><small>'+(i?'九月':'三月')+'　/　'+treats[i][s.snacks[i]]+'　·　'+name(s,i)+'</small><p>饰　'+playParts[slips[2*i+1]]+'</p></section>').join('')+
   '<i class="roundStamp">入选</i></div><p class="quote">“我哋收咗成年稿，投诉叉烧嘅有一百封，帮佢讲嘢嘅得一封。”<small>一百封投诉，只有一封替叉烧说话。</small></p>'+
   '<p class="storyText">阿宽从柜底摸出一张发黄的合照。小学联欢会，两个小姑娘挤在后台，一人举着话筒，一人顶着纸糊的猫头。</p><p class="storyText">零点到了。车房里一片「新年好」，有人把当年那只纸猫头从窗户递了进来。</p>'
 }
 function stage({s,q,r},moved=-1){
  const both=s.chairs===3,mine=!!(s.chairs&(1<<r)),done=s.tea===3;
  const top='<div class="eyeline">元旦　/　'+Watch.time(q.watch.answer)+' · 车房开锣</div>'+
   '<div class="stageArt" id="art">'+theatreArt(s.chairs,moved)+'</div>';
  if(!both)return top+hd('老搭档，再演一回','红绒布一拉开，台下坐满了街坊。台上两把椅子，一把朝前，一把朝后，都是从 05 号车卸下来的。')+
   (mine?'<p class="quote">你已就位。等搭档把另一把椅子转过来。</p>':b('chair',ic(r?'card':'driver')+'转过我的椅子','gold wide'));
  const cards=[0,1].map(i=>{
   const sent=!!(s.tea&(1<<i)),cue=i===r&&!sent&&(r===0||!!(s.tea&1));
   const label=name(s,i)+'　/　'+(i?'替叉烧答辩':'发问')+(sent?'　✓':i===r?'　·　你的台词':'');
   return '<div class="lineOpt script '+(cue?'cue':sent?'played':'')+'"><small>'+label+'</small>'+
    (i===r||sent?'<strong>'+lines[i][s.notes[i]]+'</strong><small>'+gloss[i][s.notes[i]]+'</small>'+(i===1?radio(['stamp','desk','notice'][s.notes[i]]):''):'<span class="masked">'+(i?'纸猫头动了一下。':'话筒传来两声轻咳。')+'</span>')+'</div>'
  }).join('');
  const turn=r===0?!(s.tea&1):s.tea===1;
  return top+'<div class="vList" aria-live="polite">'+cards+'</div>'+
    (done?'<div class="taDa"><small>《搭枱 · '+playName(s)+'》</small><p>'+finalGesture(s)+'</p></div>':
     turn?'<p class="fine">轮到你了。可以开着电话念，也可以直接点下方按钮亮出台词。粤语、普通话都行。</p>':
     '<p class="sub">'+(s.tea&1?'等售票员接戏。':'先等司机开口。')+' 对方亮词后，这里就会揭晓。</p>')
 }
 function date({s,q,r}){
  const select=(key,list,n)=>'<div class="row">'+list.map((t,i)=>chip(key+':'+i,t,i===n)).join('')+'</div>';
  const order=i=>s.food[i]<0?'还没点':dishes[s.food[i]];
  return '<div class="afterRain"><p>散场时，站长退回两张没用过的餐券。背面一行小字，还是她俩去年一边拆泡面一边写的。「有效期到吃上为止。」</p><strong>“今年趁热食，边个讲加班就边个洗碗！”</strong></div>'+radio('year','新年好，老友！今年趁热吃，谁提加班谁洗碗！')+
   hd('老友，几时开饭？','第 05 号失物，是去年被加班挤掉的三十分钟。戏里她俩领回来了。戏外，给你们自己也留半小时，见面或线上吃顿饭。')+
   '<div class="paper receipt"><div class="between"><b>'+Game.days[s.day]+'　'+Game.times(q)[s.when]+'</b><span>'+Game.venues[s.venue]+'</span></div>'+
   [0,1].map(i=>'<div class="between orderRow"><span>'+name(s,i)+'</span><strong>'+order(i)+'</strong>'+(s.ready[i]?'<i>已盖印</i>':'')+'</div>').join('')+
   (s.food[0]>=0&&s.food[0]===s.food[1]?'<p>伙计大笔一挥，写上「两份」。这下不用猜谁吃最后一个了。</p>':'')+'</div>'+
   (r?'<h3>你定见面地点，司机定时间</h3>'+select('venue',Game.venues,s.venue):'<h3>你定时间，售票员定地点</h3>'+select('day',Game.days,s.day)+select('when',Game.times(q),s.when))+
   '<h3>给自己点一份</h3>'+select('food',dishes,s.food[r])+
   '<p class="fine">改约定会清除两枚印。两人盖印后一起倒数，生成纪念票，不会向商家订位。</p>'
 }
 function end(c){
  return '<div class="dawnPhoto"><div><small>05 号失物　·　两人领回</small><h2>新年好，老友！</h2></div></div>'+
  '<img id="ticket" alt="老友开年纪念票，含本场戏名和饭局时间"><div class="grid2">'+b('save',ic('save')+'保存纪念票','gold')+b('story','看散场手记','soft')+'</div><p class="fine">也可以长按票面保存。票上有你们的昵称和约定，请只分享给想分享的人。</p>'+b('again','换一趟车，再约一局','textBtn')
 }
 function ticket(s,q){
  const img=document.getElementById('ticket');if(!img)return;
  const c=document.createElement('canvas');c.width=1120;c.height=810;const ctx=c.getContext('2d');
  const ink='#3d2632',red='#9c3027',beige='#ffebbe';
  const txt=(t,x,y,n,color=ink,limit=1010,align='left')=>{
   ctx.fillStyle=color;ctx.textAlign=align;ctx.font='bold '+n+'px Station, "Microsoft YaHei",sans-serif';ctx.fillText(t,x,y,limit)};
  ctx.fillStyle=beige;ctx.fillRect(0,0,1120,810);ctx.fillStyle=red;ctx.fillRect(0,0,1120,136);
  txt('南 岗 站　·　老 友 票',50,93,53,beige);
  txt('№ '+s.seed,1060,90,36,beige,315,'right');
  txt(s.names.join('　×　'),50,248,67);
  txt(Game.days[s.day]+'   '+Game.times(q)[s.when],46,377,98,red);
  txt(Game.venues[s.venue]+'　／　'+(s.food[0]===s.food[1]?dishes[s.food[0]]+' × 2':s.food.map(i=>dishes[i]).join(' · ')),50,474,48);
  ctx.lineWidth=3;ctx.strokeStyle='#ac442d99';ctx.setLineDash([18,10]);ctx.beginPath();ctx.moveTo(0,540);ctx.lineTo(1120,540);ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.globalCompositeOperation='destination-out';for(let x of [0,1120]){ctx.beginPath();ctx.arc(x,540,20,0,Math.PI*2);ctx.fill()}ctx.restore();
  txt('开年头场　《搭枱 · '+playName(s)+'》',44,643,46,ink,810);
  txt('老友合编　'+s.snacks.map((n,i)=>treats[i][n]).join('  ×  ')+'　/　05 号车 · 30 分钟',48,744,32,'#784a3f',766);
  ctx.save();ctx.translate(951,679);ctx.rotate(-.16);ctx.strokeStyle=red;
  for(const r of [98,89]){ctx.lineWidth=r===98?7:3;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}
  ctx.fillStyle=red;for(const [x,y,r] of [[-33,-37,9],[-11,-52,10],[12,-52,10],[33,-37,9],[0,-19,19],[-14,-13,12],[14,-13,12]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  txt('已签收',0,49,34,red,150,'center');ctx.restore();img.src=c.toDataURL('image/png');
 }
 function hint({s,q,r}){
  return '<p>'+({lobby:'两部手机打开同一张邀请。选座后两人各自确认一次。',memory:'挑一份夜宵和一句台词。没有对错。到时候认自己的那一碟。',desk:'每人只收到另外一人要用的对照表。把你的表递过去，再用对方的表查自己那两个号码。'+(s.wiped[r]?'<br><br>还卡住的话，展开看本人的两声铃。<details><summary>查看答案</summary>'+Game.answers(q,r).split('').map(x=>Game.bells[x]).join(' → ')+'</details>':''),letters:'两张纸上的夜宵是投稿人的落款。封着的那半边写着戏份。',stage:'各自转椅，司机先点屏幕下方发问，售票员再点下方接戏。双方都能读到已经亮出的台词，无需开麦。',date:'司机负责日期和时间，售票员选择会面地点。每人挑一样点心，再各自盖印。',end:'纪念票为本局生成。长按图片可以保存。'}[s.page]||'和你的搭档商量下一步。')+'</p>'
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
   case 'letters':return ['元旦 '+Watch.time(c.q.watch.answer)+'　上台！',true];
   case 'stage':return [ok?'一起谢幕':s.chairs!==3?(s.chairs&(1<<r)?'等搭档入座':'请转过椅子'):(s.tea&1?'等售票员接戏':'等司机发问'),ok];
   case 'date':return [ok?'盖印，一起倒数':'等两人点好茶点',ok]
  }
  return ['',false]
 }
 function render(c,moved){const part=Game.engine(c.s.page);return part?part.render(c):({lobby,memory,desk,letters,stage,date,end})[c.s.page](c,moved)}
 return {render,hint,button,ticket,keys}
})();
