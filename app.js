'use strict';
(()=>{
const $=id=>document.getElementById(id),app=$('app'),pop=$('pop'),msg=$('toast');
let live=null,m=null,delay,watch=null,view='',modalType='',seen=0,d={},last='',scrollOnNext=false;
const role=()=>m?.s?.seats[m.who]??-1;
const url=code=>location.origin+location.pathname+'?v=oldmates#ride='+code;
const ownUrl=(code,who)=>'#'+(who?'ride':'cab')+'='+code;
const other=()=>m.s.names[1-role()]||'搭档';
const snd=name=>Foley.play(name);
const draft=()=>({snack:-1,note:-1,nick:'',say:''});
function toast(t){
 msg.textContent=t;clearTimeout(delay);delay=setTimeout(()=>msg.textContent='',3250)
}
// 点播不触发房间消息。换幕、离开或系统切后台时停止播放。
let playback=null;
const channels=['last','paw','stamp','desk','notice','year'];
function paintRadio(){
 document.querySelectorAll('button.air').forEach(node=>{
  const active=playback&&node.dataset.a==='listen:'+playback.key;
  node.setAttribute('aria-pressed',String(!!active));
  node.querySelector('.airState').textContent=active?'停止播放':'听语音'
 })
}
function stopRadio(){
 const entry=playback;if(!entry)return;
 playback=null;
 entry.audio.onended=entry.audio.onerror=null;
 entry.audio.pause();
 paintRadio()
}
function listen(key){
 const same=playback?.key===key;
 stopRadio();
 if(same||!channels.includes(key))return;
 const fail=()=>toast('语音暂时没接通。可以直接读字幕，或再点一次。');
 if(typeof Audio==='undefined')return fail();
 const audio=new Audio(),entry={audio,key};
 playback=entry;paintRadio();
 const stop=()=>{if(playback===entry)stopRadio()};
 const error=()=>{if(playback===entry){stop();fail()}};
 audio.onended=stop;audio.onerror=error;
 audio.src='assets/voice/'+key+'.mp3';
 try{audio.play()?.catch(error)}catch{error()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRadio()});
window.addEventListener('pagehide',stopRadio);
function close(){if(pop.open)pop.close();modalType='';pop.innerHTML=''}
function modal(title,html,type='info'){
 modalType=type;pop.innerHTML='<div class="between modalHead"><h3 id="dialogTitle">'+esc(title)+'</h3>'+circle('close','close','关闭')+'</div><div class="stack modalBody">'+html+'</div>';
 if(!pop.open)pop.showModal();pop.scrollTop=0;
}
function start(code,who,data){
 if(!goodBrowser())return;
 if(!Session.good(code))return toast('没认出这张邀请，请粘贴完整链接。');
 stopRadio();live?.end();close();d=draft();last='';m=null;view='';seen=0;
 history.replaceState(null,'',ownUrl(code,who));
 live=Session.start(code,who,data,refresh,toast);refresh(live.model(),'open')
}
function goodBrowser(){
 if(window.isSecureContext&&crypto?.subtle&&typeof WebSocket==='function')return true;
 modal('换到浏览器里打开','<p>联机需要 HTTPS 和浏览器加密支持。请用手机自带浏览器打开游戏网页。</p>');return false
}
function invite(){
 const u=url(m.code),qr=qrcode(0,'M');qr.addData(u);qr.make();
 modal('叫上老友，一起查案','<p class="sub">远程就发链接，坐在一起可以扫码。两人都留在浏览器里，等车铃响。</p><div class="qr">'+qr.createSvgTag({cellSize:4,margin:17,scalable:true})+'</div><div class="grid2">'+b('copy','复制邀请','gold')+b('share','分享链接','soft')+'</div><input id="copyUrl" readonly aria-label="搭档专属链接" value="'+esc(u)+'"><p class="fine">只发给搭档。这个链接可加入本局，别贴到公开群。若在聊天窗口里打不开，请复制到系统浏览器。</p>','invite')
}
async function copy(){
 const u=url(m.code);
 try{await navigator.clipboard.writeText(u);toast('邀请已复制，发给另一位吧。');if(modalType==='invite')close()}
 catch{if(!$('copyUrl'))invite();$('copyUrl').focus();$('copyUrl').select();toast('长按已选的链接，选择复制。')}
}
function how(){
 modal('两部手机，一趟夜班','<div class="paper receipt"><b>广州黄埔　/　双人合作</b><p>虚构的南岗夜班，约 30 至 45 分钟。两个人各用一部手机，无需注册，适合同时语音通话。</p></div><ol><li>一人开房，点「邀请搭档」发链接。另一人打开邀请，各自选司机或售票员。</li><li>线索分在两块屏幕上。把看见的细节讲给对方，或用底部的传话筒。每幕两人都确认才会向前。</li><li>「阿晴的对讲机」可点播普通话配音，仅自己听到。右上角喇叭单独控制雨声和车铃。</li><li>遇到困难，点上方的问号。刷新后用原来的手机、浏览器和链接续玩。开房手机也要在线。</li></ol>'+privacy()+b('close','知道了','gold'))
}
function privacy(){return '<details><summary>联网和存档说明</summary><p class="fine">游戏页面由 GitHub Pages 提供。两台设备通过外部公共消息中继传送加密游戏数据，服务方仍能看到连接地址与流量信息。房间钥匙在邀请链接中。分屏隐藏线索是玩法约定，双方设备持有游戏数据。请勿输入隐私信息。</p><p class="fine">双方浏览器本地暂存昵称、选择和最近 12 条传话，下次访问时清理超过 7 天的旧局。无痕或内置浏览器可能清理存档。公共线路不保证始终可用，断线时先回到原浏览器重连。游戏不会订位、收款或使用麦克风。</p></details>'}
function home(){
 stopRadio();live?.end();live=null;m=null;view='home';last='';close();clearInterval(watch);
 history.replaceState(null,'',location.pathname+location.search);window.scrollTo(0,0);
 const recent=Session.recent();
 app.innerHTML='<section class="poster"><div class="posterPhoto"></div><div class="mast"><div class="brand">'+ic('bus')+' 南岗站<span></span>老友特别场</div>'+circle('help','help','玩法说明')+'</div><div class="hero"><div class="edition"><b>05</b> 广州 · 黄埔　/　12.31</div><h1>零点失物<br>招领处 <em>搭枱</em></h1><p>两个老友，四件失物，一只值班猫。<br>到了零点，谁来领第五件？</p></div><div class="boarding"><div class="routeLine"><span>南岗</span><i></i><span>南海神庙</span><i></i><span>文冲</span><i></i><span>鱼珠</span></div>'+
  (recent?b('resume',ic('card')+'继续上次夜班','gold wide'):'')+
  '<div class="homeBtns">'+b('new','开一间双人房',recent?'soft':'gold')+b('join','加入房间','soft')+'</div><p class="fine center">两部手机　·　两人同时在线　·　约 30–45 分钟</p></div></section>'
}
function landing(code){
 if(!goodBrowser())return;
 if(Session.record(code,1)){start(code,1);return}
 home();history.replaceState(null,'',location.pathname+location.search+'#ride='+code);
 $('app').querySelector('.hero').innerHTML='<div class="edition"><b>05</b> 老友组队票</div><h1>老友，开工！<br>末班车有案。</h1><p>前后门分头查，谁先找到线索？<br>先说好，值班猫的口供不算。</p>';
 app.querySelector('.boarding').innerHTML='<div class="inviteStub"><span>南岗站</span><span>双人查案</span><span>夜班 · 05</span></div>'+b('accept:'+code,'接受邀请，上车 '+ic('next'),'gold wide')+b('home','回到首页','textBtn wide');
}
function route(){
 const h=location.hash.slice(1),[type,code]=h.split('=');
 if(type==='ride'&&Session.good(code))return landing(code);
 if(type==='cab'&&Session.good(code)&&Session.record(code,0))return start(code,0);
 home();
 if(h)modal('这张票没有对上','<p>请让开房的人点「邀请搭档」发来完整链接。开房页地址只供本人在原浏览器续玩。</p>'+b('join','粘贴邀请链接','gold'))
}
function network(){
 if(!m)return;
 const badge=$('conn'),mode=m.live?'live':'';
 if(badge){
  badge.className='conn '+mode;
  const word=m.live?(m.waiting?'同步中':'两人在线'):m.blocked?'座位已满':m.net==='online'?(m.paired?'等搭档重连':m.who?'正在找房主':'等候搭档'):m.net==='local'?'连接线路中':'正在连接';
  badge.innerHTML='<i></i>'+word
 }
 const warn=$('offline');
 if(warn){
  warn.hidden=m.live||(!m.paired&&m.s?.page==='lobby');
  warn.innerHTML=m.volatile?'本浏览器不能保存，别关闭页面。':m.blocked?'座位已有人，请换一张邀请。':(m.who?'等开房手机回到游戏':'请搭档用原链接回来')+' · '+b('retry','重连','textBtn')
 }
}
function chatLog(){
 const html=m.s.mail.map(x=>'<div class="bubble '+(x.r===role()?'self':'')+'"><small>'+esc(m.s.names[x.r]||roles[x.r])+'</small><p>'+esc(x.t)+'</p></div>').join('');
 return html||'<p class="fine">把你发现的线索说给另一扇门的人听。也可以同时开语音通话。</p>'
}
function chat(){
 seen=m.s.mail.at(-1)?.id||0;
 modal('前后门传话','<div id="log">'+chatLog()+'</div><div class="row">'+['收到','再说一次','等我一下'].map((x,i)=>b('quick:'+i,x,'soft small')).join('')+'</div><form id="post"><input id="word" autocomplete="off" aria-label="传话给搭档" maxlength="86" placeholder="告诉搭档你的发现" value="'+esc(d.say)+'"><button class="gold" type="submit">发送</button></form><small class="fine">本局保留最近 12 条。请勿发送敏感信息。</small>','chat');
 if($('log'))$('log').scrollTop=$('log').scrollHeight;
 chatBadge()
}
function chatBadge(){
 if(!$('chatBadge')||!m.s)return;
 const x=m.s.mail.at(-1),unread=x&&x.id>seen&&x.r!==role();
 $('chatBadge').innerHTML=(unread?'<b class="liveDot"></b>':'')+'传话';
 const bar=$('latest');
 if(bar){bar.hidden=!unread;bar.textContent=unread?other()+'　'+x.t:''}
}
function menu(){
 const host=!m.who;
 modal('夜班手册','<div class="paper receipt"><div class="between"><b>第 '+(m.s?.seed||'—')+' 场</b><span>'+(host?'开房人':'受邀人')+'</span></div><p>'+(m.live?'搭档在线，可以开工。':m.net==='online'?'中继已连上，等搭档回到游戏。':'正在联系中继。网络受限时请换用系统浏览器或移动数据。')+'</p></div>'+
  (host?b('invite','查看邀请链接和二维码','gold'):'')+b('retry','重新连接','soft')+b('guide','玩法和存档说明','soft')+
  (host&&m.paired&&m.s.page!=='end'?b('change','搭档要换手机','soft'):'')+
  b('home','回首页，保留进度','soft')+
  '<p class="fine">'+(m.volatile?'此浏览器不能保存，尽量不要关页面。':'离开时另一位会等候。回原浏览器打开游戏，选择继续即可。')+'</p>')
}
function context(){
 const r=role();return {m,s:m.s,q:m.q,r,d,ready:m.s?.ready[r],send:(k,v)=>live.move(k,v),modal,close,toast,update:render}
}
function base(){
 app.innerHTML='<div class="mobile"><header><div class="topbar">'+circle('menu','menu','夜班菜单')+'<div><div class="barLabel" id="place"></div><button id="conn" class="conn" data-a="menu"></button></div><span class="spacer"></span><span id="sound"></span>'+circle('help','help','本幕提示')+'</div><div id="progress"></div></header><div id="offline" hidden></div><main id="main"></main><div id="dock"></div></div>';
 soundIcon()
}
function soundIcon(){if($('sound'))$('sound').innerHTML=circle('audio',Foley.on()?'audio':'mute',Foley.on()?'关闭环境音效':'开启环境音效')}
function bottom(c){
 const [text,enabled]=Story.button(c),r=c.r,s=c.s,ready=s.ready[r];
 const cue=s.page==='stage'&&s.chairs===3&&(r===0?!(s.tea&1):s.tea===1);
 const status=r<0?'':(s.ready[1-r]?'搭档已确认':ready?'等搭档确认':'');
 const chatting=r>=0&&s.seats[1-c.m.who]>=0;
 return (chatting?'<button id="latest" class="latest" data-a="chat" hidden></button>':'')+
 '<div class="dockRow">'+(chatting?b('chat',ic('two')+'<small id="chatBadge">传话</small>','pager','aria-label="传话"'):c.m.who?'':b('invite',ic('card')+'邀请','pager'))+
 (cue?b('thank',ic(r?'paw':'driver')+'<strong>'+(r?'替叉烧接戏':'亮词，向叉烧发问')+'</strong>','gold go',c.m.live?'':'disabled'):
 b('ok',(status?'<small>'+status+'</small>':'')+'<strong>'+esc(text)+'</strong>',(ready?'soft':'gold')+' go',!enabled||!c.m.live?'disabled':''))+'</div>'
}
function render(moved=-1){
 if(!m)return;
 if(!$('main'))base();
 const c=context(),s=m.s;
 network();
 if(m.blocked||!s){
   $('main').innerHTML='<div class="lobbyPic"></div>'+ (m.blocked?'<h2>两把椅子都有人了</h2><p>请原来的搭档用上次的浏览器打开。换手机时，让开房人从菜单换张邀请。</p>':'<h2>正在等前门开灯…</h2><p class="sub">请让开房人也留在游戏里。第一次连接可能需要几秒。如果一直等不到，请换用手机自带浏览器，检查双方的网络。</p>'+b('retry','重新连接','gold'))+b('home','返回首页','soft');
   $('dock').innerHTML='';return
 }
 const phase=Game.pages.indexOf(s.page);
 $('place').textContent=(c.r<0?'南岗站':roles[c.r])+'　/　'+Game.labels[phase];
 $('progress').style.setProperty('--n',((1+phase)*100/Game.pages.length)+'%');
 const active=document.activeElement,focus=active?.id,sel=active?.selectionStart;
 const preview=s.page==='stage'&&view===s.page&&moved<0?$('art'):null;
 $('main').innerHTML=Story.render(c,moved);
 if(playback){if(document.querySelector('button.air[data-a="listen:'+playback.key+'"]'))paintRadio();else stopRadio()}
 if(preview&&$('art'))$('art').replaceWith(preview);
 if(focus==='nick'&&$('nick')){$('nick').focus({preventScroll:true});$('nick').setSelectionRange(sel,sel)}
 $('dock').innerHTML=s.page==='end'?'':bottom(c);
 $('dock').hidden=s.page==='end';chatBadge();
 if(s.page==='end')finish(c)
}
function finish(c){
 clearInterval(watch);
 const getLeft=()=>Math.min(5,Math.max(0,Math.ceil((c.s.finishAt-Date.now()-m.offset)/1000)));
 const tick=()=>{
   const n=getLeft();
   if(!n){
    if($('count')){$('count').remove();snd('bell')}
    clearInterval(watch);Story.ticket(c.s,c.q);
    if(document.fonts)document.fonts.ready.then(()=>{if(view==='end')Story.ticket(c.s,c.q)});
    return
   }
   if(!$('count'))app.insertAdjacentHTML('beforeend','<div id="count"><div><span>南岗站　/　两地同时开年</span><b id="beat"></b><p>一起喊声新年好，给老友拜个年！</p></div></div>');
   if($('beat').textContent!==String(n)){$('beat').textContent=n;snd('dial')}
 };
 if(getLeft())watch=setInterval(tick,80);tick()
}
function refresh(model,kind){
 const old=m?.s;
 m=model;
 const page=m.blocked?'blocked':m.s?.page||'connect',fresh=page!==view;
 if(m.live&&modalType==='invite')close();
 if(fresh){
   stopRadio();close();msg.textContent='';view=page;clearInterval(watch);window.scrollTo(0,0);
   if(old)snd(({stage:'curtain',letters:'paper',bus:'wiper',clock:'open',fold:'fold',report:'bell',desk:'purr',date:'tea'})[page]||'paper');
   Foley.rain(!['end','stage','date'].includes(page))
 }
 if(m.s?.page==='memory'&&m.s.ready[role()]){d.snack=m.s.snacks[role()];d.note=m.s.notes[role()]}
 let moved=-1;
 if(!fresh&&old&&page==='stage'&&old.chairs!==m.s.chairs){
  moved=(m.s.chairs^old.chairs)&1?0:1;snd('chair')
 }
 const mailChanged=old&&m.s&&old.mail.at(-1)?.id!==m.s.mail.at(-1)?.id;
 if(mailChanged&&modalType==='chat'&&$('log')){
  $('log').innerHTML=chatLog();$('log').scrollTop=$('log').scrollHeight;seen=m.s.mail.at(-1)?.id||0
 }
 if(mailChanged&&m.s.mail.at(-1)?.r!==role())snd('bell');
 if(!fresh&&old&&m.s?.page==='stage'&&m.s.tea!==old.tea)snd(m.s.tea===3?'purr':'knock');
 if(!fresh&&kind==='status'&&m.s&&$('main')){
   network();if(page!=='end'&&page!=='blocked')$('dock').innerHTML=bottom(context());chatBadge();return
 }
 if(!fresh&&mailChanged&&old.rev+1===m.s.rev){chatBadge();return}
 render(moved);
 if(page==='stage'&&m.s.chairs===3&&(fresh||old?.chairs!==3||m.s.tea!==old?.tea)){
  const cue=document.querySelector('.taDa')||document.querySelector('.script.cue');
  if(cue&&!pop.open)requestAnimationFrame(()=>{
   if(cue.isConnected&&cue.getBoundingClientRect().bottom>$('dock').getBoundingClientRect().top-10){
    cue.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
  })
 }
}
function again(){
 modal('开下一班车？','<p>一人新开房间，再把新邀请发给搭档。上一张票请先保存。</p>'+b('new','开一间新房','gold'))
}
function join(){
 modal('加入搭档的夜班','<p>让搭档点「邀请搭档」复制链接。直接打开也能加入。</p><input id="inviteText" type="text" aria-label="粘贴邀请链接" autocomplete="off" autocapitalize="off" placeholder="在这里粘贴邀请链接">'+b('openRide','打开邀请','gold'))
}
function post(text){
 if(!m.live){toast('等搭档连上后再发。');return}
 if(!text.trim())return;
 live.move('say',text);d.say='';if($('word'))$('word').value=''
}
function actions(id){
 const [key,k='',val='']=id.split(':');
 if(key==='home'){home();return}
 if(key==='close'){close();return}
 if(key==='guide'){how();return}
 if(key==='new'){if(goodBrowser())start(NightLink.token(),0);return}
 if(key==='join'){join();return}
 if(key==='openRide'){
  const t=$('inviteText').value.trim(),tk=t.match(/#ride=([\w-]{32})(?:\W|$)/)?.[1]||t;
  if(!Session.good(tk))return toast('请粘贴完整的搭档邀请。');
  start(tk,1);return
 }
 if(key==='accept'){start(k,1);return}
 if(key==='resume'){const z=Session.recent();if(z)start(z.code,z.who);return}
 if(key==='help'){
   if(!live||!m.s||m.s.page==='lobby')return how();
   const c=context(),part=Game.engine(m.s.page);
   modal('叉烧的提示',part?part.hint(c):Story.hint(c));return
 }
 if(!m||!live)return;
 if(key==='invite')return invite();
 if(key==='copy')return copy();
 if(key==='share'){
  if(navigator.share)navigator.share({title:'老友，来南岗搭个班！一起查末班车失物案',url:url(m.code)}).catch(e=>{if(e.name!=='AbortError')copy()});
  else copy();return
 }
 if(key==='change'&&!m.who){
  modal('让搭档换一部手机','<p>这会停用旧房间，保留当前进度。原搭档会掉线，请把新邀请只发给本人。</p>'+b('rotate','换一张邀请','gold'));return
 }
 if(key==='rotate'&&!m.who){start(...live.rotate());invite();return}
 if(key==='menu')return menu();
 if(key==='retry'){close();live.reopen();toast('正在重新联络这趟车。');return}
 if(key==='listen'){listen(k);return}
 if(key==='audio'){const on=Foley.toggle();soundIcon();toast(on?'雨声与车铃已开启':'环境音效已关闭');return}
 if(!m.s)return;
 const c=context(),{s,q,r}=c;
 if(key==='seat'){live.move('seat',k+(d.nick||''));return}
 if(key==='rename'){modal('改我的昵称','<input id="newName" maxlength="8" aria-label="新昵称" value="'+esc(s.names[r])+'">'+b('setName','换好名牌','gold'));return}
 if(key==='setName'){d.nick=$('newName').value;close();live.move('seat',r+d.nick);return}
 if(key==='chat'){chat();return}
 if(key==='quick'){post(['收到','再说一次','等我一下'][+k]);return}
 if(key==='ok'){
  if(r<0)return;
  if(s.page==='memory'&&!s.ready[r]){live.move('seal',''+d.snack+d.note);return}
  if(s.page==='date'&&!s.ready[r])snd('stamp');
  live.move('okay',s.ready[r]?'0':'1');return
 }
 if(key==='d'||key==='p'){
  if(s.ready[r]&&!['close','note','hint','reason','conflict','call','take','light','view','exhibit','verify'].includes(k))return toast('你已确认。想修改，先取消等待。');
  snd(({take:'paper',draft:'paper',set:'stamp',station:'dial',digit:'dial',turn:'dial',bend:'fold',clamp:'stamp',claim:'paper'})[k]||'tap');
  (key==='d'?Dispatch:Paper).click(c,k,val);return
 }
 if(key==='ink'||key==='snack'){d[key==='ink'?'note':'snack']=+k;snd('paper');render();return}
 if(key==='giveKey'){post('你的对照表　'+Story.keys(q,r));toast('这半张铃票递过去了。');return}
 if(['wipe','bell','resetBell','chair','thank','food','day','when','venue'].includes(key)){
  if(key==='bell')snd(['wiper','dial','bell','purr'][+k]);
  if(key==='wipe')snd(r?'tea':'purr');
  live.move(key,k);return
 }
 if(key==='story'){
  const food=i=>treats[i][s.snacks[i]];
  modal('散场手记','<p class="fine">车房年会　第 '+s.seed+' 场　/　'+s.names.map(esc).join(' 与 ')+'</p><div class="paper receipt"><h3>《搭枱 · '+playName(s)+'》</h3>'+[0,1].map(i=>'<section><b>'+food(i)+'　/　'+(i?'叉烧':'司机')+'</b><p>'+lines[i][s.notes[i]]+'</p><small>'+gloss[i][s.notes[i]]+'</small></section>').join('')+'</div><p class="quote">'+finalGesture(s)+'</p><p>四件道具还给了戏班。第 05 号失物是去年被加班挤掉的那半小时。戏班把整条街的老街坊都叫来了，给这两个老友凑齐了一个观众席。</p><p>元旦 '+Watch.time(q.watch.answer)+' 至 '+Watch.time(q.watch.answer+2)+'，她俩准时下班。车房的交班簿上破天荒多了一行字。</p><p class="quote">明年还演吗？我们自带凳子。</p>'+b('close','收好手记','gold'));return
 }
 if(key==='save'){
  const a=document.createElement('a');a.download='南岗老友票-'+s.seed+'.png';a.href=$('ticket').src;document.body.append(a);a.click();a.remove();return
 }
 if(key==='again')again()
}
document.addEventListener('input',e=>{
 if(e.target.id==='nick')d.nick=e.target.value;
 if(e.target.id==='word')d.say=e.target.value
});
document.addEventListener('submit',e=>{if(e.target.id==='post'){e.preventDefault();post($('word').value)}});
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-a]');if(!target||target.disabled||pop.open&&!pop.contains(target))return;
 actions(target.dataset.a)
});
pop.addEventListener('cancel',()=>{modalType=''});
window.addEventListener('hashchange',route);
route()
})();
