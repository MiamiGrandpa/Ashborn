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
/* Sigils from a cycle's ash. Each plane's sigil bonus counts in proportion to the ash earned there this cycle
   (S.cycleAshW = sum of ash x plane bonus), so a cycle spent on one plane pays exactly sqrt(ash/1000) x its bonus. */
const sigilRest=()=>ordG('ashless')*1.25**omenN('grim')*qx();
const sigFrom=(A,W)=>A<=0?0:Math.floor((A/1000)**(tm('sharpened')?.6:.5)*(W/A)*sigilRest());
const cycleW=()=>S.cycleAshW!=null?S.cycleAshW:(S.cycleAsh||0)*realm().m;
// sigils if the cycle ended now with `extra` more ash earned on plane bonus m (default: the plane you walk)
const threadsFor=(extra=0,m=realm().m)=>sigFrom((S.cycleAsh||0)+extra,cycleW()+extra*m);
// ash still to earn this cycle (beyond `base`, this life's ash) before crossing would pay one more sigil; m is the bonus of the plane it is earned on
const ashToSigil=(base=ashFor(),m=realm().m)=>{const A=(S.cycleAsh||0)+base,W=cycleW()+base*realm().m,n=sigFrom(A,W);let lo=0,hi=1000,k=0;
  while(sigFrom(A+hi,W+hi*m)<=n){if(++k>200)return Infinity;hi*=2}
  for(let i=0;i<50;i++){const x=(lo+hi)/2;if(sigFrom(A+x,W+x*m)>n)hi=x;else lo=x}return Math.max(1,Math.ceil(hi))};
const toSigilText=()=>{const a=ashToSigil();return a===Infinity?'—':fmt(a)};
// bank a life's ash into the cycle, on the plane it was earned on
function bankAsh(a){S.cycleAshW=cycleW()+a*realm().m;S.cycleAsh=(S.cycleAsh||0)+a;S.planeAsh=S.planeAsh||{};S.planeAsh[S.realm]=(S.planeAsh[S.realm]||0)+a}
// planes whose own ash this cycle pays 2+ sigils are mastered by a crossing (or unbinding)
function masterPlanes(){for(const r of REALMS){if(r.id==='hearth')continue;const a=(S.planeAsh||{})[r.id]||0;if(sigFrom(a,a*r.m)>=2){if(!mastered(r.id)){S.mastered.push(r.id);note(`${r.n} mastered.`)}if(PRELICS[r.id])rankUp(r.id,1)}}}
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

