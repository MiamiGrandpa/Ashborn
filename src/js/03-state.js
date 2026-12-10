const ALL=Object.fromEntries([...JOBS,...SKILLS].map(o=>[o.id,o]));ALL.floor={n:'Floor'};

const startJob=()=>{try{return S.realm==='ashen'?'drift':S.realm==='masks'?'charm':S.realm==='vale'?'clockwright':S.realm==='spires'?'pilgrim':'kindler'}catch(e){return 'kindler'}};
const STILL=365*15;
const spires=()=>S.realm==='spires';
const floorNo=memo(()=>Math.floor((spires()?(S.vowed?lvl(S.vowed):lvl(S.skill)):Math.max(...SKILLS.map(k=>lvl(k.id))))/8));
const workMark=memo(()=>1+.1*(S.completions||0));
/* Called when Before Light is finished: the game is over, Restart opens in Settings. */
function finishGame(){if(S.completed)return;S.completed=true;S.completions=(S.completions||0)+1;note('The Great Work is finished. Restart is open in Settings.')}

const fresh=()=>({known:[startJob()],coins:0,day:0,job:startJob(),skill:'steady',lodge:0,jobs:{},skills:{},offer:0,bargains:{},sold:0,coinBargain:false,still:STILL,vowed:null,reversed:false,beatBest:false,lifeWages:0,buried:false,vowJob:null});
const DEF=()=>({v:1,...fresh(),past:{},ash:0,up:{},lives:1,rites:{},cycleOffers:0,threads:0,loom:{},realm:'hearth',nextRealm:null,mastered:[],cycle:1,cycleAsh:0,beyond:false,transNext:false,peak:0,best:0,log:[],speed:1,dead:false,t:Date.now()});
let S=DEF();
function migrate(){bump();S.climb=true;if(!avail(ALL[S.job])){S.job=startJob();if(!S.known.includes(S.job))S.known.push(S.job)}
if(S.loom&&S.loom.guide){delete S.loom.guide;S.loom.child=1}
if(!S.pranks&&S.mastered&&S.mastered.length){S.pranks={};S.carry=[];for(const id of S.mastered)if(PRELICS[id]){S.pranks[id]=1;if(S.carry.length<carryN())S.carry.push(id)}S.carryNext=[...S.carry]}
if(!S.sworn&&S.covs){S.sworn=COVS.filter(c=>S.covs[c.id]).sort((a,b)=>b.c-a.c).slice(0,covSlots()).map(c=>c.id);S.swornNext=[...S.sworn]}
if(S.realm==='masks'||S.realm==='spires')S.lodge=0;if(S.still==null)S.still=STILL;if(!S.bargains)S.bargains={};if(!S.sold)S.sold=0;
if(S.guide===undefined)S.guide=S.lives>1||S.completions||S.beyond||S.day>365?false:{};
/* 2026-12-10 planes are entered freely: the death-screen plane choice now only applies to the next birth, and the cycle's ash remembers its plane */
if(!S.dead)S.nextRealm=null;if(S.cycleAshW==null){S.cycleAshW=(S.cycleAsh||0)*((REALMS.find(r=>r.id===S.realm)||REALMS[0]).m);S.planeAsh={[S.realm]:S.cycleAsh||0}}
if(S.vigilSnap){try{const o=JSON.parse(S.vigilSnap);if(o.cycleAshW==null){o.cycleAshW=(o.cycleAsh||0)*((REALMS.find(r=>r.id===o.realm)||REALMS[0]).m);o.planeAsh={[o.realm||'hearth']:o.cycleAsh||0};o.nextRealm=null;S.vigilSnap=JSON.stringify(o)}}catch(e){}}
if(!S.known)S.known=JOBS.filter(j=>(S.jobs[j.id]||{}).l>0||j.id==='kindler').map(j=>j.id);}
let hadSave=false;try{const raw=localStorage.getItem(KEY);if(raw){S={...S,...JSON.parse(raw)};hadSave=true}}catch(e){}
if(!hadSave)S.begun=false;  /* a first-time player sees the whispers and the gate before time starts (14d-start.js) */
migrate();
const save=()=>{S.t=Date.now();S.owed=Math.floor(owed);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

const JOB_IDS=new Set(JOBS.map(j=>j.id));
const rec=id=>(JOB_IDS.has(id)?S.jobs:S.skills)[id]||{l:0,x:0};
const lvl=id=>rec(id).l;
const up=id=>ord('forget')?0:S.up[id]||0;
const age=()=>START_AGE+S.day/365;
const realm=()=>REALMS.find(r=>r.id===S.realm)||REALMS[0];
const mastered=id=>S.mastered.includes(id);
const rite=id=>!ord('forget')&&!!(S.rites&&S.rites[id]);
const boneCount=()=>['marrow','second','ossified'].filter(rite).length;
const lifespan=memo(()=>ord('mayfly')?20:((throne('vessel2')?300:throne('vessel')?150:70)+(S.grLit?20:0)+omenN('sigil')*5+(gift('lineage')?Math.min(40,2*(S.gen||0)):0)+up('roots')*3+(S.loom.long?20:0)+2*ordTier('lastname')+(broken('breath')?5:0))*(curse('breath')?.9:1)*(rite('ossified')?1+.1*boneCount():1)*(S.realm==='ashen'?.5:1)*(S.voided?2**stagesDone():1)-(S.sold||0));
const riteOpen=r=>!rite(r.id)&&(r.b==='cap'?['ossified','thirdeye','debt'].every(rite):r.req?rite(r.req):up(r.b)>=1);
const need=l=>60*1.16**l;
const echo=id=>ord('stranger')||opusRule('black')?1:1+(S.past[id]||0)*.08*(1+.08*lineT('keen'))*(S.buried?1.3:1)*(1+lvl('memory')*.01)*(1+up('echo')*.15)*(bargain('pawn')?2:1)*ordG('mayfly');
const allXp=memo(()=>(ord('inverted')?(age()<40?.5:2):1)*ordG('stranger')*(1+.025*relicR('spires')*floorNo())*wsh('hours')*(1+lvl('grace')*.01)*lodgeM()*1.25**up('hands')*(1+lvl('breath')*.005)*(1+(S.threadsEarned||0)*.2)*(S.loom.child&&age()<18?1.5:1)*workMark()*(bargain('borrowed')?2:1)*(spires()?1+.1*floorNo():1)*(moon()?3:1)*1.25**omenN('lantern')*(waystations()?1.05:1)*(S.augured&&observatory()&&CONJ_ANY()?1.1:1));
const jobXp=id=>10*allXp()*(1+.08*lineT('quick'))*(vig('steadfast')?1.1:1)*wsh('road')*(conj('cross')?3+gmIn('Road'):1)*(grank(id)>=2?1.1:1)*ordG('silence')*(1+lvl('steady')*.01)*echo(id);
const skillXp=id=>10*allXp()*([S.job,S.job2,famJob()].some(j=>j&&ALL[j]&&ALL[j].t==='Road')?PATH_STUDY:1)*(1+.08*lineT('bright'))*ordG('inverted')*(1+.15*relicR('ashen'))*(vig('quiet')?1.1:1)*(conj('lantern')?3:1)*(1+lvl('stillness')*.01)*echo(id)*(tide()==='low'?3:1);
/* each Mortal path has its own purpose (Chris 2026-12-09): Furnace coin, Crossroads learning, Ossuary ash */
/* the familiar's job (Ritual of the Familiar): chosen in autoPick, kept in S.famJob; null when it is not at work */
const famJob=()=>S.famJob&&S.famJob!==S.job&&S.famJob!==S.job2&&rite('coven')&&S.loom.familiar&&S.autoFam!==false?S.famJob:null;
const PATH_COIN=1.25,PATH_STUDY=1.25,PATH_ASH=1.25;
const wage0=memoId(id=>ALL[id].pay*(ALL[id].t==='Hearth'?PATH_COIN:1)*(1+.1*lineT('hearth'))*(curse('debt')?.75:1)*(broken('debt')?1.15:1)*(['Hearth','Pyre'].includes(ALL[id].t)?wsh('forge'):['Road','Mask'].includes(ALL[id].t)?wsh('road'):1)*(1+lvl('grace')*.01)*(ALL[id].t==='Hearth'?2**omenN('furnace'):ALL[id].t==='Road'?2**omenN('cross'):1)*(({Hearth:'fire',Road:'wander',Rite:'grave'})[ALL[id].t]&&gift(({Hearth:'fire',Road:'wander',Rite:'grave'})[ALL[id].t])?3:1)*(1+lvl(id)*.1)*(1+lvl('grit')*.01)*1.3**up('purse')*(1+lvl('breath')*.005)*(bargain('glib')?3:1)*workMark()*(spires()?0:1)*(moon()?3:1)*ordG('orphan')*(tide()==='high'?3:1)*(conj('furnace')?3+gmIn('Hearth'):1)*(age()<(S.blessTo||0)?5:1)*(1+(rite('debt')?(S.cycleOffers||0)*.01:0)));
const rent=i=>owns(i)||(throne('hearth')&&i<=2)?0:LODGE[i].c/1.01**lvl('tongue');
