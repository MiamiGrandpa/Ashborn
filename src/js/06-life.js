function gain(bag,id,x){
  const r=bag[id]||(bag[id]={l:0,x:0});r.x+=x;
  while(r.x>=need(r.l)){r.x-=need(r.l);r.l++;bump();if(r.l%10===0)note(`${ALL[id].n} reached level ${r.l}.`)}
}
function autoPick(){
  if(S.dead)return;
  if(S.loom.study&&S.autoStudy!==false&&!spires()){
    const all=[...JOBS,...SKILLS];let target=null,tm=1e9;
    for(const o of all){if(open(o)||!avail(o))continue;const miss=Object.entries(o.req).filter(([k,v])=>lv(k)<v);
      if(miss.some(([k])=>!open(ALL[k])))continue;const m=miss.reduce((a,[k,v])=>a+v-lv(k),0);if(m<tm){tm=m;target=miss}}
    const sk=target&&target.filter(([k])=>SKILLS.includes(ALL[k])).sort((x,y)=>(x[1]-lvl(x[0]))-(y[1]-lvl(y[0])))[0];
    S.skill=sk?sk[0]:SKILLS.filter(open).reduce((a,b)=>lvl(b.id)<lvl(a.id)?b:a).id}
  const mk=S.loom.market&&S.autoBargain!==false&&bargainsOn()&&!S.dead;let hold=0;
  if(mk){const want=BARGAINS.filter(b=>(S.marked||[]).includes(b.id)&&!bargain(b.id));
    if(S.realm==='masks')for(const b of want)strike(b.id,false);
    if(mastered('masks')&&!S.coinBargain){const b=want.find(b=>!bargain(b.id));if(b&&!strike(b.id,true))hold=bargainCoin(b)}}
  if(S.loom.offer&&S.autoOffer!==false){const last=age()>lifespan()-1;while((last||S.coins-offerCost()>rent(S.lodge)*60+hold)&&makeOffer());}
  for(const id of ['silence','stranger','inverted'])if(ord(id)&&ordGoal(id,S.ordTierNow||1))passOrdeal(id);
  /* Ritual of Ascent: climb to the best open job on your path when a job opens, and also right after the ritual is
     inscribed or switched on and at the start of each life (S.climb), so jobs that were already open count too */
  {let fresh=false;for(const j of JOBS)if(open(j)&&!S.known.includes(j.id)){S.known.push(j.id);fresh=true}
   const asc=S.loom.promote&&S.autoJob!==false&&!S.vowJob;
   if(asc&&(fresh||S.climb)){const cur=ALL[S.job],up=JOBS.filter(j=>j.t===cur.t&&open(j)&&avail(j)&&JOBS.indexOf(j)>JOBS.indexOf(cur)).pop();
     if(up){S.job=up.id;note(`Promoted to ${up.n}.`)}}
   /* with The Coven Within the second job climbs its own path too, one rung below the main job if they share one.
      A second job kept from the last life is not open yet at birth: until it is, take the best open job on its path */
   const j2=asc&&rite('coven')&&S.job2&&ALL[S.job2];
   if(j2&&(fresh||S.climb||!open(j2)||S.job2===S.job)){const i2=JOBS.indexOf(j2),shut=!open(j2)||S.job2===S.job,
       up2=JOBS.filter(j=>j.t===j2.t&&j.id!==S.job&&open(j)&&avail(j)&&(shut||JOBS.indexOf(j)>i2)).pop();
     if(up2&&up2.id!==S.job2){S.job2=up2.id;if(JOBS.indexOf(up2)>i2)note(`Second job promoted to ${up2.n}.`)}}
   S.climb=false}
  /* Ritual of the Familiar: with The Coven Within, a familiar works the best open job on a Mortal path that neither job
     is on (the best-paying one if two are free) */
  {let f=null;
   if(S.loom.familiar&&S.autoFam!==false&&rite('coven')&&!spires()&&!['ashen','masks','vale'].includes(S.realm)){
     const two=S.job2&&S.job2!==S.job&&ALL[S.job2]&&open(ALL[S.job2]),held=[ALL[S.job].t,two?ALL[S.job2].t:''];
     for(const t of ['Hearth','Road','Rite'])if(!held.includes(t)){const b=JOBS.filter(j=>j.t===t&&open(j)&&avail(j)).pop();if(b&&(!f||wage(b.id)>wage(f)))f=b.id}}
   if(f!==(S.famJob||null)){S.famJob=f;bump();if(f)note(`Your familiar takes up work as ${/^[AEIOU]/.test(ALL[f].n)?'an':'a'} ${ALL[f].n}.`)}}
  if(S.loom.home&&S.autoHome!==false&&S.realm!=='masks'&&!vow('gutter')){const w=wage(S.job);let best=S.lodge;
    for(let i=S.lodge+1;i<LODGE.length;i++)if(rent(i)<=w&&S.coins>=rent(i)*30)best=i;
    if(best!==S.lodge){S.lodge=best;note(`Moved into ${LODGE[best].n.toLowerCase()}.`)}
    else if(rent(S.lodge)>w){let i=S.lodge;while(i>0&&rent(i)>w)i--;S.lodge=i}
    if(!S.dead&&lodgeOk()&&(S.lives>1||Object.keys(S.deeds||{}).length))hearthBuy()}
}
function hearthBuy(){
  for(let n=0;n<8;n++){let pick=0,pc=Infinity;
    for(let i=1;i<LODGE.length;i++){const c=owns(i)?workCost(i):deedCost(i);if(c<pc){pc=c;pick=i}}
    if(!pick||S.coins-pc<rent(S.lodge)*30)break;const o=owns(pick);S.coins-=pc;S.deeds=S.deeds||{};S.deeds[deedKey(pick)]=o?deedW(pick)+1:0;
    note(o?`${LODGE[pick].n}: ${WORKS[deedW(pick)-1]}.`:`The deed to ${LODGE[pick].n.toLowerCase()} is yours.`)}
  let top=0;for(let i=1;i<LODGE.length;i++)if(owns(i))top=i;
  S.hearthAt=S.hearthAt||{};const h=S.hearthAt[S.realm]||0;
  if(top>h&&S.coins>=HEARTHSTONE){S.coins-=HEARTHSTONE;S.hearthAt[S.realm]=top;note(`The Hearthstone is set in ${LODGE[top].n.toLowerCase()}.`)}
  if(top>S.lodge)S.lodge=top}
function tick(k=1){
  if(S.dead)return;bump();
  if(vow('gutter')&&S.lodge){S.lodge=0;note('The Vigil of the Gutter holds you: back to the cold gutter.')}
  if(spires()){if(!S.vowed&&age()>=START_AGE+1){S.vowed=S.skill;S.vowPref=S.skill;note(`Took a vow of ${ALL[S.skill].n}. Only it can grow in this life.`)}if(S.vowed)S.skill=S.vowed}
  const vale=S.realm==='vale',stilled=vale&&S.vmode!=='work'&&S.still>0;S.tk=(S.tk||0)+1;
  if(stilled){S.still-=k;if(S.still<=0)note('The stillness is spent. The clock runs again, and you go back to work.')}
  else{const dd=(rite('marrow')&&age()>=50?.85:1)*(mastered('vale')&&age()<START_AGE+10?.5:1)*(1-.05*relicR('vale'))/(1+worship('hours')/2)*k;if(S.stayLeft>0)S.stayLeft=Math.max(0,S.stayLeft-dd);else S.day+=dd}
  if(!S.grLit&&conj('sigil')){S.grLit=1;note('The Great Return is lit: this life gains 20 years.')}
  if(S.domain)S.worT=(S.worT||0)+k/(TPS*quick());
  if(S.divine){const dt=k/(TPS*quick());S.holyT=(S.holyT||0)+dt;S.faith=(S.faith||0)+faithRate()*dt/3600;if(S.litany&&S.litOn&&rit())for(const m of MIRACLES)if(S.litOn[m.id])cast(m.id)}
  bump();  /* the day moved on and miracles may have been cast */
  if(vow('steadfast')){if(!S.vowJob&&age()>=START_AGE+1){S.vowJob=S.job;note(`Vigil of the Single Trade: you are bound to ${ALL[S.job].n} for this life.`)}if(S.vowJob)S.job=S.vowJob}
  const closed=vow('quiet')&&age()>=30;
  const jx=stilled?0:jobXp(S.job)*k,sx=closed||(vale&&!stilled&&S.still>0)?0:skillXp(S.skill)*(stilled?2:1)*k,two=!stilled&&rite('coven')&&S.job2&&S.job2!==S.job&&open(ALL[S.job2]);
  if(jx)gain(S.jobs,S.job,jx);if(sx&&!ord('silence')){gain(S.skills,S.skill,sx);if(cov('kin')&&!spires())for(const k of SKILLS)if(k.id!==S.skill&&open(k))gain(S.skills,k.id,sx*.05)}
  const fam=stilled?null:famJob();
  if(two)gain(S.jobs,S.job2,jobXp(S.job2)*k);if(fam)gain(S.jobs,fam,jobXp(fam)*.25*k);
  if(bargain('faces')&&!stilled)for(const j of JOBS)if(j.id!==S.job&&!(two&&j.id===S.job2)&&open(j))gain(S.jobs,j.id,jobXp(j.id)*.5*k);
  if(rite('overspill')&&!spires()&&!closed){const w=SKILLS.filter(open).reduce((a,b)=>lvl(b.id)<lvl(a.id)?b:a);gain(S.skills,w.id,(jx+sx)*.1)}
  if(!stilled){const gm=spires()?0:JOBS.filter(j=>j.id!==S.job&&j.id!==fam&&!(two&&j.id===S.job2)&&grank(j.id)>=4&&open(j)).reduce((a,j)=>Math.max(a,.25*wage(j.id)),0);const w=((two?.6*(wage(S.job)+wage(S.job2)):wage(S.job))+(fam?.25*wage(fam):0)+gm)*k;S.coins+=w-rent(S.lodge)*k;S.lifeWages=(S.lifeWages||0)+w;S.stats&&(S.stats.marks=(S.stats.marks||0)+w)}S.peak=Math.max(S.peak||0,S.coins);
  if(cov('reversal')&&!S.reversed&&age()>=80&&lifespan()>80){S.reversed=true;S.day=(60-START_AGE)*365;note('Covenant of Reversal: the years run backwards. You are 60 again.')}
  bump();if(S.tk%10===0){autoPick();bump()}
  if(S.coins<0){S.coins=0;note(`Could not pay for ${LODGE[S.lodge].n.toLowerCase()}. Back to the gutter.`);S.lodge=0}
  bump();if(age()>=lifespan()){if(rite('second')&&!S.secondUsed){S.secondUsed=true;S.day-=365*5;note('Second Tracing: the sigil is drawn again. Five more years.')}else die()}
}
function die(){bump();
  S.bierRite=null;if(S.loom.bier&&S.autoRite!==false&&rit()){S.bierRite=bierPick();bump();if(S.bierRite&&S.bierRite!==(S.deathRite||'pyre'))note(`The Ritual of the Bier lays the body on the ${S.bierRite==='pyre'?'pyre':'grave soil'} this time.`)}
  stAdd('years',age()-START_AGE);if((S.consAug||0)>0){S.gen=(S.gen||0)+1;S.genMax=Math.max(S.genMax||0,S.gen);S.heirs=rollHeirs();S.heirPick=autoHeir();if(S.curse){S.curseGen=(S.curseGen||0)+1;if(S.curseGen>=CURSE_GENS){const c=CURSES.find(x=>x.id===S.curse);S.broken=S.broken||{};S.broken[c.id]=1;S.curse=null;stAdd('cursesBroken');note(`The curse of ${c.n} is broken after ${CURSE_GENS} generations. ${c.b}`)}}}if(S.relic)S.relicLv=lvl(S.relic);stAdd('ashMade',ashFor());
  if(S.vigil){const v=VIGILS.find(x=>x.id===S.vigil),ok=vigilMet(),first=ok&&!vig(v.id);if(ok){S.vigils=S.vigils||{};S.vigils[v.id]=1;stAdd('vigils')}note(ok?`${v.n} kept.${first?' '+v.e:''}`:`${v.n} broken: the goal was not reached.`);S.vigilDone=S.vigil;S.vigil=null;S.vigilSnap=null}
  if(S.trialNow){const t=trialNow(),ok=t.test(calendar(trialLay(t),age()));if(ok&&!trialDone(t.id)){S.trials=S.trials||{};S.trials[t.id]=1;stAdd('trials')}note(ok?`${t.n} solved. ${t.r}`:`${t.n} failed: ${t.goal.replace(/\.$/,'').toLowerCase()} did not come to pass.`);S.trialNow=null}
  if(PRELICS[S.realm]){const r=prank(S.realm);if(r>=1&&r<3&&rankGoal(S.realm,r+1))rankUp(S.realm,r+1)}
  S.dead=true;S.beatBest=S.best>0&&age()>S.best;S.best=Math.max(S.best,age());S.lastLodge=S.lodge;
  note(`Died at ${Math.floor(age())} as ${/^[AEIOU]/.test(ALL[S.job].n)?'an':'a'} ${ALL[S.job].n}.`);
  if(!S.beyond&&beyondReady()){S.beyond=true;note('As Keeper of Lives, with the Ash Tree whole and every Vigil kept, you see the thin places between worlds. The Beyond tab is open.')}
  whisper();
  {const r=resetDue();if(r)return r()}
  if(S.loom.auto&&S.autoOn!==false&&!S.transNext)return reborn();
  showDeath();
}
// the reset this death will run, or null: a reset the player asked for comes first, highest layer first; then the rituals, highest layer first
function resetDue(){
  if(S.gwNext&&gwOpen())return greatWork;
  if(S.apoNext&&apoOpen())return apotheosize;
  if(S.augNext&&augOpen())return augur;
  if(S.consNext&&consOpen()&&bloodFor()>=1)return consecrate;
  if(S.unbindNext&&unbOpen())return unbind;
  if(rit()&&S.apoRitual&&S.autoApo!==false&&apoOpen()&&ichorFor()>=(S.apoAt||3)&&(!S.stageNow||stageIchorNow()>=stageIchor()))return apotheosize;
  if(rit()&&S.augRitual&&S.autoAug!==false&&augOpen()&&omensFor()>=(S.augAt||3))return augur;
  if(rit()&&S.consRitual&&S.autoCons!==false&&consOpen()&&bloodFor()>=(S.consAt||3))return consecrate;
  if(rit()&&S.unbRitual&&S.autoUnb!==false&&unbOpen()&&!S.ordeal&&secretsFor(threadsFor(ashFor()))>=(S.unbAt||3))return unbind;
  if(rit()&&!S.transNext&&S.veil&&S.autoVeil!==false&&(!S.ordeal||ord('lastname'))&&threadsFor(ashFor())>=(S.veilAt||3))return transmigrate;
  return null}
// Ritual of the Bier: Pyre when ash is all that carries (a crossing or layer reset, or a Vigil with an ash goal), Burial before a Vigil with a level goal, else the player's rite
function bierPick(){
  S.bierRite='pyre';bump();if(['quiet','austere'].includes(S.vigil)||S.transNext||resetDue())return 'pyre';
  S.bierRite=null;bump();return ['steadfast','gutter'].includes(S.vigilNext)?'burial':null}
function reborn(){bump();
  const gained=ashFor(),peak=S.peak||0,rr=dr(),wages=S.lifeWages||0;stAdd('rite_'+rr);
  for(const bag of [S.jobs,S.skills])for(const[k,r]of Object.entries(bag))S.past[k]=Math.max(S.past[k]||0,r.l);
  if(!ord('ashless'))S.ash+=gained;bankAsh(gained);S.lives++;S.cycleLives=(S.cycleLives||0)+1;
  if(ord('lastname')){note('Ordeal of the Last Name failed: you returned to the flesh. It can be tried again.');S.ordeal=null}
  for(const id of ['orphan','ashless','mayfly'])if(ord(id)&&ordGoal(id,S.ordTierNow||1))passOrdeal(id);
  bornRealm();Object.assign(S,fresh());S.dead=false;S.peak=0;
  if(S.loom.inherit&&!ord('orphan'))S.coins=peak*.05;
  if(S.loom.steward&&S.autoGifts!==false)for(let i=0;i<120;i++){const r=RITES.filter(r=>riteOpen(r)&&S.ash>=r.c).sort((a,b)=>a.c-b.c)[0];if(r){S.ash-=r.c;S.rites[r.id]=1;continue}const u=UPS.filter(u=>upOpen(u)&&S.ash>=upCost(u)).sort((a,b)=>upCost(a)-upCost(b))[0];if(!u)break;S.ash-=upCost(u);S.up[u.id]=up(u.id)+1}
  if(rr==='burial')S.buried=true;if(rr==='offering')S.coins+=wages*.1;
  startLife();
  note(rr==='burial'?`Buried in the grave soil and called back into flesh, carrying ${gained} new ash. Echoes ring 30% stronger this life.`:rr==='offering'?`Given to the altar and called back into flesh with ${cashT(wages*.1)}, carrying ${gained} new ash.`:`Burned on the pyre and called back into flesh, carrying ${gained} new ash.`);
  closeDeath();
}
function startLife(){bump();S.bierRite=null;
  applyHeir();
  {const n=relicR('masks');if(n){const want=[...new Set([...(S.marked||[]),'borrowed','glib','credit'])].filter(id=>BARGAINS.some(b=>b.id===id));let k=0;for(const id of want){if(k>=n)break;if(!bargain(id)){S.bargains[id]=1;k++}}}}
  S.vigil=S.vigilNext||null;S.vigilNext=null;S.vigilSnap=null;if(S.vigil)note(`${VIGILS.find(x=>x.id===S.vigil).n} begins: ${VIGILS.find(x=>x.id===S.vigil).r}`);
  if(rite('whisper'))for(const k of SKILLS)if(S.past[k.id])S.skills[k.id]={l:Math.floor(S.past[k.id]*.05),x:0};
  if(rite('gravegoods')&&!ord('orphan'))S.coins+=90*rent(S.lastLodge||0);
  if(S.relic&&S.relicLv&&(S.consecrations||0)>0){const r=S.skills[S.relic]||(S.skills[S.relic]={l:0,x:0});r.l=Math.max(r.l,Math.floor(S.relicLv*.25))}
  S.blessTo=0;S.stayLeft=0;S.kindled=0;S.lordTo=0;S.grLit=0;
  S.trialNow=S.trialNext||null;S.trialNext=null;if(S.trialNow)note(`${trialNow().n} begins: your own Omens wait while its sky turns. Goal: ${trialNow().goal}`);
  /* the longer challenges chosen at a death begin with the next birth */
  if(S.ordealNext){setOrdeal(S.ordealNext);S.ordealNext=null}
  if(S.heresyNext){S.heresy=S.heresyNext;S.heresyNext=null;S.her0=omensApo();const hz=HERESIES.find(x=>x.id===S.heresy);note(`${hz.n} rises against you: ${hz.r}`)}
  S.secondUsed=false;S.climb=true;
  planeBirth();
  bump();S.vigilSnap=vigilSnapTake();
}
// the plane a new life is born on: the one picked at the death, else the one you walk (Before the Worlds keeps you on the Mortal Plane)
function bornRealm(){if(S.nextRealm)S.realm=S.nextRealm;S.nextRealm=null;if(opusRule('white'))S.realm='hearth'}
// the parts of a birth that depend on the plane
function planeBirth(){
  if(!vow('gutter')&&throne('hearth')&&S.lodge<2&&S.realm!=='masks'&&!spires())S.lodge=2;
  if(spires()&&S.vowPref)S.skill=S.vowPref;
  if(!spires())for(const j of JOBS)if(grank(j.id)>=3&&avail(j)){const r=S.jobs[j.id]||(S.jobs[j.id]={l:0,x:0});r.l=Math.max(r.l,10)}
  {const h=S.hearthAt&&S.hearthAt[S.realm];if(h&&owns(h)&&lodgeOk()&&!vow('gutter')&&h>S.lodge)S.lodge=h}
}
/* Challenge runs: the one exception to 'no ending a life early'. Vigils, Planes, Ordeals, Cursed Lines, Star Trials,
   Heresies and Opus Stages all begin and end the same way: beginning one mid-life, or abandoning it, restores this life
   exactly as it was born (S.vigilSnap, taken at every birth) and changes only that challenge. Everything earned since
   birth is lost. The book, stats and player settings stay as they are now. */
const SNAP_KEEP=['log','codexSeen','stats','vigilSnap','t','owed','speed','paused','seenTabs','vigilSeen','guide','guideOff','completed','completions'];
function vigilSnapTake(){const o={};for(const[k,v]of Object.entries(S))if(!SNAP_KEEP.includes(k))o[k]=v;return JSON.stringify(o)}
function restoreBirth(){const snap=JSON.parse(S.vigilSnap);
  for(const k of Object.keys(S))if(!SNAP_KEEP.includes(k)&&!(k in snap))delete S[k];
  Object.assign(S,snap);S.vigilNext=null;built=''}
const canRestart=()=>!!S.vigilSnap&&!S.dead;
function restartWith(fn){if(!canRestart())return false;restoreBirth();fn();bump();S.vigilSnap=vigilSnapTake();built='';return true}
// move this (just restored) birth onto another plane
function movePlane(id){S.realm=id;S.nextRealm=null;bump();S.job=startJob();S.job2=null;if(!S.known.includes(S.job))S.known.push(S.job);
  if(S.realm==='masks'||spires())S.lodge=0;S.still=STILL;planeBirth();S.climb=true}
/* one table for every kind of challenge: what is under way, its name, and how to start or clear it */
const CHALS={
 vigil:{w:'Vigil',on:()=>S.vigil,n:id=>VIGILS.find(x=>x.id===id).n,set:id=>{S.vigil=id},clear:()=>{S.vigil=null},done:()=>vigilMet()},
 plane:{w:'Plane',on:()=>S.realm!=='hearth'?S.realm:null,n:id=>REALMS.find(x=>x.id===id).n,set:id=>movePlane(id),clear:()=>movePlane('hearth')},
 ordeal:{w:'Ordeal',on:()=>S.ordeal,n:id=>ORDEALS.find(x=>x.id===id).n,set:id=>setOrdeal(id),clear:()=>{S.ordeal=null}},
 curse:{w:'Curse',on:()=>S.curse,n:id=>CURSES.find(x=>x.id===id).n,set:id=>{S.curse=id;S.curseGen=0;S.curseLine=true},clear:()=>{S.curse=null;S.curseGen=0;S.curseLine=false}},
 trial:{w:'Star Trial',on:()=>S.trialNow,n:id=>TRIALS.find(x=>x.id===id).n,set:id=>{S.trialNow=id},clear:()=>{S.trialNow=null}},
 heresy:{w:'Heresy',on:()=>S.heresy,n:id=>HERESIES.find(x=>x.id===id).n,set:id=>{S.heresy=id;S.her0=omensApo()},clear:()=>{S.heresy=null}},
 stage:{w:'Stage',on:()=>S.stageNow,n:id=>STAGES.find(x=>x.id===id).n,set:id=>{S.stageNow=id;S.stg0=omensApo();if(id==='white'||id==='red')movePlane('hearth')},clear:()=>{S.stageNow=null}}};
function beginChal(kind,id){const c=CHALS[kind];if(!restartWith(()=>c.set(id)))return;
  note(`${c.n(id)} begins: the life starts again from birth.`)}
function abandonChal(kind){const c=CHALS[kind],id=c.on();if(!id)return;if(!restartWith(()=>c.clear()))return;
  note(kind==='plane'?`You leave ${c.n(id).replace(/^The /,'the ')}. The life begins again from birth on the Mortal Plane.`:`${c.n(id)} abandoned. The life begins again from birth without it.`)}
// kept for old callers
const beginVigil=id=>beginChal('vigil',id),abandonVigil=()=>abandonChal('vigil');
const echoesNow=()=>{const p={...S.past};for(const bag of [S.jobs,S.skills])for(const[k,r]of Object.entries(bag))p[k]=Math.max(p[k]||0,r.l);return p};
function transmigrate(){
  const keepP=throne('remember')?echoesNow():null;
  const gained=ashFor(),t=threadsFor(gained),from=realm();
  if(S.carryNext)S.carry=S.carryNext.filter(id=>prank(id)>=1).slice(0,carryN());
  bankAsh(gained);masterPlanes();for(const id of ['orphan','ashless'])if(ord(id)&&ordGoal(id,S.ordTierNow||1))passOrdeal(id);
  if(ord('forget')&&ordSigils()>=[1,3,6][(S.ordTierNow||1)-1])passOrdeal('forget');if(ord('lastname')&&ordLives()===0&&ordSigils()>=(S.ordTierNow||1))passOrdeal('lastname');
  stAdd('crossings');S.threads+=t;S.threadsEarned=(S.threadsEarned||0)+t;S.sigilsLife=(S.sigilsLife||0)+t;S.unbSigils=(S.unbSigils||0)+t;S.cycle++;S.lives++;S.cycleLives=0;
  if(S.ordeal)note(`${ORDEALS.find(o=>o.id===S.ordeal).n} failed. It can be tried again.`);S.ordeal=null;
  const keep=S.loom.anchor?Object.fromEntries(Object.entries(S.up).map(([k,v])=>[k,Math.floor(v/4)])):{};
  S.up=keep;S.ash=0;S.cycleAsh=0;S.cycleAshW=0;S.planeAsh={};S.cycleOffers=0;
  {const held=RITES.filter(r=>r.b!=='cap'&&rite(r.id)).sort((a,b)=>b.c-a.c);S.rites={};if(S.loom.anchor&&held[0])S.rites[held[0].id]=1}
  S.past=S.loom.oldsoul?Object.fromEntries(Object.entries(S.past).map(([k,v])=>[k,Math.floor(v/2)])):{};
  if(keepP)S.past=keepP;
  S.guild=keepRanks([...(S.temper||[]),...(S.society||[]),...(S.trade?[S.trade]:[])]);S.temper=[];
  bornRealm();S.transNext=false;
  Object.assign(S,fresh());S.dead=false;S.peak=0;startLife();
  note(`Crossed the veil with ${t} sigil${t===1?'':'s'}. Cycle ${S.cycle} begins on ${realm().n}.`);
  closeDeath();
}
function unbind(){
  const keepP=throne('remember')?echoesNow():null;
  const gained=ashFor(),t=threadsFor(gained),from=realm();
  bankAsh(gained);masterPlanes();
  S.sigilsLife=(S.sigilsLife||0)+t;const sec=secretsFor(t);
  S.secrets=(S.secrets||0)+sec;S.secEarned=(S.secEarned||0)+sec;
  if(S.unbRitual)for(const o of ORDEALS){const e=ordEverT(o.id),h=ordTier(o.id);if(e>h){const g=(e*(e+1)-h*(h+1))/2;S.ordPassed=S.ordPassed||{};S.ordPassed[o.id]=e;S.secrets=(S.secrets||0)+g;S.secEarned=(S.secEarned||0)+g;note(`The Ritual of Unbinding replays the ${o.n} to tier ${e}. ${g} Secret${g>1?'s':''}.`)}}
  S.guild=keepRanks([...(S.society||[]),...(S.trade&&bl()?[S.trade]:[])]);S.temper=[];
  S.deeds=bl()?(S.deeds||{}):Object.fromEntries(Object.entries(S.deeds||{}).filter(([k,w])=>w>=2));
  S.unbindings=(S.unbindings||0)+1;S.unbindNext=false;if(S.swornNext)S.sworn=S.swornNext.filter(learned).slice(0,covSlots());
  if(S.ordeal)note(`${ORDEALS.find(o=>o.id===S.ordeal).n} failed. It can be tried again.`);
  Object.assign(S,{threads:0,threadsEarned:0,unbSigils:0,loom:{},mastered:[],cycle:1,cycleAsh:0,cycleAshW:0,planeAsh:{},cycleOffers:0,cycleLives:0,up:{},rites:{},ash:0,past:{},realm:'hearth',nextRealm:null,transNext:false,ordeal:null});
  if(keepP)S.past=keepP;
  const firstVeil=!S.veil;S.veil=true;S.lives++;
  Object.assign(S,fresh());S.dead=false;S.peak=0;startLife();
  note(`Unbound. ${sec} Secret${sec===1?'':'s'} drawn out of the dark.${firstVeil?' The Ritual of the Veil is yours: it can cross for you.':''} Everything else starts over.`);
  closeDeath();
}
function consecrate(){
  const keepP=throne('remember')?echoesNow():null;
  const bm=bloodFor(),keepN=gift('remember'),kept=COVS.filter(c=>learned(c.id)).sort((a,b)=>b.c-a.c).slice(0,keepN);
  S.guild=keepRanks(S.trade?[S.trade]:[]);S.temper=[];S.society=[];
  S.line={};S.heirs=null;S.curse=null;S.curseGen=0;S.curseLine=false;S.heirName=null;{let k=(S.consecrations||0)*3+7;S.house=HOUSES[k%HOUSES.length]}
  S.blood=(S.blood||0)+bm;S.bloodLife=(S.bloodLife||0)+bm;S.bloodEver=(S.bloodEver||0)+bm;S.bloodAug=(S.bloodAug||0)+bm;S.consAug=(S.consAug||0)+1;S.consecrations=(S.consecrations||0)+1;S.consNext=false;
  Object.assign(S,{threads:0,threadsEarned:0,unbSigils:0,loom:{},mastered:[],cycle:1,cycleAsh:0,cycleAshW:0,planeAsh:{},cycleOffers:0,cycleLives:0,up:{},rites:{},ash:0,past:{},realm:'hearth',nextRealm:null,transNext:false,ordeal:null,ordealNext:null,unbindNext:false,
    secrets:0,secEarned:0,covs:Object.fromEntries(kept.map(c=>[c.id,1])),ordPassed:{},unbindings:0,gen:0});
  if(S.consRitual&&S.giftPlan)for(const [id,n] of Object.entries(S.giftPlan)){const g=GIFTS.find(x=>x.id===id);while(gift(id)<n&&S.blood>=g.c&&giftsHeld()<slots()){S.blood-=g.c;S.gifts=S.gifts||{};S.gifts[id]=gift(id)+1}}
  if(keepP)S.past=keepP;
  const first=!S.unbRitual;S.unbRitual=true;S.lives++;
  Object.assign(S,fresh());S.dead=false;S.peak=0;startLife();
  note(`Consecrated. The soul is bound to a bloodline and carries ${bm} Bloodmark${bm===1?'':'s'}.${first?' The Ritual of Unbinding is yours, and from now on each life can leave a skill behind as an heirloom.':''} Everything else starts over.`);
  closeDeath();
}
const AUG_RESET=()=>({threads:0,threadsEarned:0,unbSigils:0,loom:{},mastered:[],cycle:1,cycleAsh:0,cycleAshW:0,planeAsh:{},cycleOffers:0,cycleLives:0,up:{},rites:{},ash:0,past:{},realm:'hearth',nextRealm:null,transNext:false,ordeal:null,ordealNext:null,unbindNext:false,consNext:false,
    secrets:0,secEarned:0,covs:{},ordPassed:{},unbindings:0,gen:0,genMax:0,blood:0,bloodLife:0,bloodAug:0,consAug:0,gifts:{},guild:{},temper:[],society:[],deeds:sunkenKeep()});
function augur(){
  const om=omensFor(),first=!S.augured,keepP=throne('remember')?echoesNow():null;
  S.omensApo=omensApo()+om;S.omens=(S.omens||0)+om;S.omensEver=(S.omensEver||0)+om;S.auguries=(S.auguries||0)+1;S.augNext=false;
  S.giftPlan={...(S.gifts||{}),...(S.giftPlan||{})};
  Object.assign(S,AUG_RESET(),{line:{},heirs:null,curse:null,curseGen:0,curseLine:false,heirName:null,house:null});if(keepP)S.past=keepP;
  if(S.augRitual&&S.orrPlan){const o=orr(),plan=fitOrr(S.orrPlan,ON());plan.forEach((k,i)=>{if(k&&!o[i]&&o.filter(Boolean).length<S.omens)o[i]=k})}
  S.augured=true;S.consRitual=true;if(first)S.shatterPending=true;S.lives++;
  Object.assign(S,fresh());S.dead=false;S.peak=0;startLife();
  note(first?`The sigil breaks. What was mortal falls away like ash from a struck match, and the sky opens: ${om} Omen${om===1?'':'s'} to hang in the Orrery. The sky now turns the wheel of blood for you.`:`The stars are read: ${om} Omen${om===1?'':'s'} drawn down from the heavens. Bloodlines, Secrets and all beneath begin again.`);
  closeDeath();
}
function apotheosize(){
  const ic=ichorFor(),first=!S.divine,keepP=throne('remember')?echoesNow():null,d=S.domainNext||'grave';
  S.ichorWork=ichorWork()+ic;S.ichor=(S.ichor||0)+ic;S.ichorEver=(S.ichorEver||0)+ic;S.apos=(S.apos||0)+1;S.apoNext=false;
  let hnote='';if(S.heresy){const hz=HERESIES.find(x=>x.id===S.heresy);if(herIchor()>=hz.g){if(!lesser(hz.id)){S.lesser=S.lesser||{};S.lesser[hz.id]=1;stAdd('heresies')}hnote=`${hz.n} kneels and joins your pantheon as a lesser god. ${hz.p}`}else hnote=`${hz.n} still stands: you needed ${hz.g} Ichor.`}
  S.heresy=null;const stIc=stageIchorNow();
  S.dranks=S.dranks||{};S.domain=d;S.dranks[d]=drank(d)+1;
  const d2=throne('twin')&&S.domain2Next&&S.domain2Next!==d?S.domain2Next:null;S.domain2=d2;if(d2)S.dranks[d2]=drank(d2)+1;
  S.worT=0;
  Object.assign(S,AUG_RESET(),{omens:0,omensApo:0,orrery:null,augNext:false});if(keepP)S.past=keepP;
  S.divine=true;S.augured=true;S.consRitual=true;S.augRitual=true;if(first){S.ascendPending=true;S.shatterPending=false}S.lives++;
  if(S.apoRitual&&S.autoThrones!==false)for(const id of (S.thronePlan||[])){const th=THRONES.find(x=>x.id===id);if(th&&!throne(id)&&(!th.req||throne(th.req))&&S.ichor>=th.c){S.ichor-=th.c;S.thrones=S.thrones||{};S.thrones[id]=1}}
  Object.assign(S,fresh());S.dead=false;S.peak=0;startLife();
  const dn=DOMAINS.find(x=>x.id===d).n+(d2?' and the '+DOMAINS.find(x=>x.id===d2).n:'');
  note(first?`Apotheosis. The stars go white and the soul rises through them into the light, ${ic} Ichor in its veins. Mortals below begin to pray: you are god of the ${dn}. Your oracle will read the stars for you now.`:`Apotheosis. ${ic} Ichor. You take the ${dn}, and the heavens and all beneath them begin again.`);
  if(hnote.trim())note(hnote.trim());
  if(S.stageNow&&stIc<stageIchor())note(`${STAGES.find(x=>x.id===S.stageNow).n} holds: only an apotheosis of at least ${stageIchor()} Ichor finishes it.`);
  else if(S.stageNow){const s=STAGES.find(x=>x.id===S.stageNow);S.stages=S.stages||{};S.stages[s.id]=1;S.stageNow=null;stAdd('stages');
    if(s.id==='red'){S.endAt=Date.now();S.endModal=true;finishGame()}else note(`${s.n} is finished.${s.id==='yellow'?' Aurification: base metal turns to gold, and every wage is paid a hundred times over.':''} ${nextStage()?`Next in the Opus: ${nextStage().n}.`:''}`)}
  closeDeath();
}
