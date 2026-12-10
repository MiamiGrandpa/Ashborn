/* long lives run faster so no life takes much more than ~18 minutes at 1x */
/* how fast the heavens visibly turn: grows slowly with the speed of time */
const spinK=()=>1+Math.log2(Math.max(1,godSpeed()));
const quick=memo(()=>S.dead?1:Math.max(1,(lifespan()-START_AGE)/60)*godSpeed());
/* fast lives are run a few days per tick so the page stays light */
const stride=()=>Math.max(1,Math.floor(quick()/6));
const tide=()=>{const per=Math.floor((age()-START_AGE)/5);if(per===0&&mastered('ashen'))return S.firstTide||'low';return S.realm==='ashen'?(per%2?'high':'low'):null};
const lv=k=>k==='floor'?floorNo():lvl(k);
const gateV=(o,v)=>v;
const open=o=>avail(o)&&(!o.req||Object.entries(o.req).every(([k,v])=>lv(k)>=gateV(o,v)||(ord('silence')&&JOBS.includes(o)&&SKILLS.some(x=>x.id===k))));
const reqText=o=>'Needs '+Object.entries(o.req).filter(([k,v])=>lv(k)<gateV(o,v)).map(([k,v])=>ALL[k].n+' '+gateV(o,v)).join(', ');
const upCost=u=>Math.ceil(u.b*u.g**up(u.id));
// Whispering Dead is the Ash Tree's first unlock: every other rank waits on one rank of it (raw S.up so the Ordeal of Forgetting never locks the tree)
const upOpen=u=>u.id==='echo'||(S.up.echo||0)>0;
const ashFor=()=>{const t=Object.values(S.jobs).concat(spires()?[]:Object.values(S.skills)).reduce((a,r)=>a+r.l,0)+(PATH_ASH-1)*JOBS.filter(j=>j.t==='Rite').reduce((a,j)=>a+lvl(j.id),0)+(spires()?lvl(S.vowed||S.skill)*6:0);return Math.floor((t/50)**((rite('thirdeye')?2.05:2)+(tm('calcined')?.2:0))*(1+offerBonus())*(bargain('credit')?1.5:1)*ordG('forget')*(gift('grave')?1.1:1)*(gift('twins')?1.75:1)*1.5**omenN('grave')*(conj('grave')?5:1)*(cov('return')&&S.dead&&S.beatBest?1.1:1)*wsh('grave')*(dr()==='pyre'?1.25:1)*(1+.08*lineT('ashen'))*(S.kindled?3:1)*(lesser('iron')?2:1))};
const offerCost=()=>Math.ceil(250*1.45**(S.offer||0)*(rite('ferryman')?.8:1));
const offerBonus=()=>(S.offer||0)*(vig('austere')?.045:.04);
// ash still to earn this cycle (beyond this life's ash so far) before crossing would pay one more sigil
const ashToSigil=()=>{const base=S.dead?0:ashFor(),n=threadsFor(base);let lo=base,hi=base*2+1000,k=0;
  while(threadsFor(hi)<=n){if(++k>200)return Infinity;hi*=2}
  for(let i=0;i<50;i++){const m=(lo+hi)/2;if(threadsFor(m)>n)hi=m;else lo=m}return Math.max(1,Math.ceil(hi-base))};
const toSigilText=()=>{const a=ashToSigil();return a===Infinity?'—':fmt(a)};
const threadsFor=(extra=0)=>Math.floor(((S.cycleAsh+extra)/1000)**(tm('sharpened')?.6:.5)*ordG('ashless')*realm().m*1.25**omenN('grim')*qx());
const loomCost=()=>Math.ceil((cov("scribe")||conj('grim')?1.6:2)**LOOM.filter(l=>!l.a&&S.loom[l.id]).length);
const weaveCost=l=>l.a?l.c:loomCost();
function strike(id,coin){const b=BARGAINS.find(x=>x.id===id);if(!b||S.dead||!bargainsOn()||bargain(id))return false;
  if(coin){if(!mastered('masks')||S.coinBargain||S.coins<bargainCoin(b))return false;S.coins-=bargainCoin(b);S.coinBargain=true}
  else{if(S.realm!=='masks'||lifespan()-age()<=b.y+1)return false;S.sold=(S.sold||0)+b.y}
  S.bargains[id]=1;stAdd('bargains');note(`Struck a bargain: ${b.n}, paid in ${coin?'coin':b.y+' years'}.`);return true}
function makeOffer(){const c=offerCost();if(S.dead||S.coins<c||vow('austere'))return false;S.coins-=c;S.offer=(S.offer||0)+1;stAdd('offers');S.cycleOffers=(S.cycleOffers||0)+1;return true}
const fmt=n=>n<1000?(n<10&&n%1?n.toFixed(1):Math.floor(n)+''):n<1e6?(n/1e3).toFixed(n<1e4?2:1)+'k':n<1e9?(n/1e6).toFixed(2)+'M':n<1e12?(n/1e9).toFixed(2)+'B':n<1e15?(n/1e12).toFixed(2)+'T':n.toExponential(2).replace('+','');
/* money: one copper is the base unit; silver, gold and platinum are each 100x the one before */
const COINS=[[1e6,'p','platinum'],[1e4,'g','gold'],[100,'s','silver'],[1,'c','copper']];
function coinParts(n){n=Math.max(0,n||0);if(n<1)return [[n,COINS[3]]];
  if(n>=1e9)return [[n/1e6,COINS[0]]];
  const k=COINS.findIndex(c=>n>=c[0]),top=Math.floor(n/COINS[k][0]),out=[[top,COINS[k]]];
  if(k<3){const nx=COINS[k+1],r=Math.floor((n-top*COINS[k][0])/nx[0]);if(r>0)out.push([r,nx])}
  return out}
const cash=n=>`<span class="cash" title="${coinParts(n).map(([v,c])=>fmt(v)+' '+c[2]).join(', ')}">${coinParts(n).map(([v,c])=>`${fmt(v)}<i class="cn ${c[1]}">${c[1]}</i>`).join(' ')}</span>`;
const cashT=n=>coinParts(n).map(([v,c])=>fmt(v)+' '+c[2]).join(' ');
const st=()=>S.stats||(S.stats={});const stAdd=(k,v=1)=>{const o=st();o[k]=(o[k]||0)+v};
const note=(txt)=>{bump();S.log.unshift({a:Math.floor(age()),life:S.lives,txt});S.log.length=Math.min(S.log.length,80)};

