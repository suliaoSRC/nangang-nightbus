'use strict';
// 房主串行应用动作。访客只补发尚未收到回执的那一条，避免重复转圈、折纸或盖印。
const Session=(()=>{
 const good=t=>typeof t==='string'&&/^[\w-]{32}$/.test(t);
 const prefix='nightbus/v1/',last=prefix+'last';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 let volatile=false;
 function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{volatile=true}}
 function recent(){let a=read(last);return a&&good(a.code)&&record(a.code,a.who)?a:null}
 function record(code,who){const obj=read(prefix+who+code);return obj&&good(obj.id)&&Date.now()-obj.time<7*864e5?obj:null}
 function purge(){
  try{for(const k of Object.keys(localStorage))if(k.startsWith(prefix)&&k!==last&&Date.now()-(read(k)?.time||0)>7*864e5)localStorage.removeItem(k)}catch{}
 }
 function start(code,who,orig,notify,notice){
  let data=orig||record(code,who)||{id:NightLink.token(),peer:'',seq:0,seen:0,log:null,s:who?null:Game.init(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)};
  let channel=null,net='',active=true,peerAt=0,netAt=0,best=1e8,offset=0,pulseAt=0,probeAt=0,ackAt=0,blocked=false,prev='',q,queue=[],seq=0,serial=0;
  const get=()=>{if(data.s&&(!q||q.seed!==data.s.seed)){q=make(data.s.seed);q.seed=data.s.seed}return q};
  const connected=()=>!blocked&&peerAt>0&&Date.now()-peerAt<15500;
  const save=()=>{data.time=Date.now();write(prefix+who+code,data);write(last,{who,code})};
  function model(){return {code,who,s:data.s,q:get(),net,paired:!!data.peer,live:connected(),blocked,volatile,waiting:queue.length,offset}}
  function refresh(kind){if(active)notify(model(),kind)}
  function status(){
    const z=[net,blocked,connected(),data.peer,queue.length>0].join('/');
    if(z!==prev){prev=z;refresh('status')}
  }
  function send(m){if(channel&&!blocked)channel.send({...m,id:data.id,to:data.peer||'',ver:1})}
  function snapshot(extra={}){
    if(!data.peer)return;
    send({kind:'state',s:data.s,ack:data.seen,err:data.log,...extra,at:Date.now()})
  }
  function next(force=false){
    if(!who||!queue.length||!connected())return;
    if(!force&&Date.now()-ackAt<1100)return;
    const t=queue[0];ackAt=Date.now();
    send({...t,kind:'do',n:data.seq+1})
  }
  function hello(){
   if(!who||blocked)return;
   const now=Date.now();pulseAt=now;
   send({kind:'hello',t:now,rev:data.s?.rev??-1,ack:data.seq})
  }
  function receive(m){
   if(!active||blocked||!m||m.ver!==1||!good(m.id)||m.id===data.id||(m.to&&m.to!==data.id))return;
   if(!who){
    if(m.kind==='hello'){
     if(data.peer&&data.peer!==m.id){channel.send({ver:1,id:data.id,to:m.id,kind:'full'});return}
     if(!data.peer){data.peer=m.id;save()}
     peerAt=Date.now();
     if(m.rev!==data.s.rev||m.ack!==data.seen)snapshot({echo:m.t});
     else send({kind:'pong',echo:m.t,at:Date.now()});
     status();return
    }
    if(!data.peer||m.id!==data.peer)return;
    if(m.kind==='bye'){peerAt=0;status();return}
    if(m.kind!=='do'||!Number.isSafeInteger(m.n))return;
    peerAt=Date.now();
    if(m.n===data.seen+1){
     const out=m.page===data.s.page||m.k==='say'?Game.reduce(data.s,get(),1,m.k,m.v):{error:'已翻到下一幕。'};
     if(out.next)data.s=out.next;
     data.seen=m.n;data.log=out.error||null;save();
     if(out.next)refresh(m.k)
    }
    snapshot();status();return
   }
   if(data.peer&&data.peer!==m.id)return;
   if(m.kind==='full'||m.kind==='retire'){blocked=true;peerAt=0;status();return}
   if(m.kind==='bye'){peerAt=0;status();return}
   if(m.kind==='wake'){hello();return}
   if(m.kind!=='state'&&m.kind!=='pong')return;
   if(!Number.isFinite(m.at))return;
   if(m.kind==='state'&&(!m.s||m.s.v!==1||!Game.pages.includes(m.s.page)||!Number.isSafeInteger(m.s.rev)||!Number.isInteger(m.s.seed)||!Array.isArray(m.s.seats)))return;
   const now=Date.now();
   if(!data.peer){if(m.kind!=='state')return;data.peer=m.id}
   peerAt=now;
   if(m.echo){const rtt=now-m.echo;if(rtt>=0&&(rtt<best||now-netAt>40000)){offset=m.at+rtt/2-now;best=rtt;netAt=now}}
   if(m.kind==='state'){
    const changed=!data.s||data.s.rev<m.s.rev;
    if(changed)data.s=m.s;
    const advanced=m.ack>data.seq;
    if(advanced){
     const pending=queue.shift();data.seq=m.ack;
     if(pending&&m.err)notice(String(m.err))
    }
    save();if(changed)refresh('state');next(advanced)
   }
   status()
  }
  function reopen(){
   if(!active||blocked)return;
   const id=++serial;channel?.close();peerAt=0;net='';status();
   channel=NightLink.connect(code,{onmessage:m=>{if(id===serial)receive(m)},onstatus:t=>{
     if(!active||id!==serial)return;
     net=t;status();
     queueMicrotask(()=>{if(who)hello();else if(data.peer)send({kind:'wake'})})
   }});
   if(who)hello();else if(data.peer)send({kind:'wake'})
  }
  function tick(){
   if(blocked||!active)return;
   const now=Date.now();
   if(who&&now-pulseAt>(connected()?4400:1450))hello();
   if(!who&&data.peer&&!connected()&&now-probeAt>3900){probeAt=now;send({kind:'wake'})}
   next();status()
  }
  const timer=setInterval(tick,450);
  function back(){
    if(document.hidden)return;
    if(who)hello();else if(data.peer)send({kind:'wake'});
    tick()
  }
  const away=()=>send({kind:'bye'});
  document.addEventListener('visibilitychange',back);
  window.addEventListener('pageshow',back);window.addEventListener('pagehide',away);
  window.addEventListener('online',reopen);
  function end(){
    if(!active)return;
    away();active=false;clearInterval(timer);channel?.close();
    window.removeEventListener('pageshow',back);window.removeEventListener('pagehide',away);
    document.removeEventListener('visibilitychange',back);window.removeEventListener('online',reopen)
  }
  function move(k,v=''){
   if(!data.s||blocked)return;
   if((who||k!=='seat')&&!connected()){notice('搭档暂未连上。两边保持页面打开，进度会接上。');return}
   if(who){
    if(queue.length>=12)return notice('操作正在同步，请稍等。');
    if(queue.length&&['okay','seal','thank','chair'].includes(k))return notice('上一笔正在同步，请稍等。');
    queue.push({k,v:String(v),page:data.s.page});
    if(queue.length===1)next(true);
    status();return
   }
   const out=Game.reduce(data.s,get(),0,k,String(v));
   if(!out.next){notice(out.error);return}
   data.s=out.next;save();snapshot();refresh(k)
  }
  save();queueMicrotask(reopen);
  return {model,move,end,reopen,rotate(){
    if(who)return;
    send({kind:'retire'});const next=NightLink.token();
    const replacement={...data,peer:'',seen:0,log:null,id:NightLink.token()};
    if(data.s.page==='lobby'){const r=data.s.seats[1];if(r>=0)data.s.names[r]='';data.s.seats[1]=-1}
    data.s.ready=[false,false];data.s.rev++;
    try{localStorage.removeItem(prefix+who+code)}catch{}
    end();return [next,0,replacement]
  }}
 }
 purge();
 return {start,recent,record,good}
})();
