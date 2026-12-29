'use strict';
// 只有开房手机推进权威状态。所有网络动作与本地动作共用同一套校验。
const Game=(()=>{
 const pages=['lobby','memory','bus','desk','wall','report','lock','clock','fold','match','letters','stage','date','end'];
 const labels=['夜班签到','两碟夜宵','雨中车厢','值班室','四站登记','雨棚回电','五号柜','半小时','红线四联','认领半单','开年戏单','老友搭枱','下次见面','纪念票'];
 const venues=['线上开饭','街坊茶楼','融悦汇见面','老地方见'];
 const days=['元旦','1 月 2 日','1 月 3 日','下个周末'];
 const bells=['雨','灯','船','猫'];
 const engine=page=>['bus','wall','report','lock'].includes(page)?Dispatch:['clock','fold','match'].includes(page)?Paper:null;
 const clean=(v,n)=>Array.from(String(v).replace(/[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ').trim()).slice(0,n).join('');
 function init(seed){
  return {v:1,seed,rev:0,page:'lobby',seats:[-1,-1],ready:[false,false],names:['',''],notes:[-1,-1],snacks:[-1,-1],marks:['',''],wiped:[false,false],chairs:0,tea:0,
    mail:[],day:0,when:0,venue:0,food:[-1,-1],finishAt:0,...Dispatch.init(),...Paper.init()}
 }
 function bellKey(q){return q.tags.map((v,i)=>i).sort((a,b)=>+q.tags[a]-q.tags[b])}
 function bellSeq(q){return [0,1,2,3].map(x=>(x+(q.seed||+q.tags[2]))%4).sort((a,b)=>q.tags[b][1].localeCompare(q.tags[a][1]))}
 function answers(q,r){const key=bellKey(q);return bellSeq(q).filter((x,i)=>i%2===r).map(n=>key[n]).join('')}
 function times(q){return [0,4,8].map(n=>Watch.time(q.watch.answer+n)).concat(['14:30','20:00'])}
 function done(c){
  const {s,q,r}=c;
  if(r<0)return false;
  const part=engine(s.page);if(part)return part.done(c);
  switch(s.page){
   case 'lobby':return true;
   case 'memory':return s.snacks[r]>=0&&s.notes[r]>=0;
   case 'desk':return s.wiped[r]&&s.marks[r]===answers(q,r);
   case 'letters':return true;
   case 'stage':return s.tea===3;
   case 'date':return s.food.every(n=>n>=0);
   default:return false
  }
 }
 function apply(s,q,who,k,v,now=Date.now()){
  if((who!==0&&who!==1)||typeof k!=='string'||typeof v!=='string'||v.length>360||k.length>32)return false;
  const r=s.seats[who],other=1-who;
  if(k==='seat'&&s.page==='lobby'&&/^[01]$/.test(v[0])){
   const role=+v[0];if(role===s.seats[other])return '搭档先一步坐下了，另一边正等着你。';
   if(r>=0){s.ready[r]=false;s.names[r]=''}
   s.seats[who]=role;s.names[role]=clean(v.slice(1),8)||cast[role];return true
  }
  if(r<0)return '请先选身份';
  if(k==='say'){
   const t=clean(v,86);if(!t)return false;
   s.mail=s.mail.slice(-11).concat({id:s.rev+1,r,t});return true
  }
  const c={s,q,r,ready:s.ready[r]};
  if(k==='okay'){
   if(v!==(s.ready[r]?'0':'1'))return false;
   if(v==='1'&&!done(c))return '还差一点，看看这一幕的任务。';
   s.ready[r]=v==='1';
   if(s.ready.every(Boolean)){
    if(!done({...c,r:1-r})||!done(c)){s.ready=[false,false];return '两人再核对一下。'}
    s.page=pages[pages.indexOf(s.page)+1];s.ready=[false,false];
    if(s.page==='end')s.finishAt=now+6200
   }
   return true
  }
  if(s.ready[r]&&s.page!=='date')return '你已确认。想修改，先取消等待。';
  const part=engine(s.page);
  if(part)return part.apply(c,k,v);
  switch(s.page){
   case 'memory':
    if(k==='seal'&&/^[0-2][0-2]$/.test(v)){
     s.snacks[r]=+v[0];s.notes[r]=+v[1];s.ready[r]=false;return apply(s,q,who,'okay','1',now)
    } break;
   case 'desk':
    if(k==='wipe'){s.wiped[r]=true;return true}
    if(!s.wiped[r])return false;
    if(k==='resetBell'){s.marks[r]='';return true}
    if(k==='bell'&&/^[0-3]$/.test(v)&&s.marks[r].length<2){s.marks[r]+=v;return true}
    break;
   case 'stage':
    if(k==='chair'&&!(s.chairs&(1<<r))){s.chairs|=1<<r;return true}
    if(k==='thank'&&s.chairs===3&&!(s.tea&(1<<r))){
     // 只限制售票员的顺序。旧存档中售票员已先谢茶时，司机仍能补上。
     if(r===1&&!(s.tea&1))return '先等司机发问，再轮到售票员接戏。';
     s.tea|=1<<r;return true
    }
    break;
   case 'date':
    if(!/^\d$/.test(v))return false;
    if(k==='food'&&+v<dishes.length){if(s.food[r]===+v)return false;s.food[r]=+v}
    else if((k==='day'&&!r&&+v<days.length)||(k==='when'&&!r&&+v<times(q).length)||(k==='venue'&&r&&+v<venues.length)){if(s[k]===+v)return false;s[k]=+v}
    else return false;
    s.ready=[false,false];return true;
  }
  return false
 }
 function reduce(s,q,who,a,v,now){
  const copy=JSON.parse(JSON.stringify(s));
  const result=apply(copy,q,who,a,v,now);
  if(result!==true)return {error:typeof result==='string'?result:'进度已变化，按新画面再试一次。'};
  copy.rev++;return {next:copy}
 }
 return {pages,labels,venues,days,bells,init,engine,answers,bellKey,bellSeq,done,reduce,times,clean}
})();
