'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const icons={
bus:'<rect x="4" y="3" width="24" height="24" rx="6"/><path d="M4 18h24M4 9h24M16 9v9M9 6h14M8 27v3m16-3v3M10 22H8m14 0h2"/>',
paw:'<g fill="currentColor" stroke="none"><ellipse cx="6" cy="13" rx="3" ry="4.5" transform="rotate(-22 6 13)"/><ellipse cx="12.5" cy="7.5" rx="3.2" ry="4.7"/><ellipse cx="20.7" cy="8" rx="3.2" ry="4.7"/><ellipse cx="27" cy="14" rx="3" ry="4.3" transform="rotate(22 27 14)"/><path d="M5 24q0-3 5-7q6-8 12 0q10 8 3 11q-3 1-7-1q-2-1-6 0q-6 3-7-3"/></g>',
audio:'<path d="M3 12h6l8-7v22l-8-7H3zM22 11q5 5 0 10m4-15q9 10 0 20"/>',
mute:'<path d="M3 12h6l8-7v22l-8-7H3zM22 12l8 8m0-8l-8 8"/>',
help:'<circle cx="16" cy="16" r="12"/><path d="M11 12a5 5 0 1 1 8 4q-3 2-3 4m0 3v.3"/>',
time:'<circle cx="16" cy="16" r="12"/><path d="M16 9v8l5 3"/>',
two:'<circle cx="12" cy="10" r="5"/><path d="M2 27q1-10 10-10t10 10M21 5q9 5 0 10m2 3q6 2 7 8"/>',
next:'<path d="M3 16h25m-10-9l10 9-10 9"/>',
close:'<path d="M7 7l18 18M7 25 25 7"/>',
menu:'<path d="M5 8h22M5 16h22M5 24h22"/>',
ok:'<path d="M4 17l8 8L28 7" stroke-width="3.5"/>',
card:'<path d="M3 7h26v6a3 3 0 0 0 0 6v6H3v-6a3 3 0 0 0 0-6zM20 7v3m0 5v2m0 5v3M8 13h7m-7 5h5"/>',
driver:'<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="4"/><path d="M3 14h9m8 0h9M14 20l-2 8m6-8 2 8"/>',
save:'<path d="M16 3v18m-7-7 7 7 7-7M5 22v6h22v-6"/>',
undo:'<path d="M11 5l-8 8 8 8M3 13h17q8 0 8 7t-8 7H10"/>',
lamp:'<path d="M12 23Q2 11 11 6q5-3 10 0q9 5-1 17zM12 27h8m-6 3h4M16 1v1M3 7l2 1M29 7l-2 1"/>'
};
const ic=n=>'<svg aria-hidden="true" class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
const b=(id,t,c='soft',a='')=>'<button type="button" data-a="'+id+'" class="'+c+'" '+a+'>'+t+'</button>';
const gold=(id,t)=>b(id,t+ic('next'),'gold');
const circle=(id,n,t)=>b(id,ic(n),'round','aria-label="'+t+'" title="'+t+'"');
const roles=['司机','售票员'], dishes=['虾饺','干蒸烧卖','叉烧包','红米肠','流沙包','蛋挞','艇仔粥','凤爪'];
const spots=[[21,39,20,22],[74.5,56.5,21,36],[6,63.5,21.5,28],[62,44,14,17]];
const props=['扇柄里夹着一把四层的黄铜读单夹。最底下开第一行的窗，往上一层，窗也往下一行。','里面两颗铃铛，一颗闷，一颗脆。和前门后门的下车铃，竟然一个声。','虾饺褶里缝着半张点心纸。纸边上还有字，写着「两张半单才开一枱」。','鱼嘴里衔着一枚铜扣。翻过来，背面刻着「第一站垫底，夹好再读」。'];
const where=['画面左排中间','画面右排近处','画面左排近处','画面右排中间'];
const treats=[['艇仔粥','云吞面','糖油饼'],['姜撞奶','双皮奶','芝麻糊']];
const cast=['阿岚','阿晴'];
// 年会的两张点心纸。司机先发问，售票员替猫答辩。
const lines=[
 ['叉烧，点解司机位有个猫窝嘅？','叉烧，你一个礼拜放足七日假？','叉烧，边个将鱼珠站改咗做鱼蛋站呀？'],
 ['站长批㗎！我有佢个印！','嗱，证据就喺张枱底！','我贴咗通告㗎喇，你哋冇睇咩？']
];
const gloss=[
 ['叉烧，驾驶座上怎么有个猫窝？','叉烧，你一个星期休足七天假？','叉烧，谁把鱼珠站改成鱼蛋站啦？'],
 ['站长批的！我有他的印章！','喏，证据就在桌子底下！','我贴了通知的，你们没看吗？']
];
const playNames=[
 ['代班司机','四脚巴士','猫窝招租'],
 ['全勤奖','夜班考勤','放假通知'],
 ['一枚鱼蛋','失踪的竹签','加辣请按铃']
];
const playName=s=>playNames[s.notes[0]][s.notes[1]];
const seatBit=k=>[1,0,1,0][k];
function voices(r){
 const [A,B,C,D]=r.owners,[a,b,c,d]=r.things;
 return [
 ['雨把名单洇开了。只看得出，管'+a+'的比管'+d+'的先下车。',
 A+'说：“我一下车，雨伞就翻了。到下一站才轮到管'+b+'的下。”',
 C+'和'+D+'都打了电话回来。两人下车的站紧挨着，没记清谁先。',
 D+'回了一句：“'+c+'？那件可不归我管。”',
 B+'跟管'+c+'的差一站下车。谁先？那段录音全是风。',
 A+'和'+B+'各下各的，前后两站挨在一起。',
 '管'+b+'的比管'+c+'的早下车。铃都按了，还回头叫人记得拿伞。'],
 ['管'+d+'的只肯在这趟车的两头下。南岗，或鱼珠。',
 B+'刚下去，'+D+'还在车上隔着玻璃比划，叫人别踩进积水。',
 A+'说：“我就认得头站同尾站。我在其中一站下的。”',
 '有人喊'+C+'看着'+a+'。那人头都没回：“揾错人喇，不归我管。”',
 D+'说：“'+d+'是我管的。补过三回，哪针是我缝的都记得。”',
 C+'跟'+A+'下车的地方，中间正好隔了一个站。',
 '管'+b+'的先下。车只再停了一次，管'+c+'的就下了。'],
 [C+'说：“前两站我都没下。车窗起雾，我还在上面写字呢。”',
 A+'把'+b+'往旁边挪了挪。“这件不归我，我替人挡一下雨。”',
 B+'跟'+D+'没在相邻站下车。他们之间至少隔着一站。',
 B+'下车时，管'+c+'的把脸探到门边：“师傅，我下一站落！”',
 '报站游戏里，'+B+'从南岗起数，管'+c+'的从鱼珠倒数。各自下车站的数目一样，两头都从 1 算。',
 '有人想把'+d+'跟'+a+'记在相邻的站。后门的人纠正，两个主人之间至少隔了一站。',
 '没到文冲，管'+a+'的已经下了车。']
 ][r.variant];
}
function make(seed){
 const r=RoutePuzzle.generate(seed);let z=(seed+39719)>>>0;
 const rand=n=>{z=(Math.imul(1664525,z)+1013904223)>>>0;return Math.floor(z/4294967296*n)};
 const d=Array.from('0123456789');
 for(let i=9;i>0;i--){const j=rand(i+1);[d[i],d[j]]=[d[j],d[i]]}
 r.tags=[0,1,2,3].map(i=>d.slice(i*2,i*2+2).join(''));
 r.fold=Folds.make(r,seed);
 r.code=r.things.slice().reverse().map(name=>{let k=r.items.indexOf(name);return r.tags[k][seatBit(k)]}).join('');
 r.watch=Watch.make(seed);
 r.hour=7+Math.floor(r.watch.answer/4);
 r.clues=voices(r);
 const clean=t=>t.replace('有人认领了一件失物','有人亲口说了自己管什么').replace('失物','道具').replace('，落下了','，管的是').replace('否认丢了','不负责').replace('认领了','管的是').replace('在鱼珠下车时把它落下了','在鱼珠下车时把它留在了车上').replace('丢了','管的是').replace('把“下一站”和“站号相加”一起用','两头数的位置一样，站号相加就是 5。再想想“下一站”');
 r.reason=r.reason.map(clean);r.hints=r.hints.map(clean);

 return r;
}
function finalGesture(s){
 const gags=[
  [
   '站长翻开代班申请。申请人按了个猫爪，审批人也按了个猫爪。仔细一看，还真不一样。一个左爪，一个右爪。',
   '掀开桌布，四条桌腿全套着车轮。叉烧跳进猫窝。台下四位师傅很熟练地弯腰，抬着它绕场一周。',
   '售票员从坐垫背面撕下一张小广告。「一居室，向南，带司机。唯一缺点，每到终点就变成向北。」'
  ],[
   '站长上台验印，认出来了。上个月他批的是「全年值班」。叉烧在最后补了一行小字。「由站长本人负责。」',
   '桌底有本夜班簿。每天凌晨三点都记着同一行字。「值班员叉烧，巡查六间宿舍，确认所有人已被叫醒。」',
   '通告贴在日历背面。「本人将周一至周日的假期集中到本周休完。」台下有人追问下周呢？叉烧翻了一页，又是同一张。'
  ],[
   '站长一摸口袋，印章还在。戏单上的红印倒是圆得很。点心师傅咬了一口，拍板说是颗蘸了辣酱的鱼蛋。',
   '桌底滚出一根竹签。卖鱼蛋的阿姨举起手。「我只说档口搬到鱼珠站，谁叫你把站也改了名？」',
   '台下齐声念出那张新站牌。「鱼蛋站，落车请按铃，加辣请按两次。」后门一连响了八声。'
  ]
 ];
 return gags[s.notes[0]][s.notes[1]];
}
