// usage: node sim2.js [lives] [file]
const p=require('puppeteer-core'),fs=require('fs');
const BARG=(process.env.BARG||'glib,borrowed,faces').split(',').filter(Boolean),LIVES=+process.argv[2]||12, TT=+process.argv[4]||2, SRC=(process.argv[3]!=='x'&&process.argv[3])||require("path").join(__dirname,"../dist/index.html");
let html=fs.readFileSync(SRC,'utf8');
html=html.replace('let acc=0,last=performance.now();',`window.G={get S(){return S},tick,reborn,JOBS,SKILLS,LODGE,UPS,lvl,wage,rent,open,ashFor,makeOffer,transmigrate,threadsFor,loomCost,REALMS,LOOM,offerCost,upCost,upOpen,lifespan,age,need,rec,avail,RITES,riteOpen,strike,BARGAINS,mastered,lv,floorNo,unbOpen,quick,unbind,COVS,consOpen,bloodFor,cov,consecrate,GIFTS,giftsHeld,slots,augOpen,augur,omensFor,vigilOpen,VIGILS,vig,...(typeof treeWhole!=='undefined'?{treeWhole}:{})};let acc=0,last=performance.now();`)
 .replace('render();requestAnimationFrame(loop);\nsetInterval','render();\nsetInterval');
fs.writeFileSync(require("os").tmpdir()+"/simcopy.html",html);
(async()=>{
const b=await p.launch({executablePath:(process.env.CHROME||"/usr/bin/google-chrome"),args:['--no-sandbox'],protocolTimeout:0});
const pg=await b.newPage();pg.on('console',m=>console.log(m.text()));const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto("file://"+require("os").tmpdir()+"/simcopy.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();
await pg.evaluate(([a,b,c])=>{globalThis.LATE_TT=a;globalThis.LATE_REALM=b;globalThis.ORD=c[0];globalThis.VIG=c[1]},[process.env.LATE_TT||4,process.env.LATE_REALM||'hearth',[process.env.ORD==='1',process.env.VIG!=='0']]);
const out=await pg.evaluate(([LIVES,TT,BARG])=>{
 const G=window.G,res=[];res.push=(...a)=>{a.forEach(x=>console.log(x));return 0};let TICKS=0;
 const isJob=id=>G.JOBS.some(j=>j.id===id);
 for(let life=1;life<=LIVES;life++){
  const seen={},log=[];let day=0;
  while(!G.S.dead){
   if(day%120===0){
    const S=G.S;const all=[...G.JOBS,...G.SKILLS];
    const openJobs=G.JOBS.filter(G.open);
    // candidate targets: locked items; pick the one with smallest total missing levels
    let target=null,tm=1e9;
    for(const o of all){if(G.open(o)||!G.avail(o))continue;const miss=Object.entries(o.req).filter(([k,v])=>G.lv(k)<v&&k!=='floor');if(!miss.length)continue;
      if(miss.some(([k])=>!G.open(G.JOBS.find(j=>j.id===k)||G.SKILLS.find(s=>s.id===k))))continue;
      const m=miss.reduce((a,[k,v])=>a+v-G.lvl(k),0);if(m<tm){tm=m;target=miss}}
    const jobMiss=target&&target.find(([k])=>isJob(k)), skMiss=target&&target.filter(([k])=>!isJob(k)).sort((x,y)=>(x[1]-G.lvl(x[0]))-(y[1]-G.lvl(y[0])))[0];
    const bestJob=openJobs.reduce((a,j)=>G.wage(j.id)>G.wage(a.id)?j:a);
    S.job=(jobMiss&&(day/120)%2<1)?jobMiss[0]:S.realm==='spires'?openJobs[openJobs.length-1].id:bestJob.id;
    const openSk=G.SKILLS.filter(G.open);
    S.skill=S.realm==='spires'?(S.vowed||'stillness'):skMiss?skMiss[0]:openSk.reduce((a,s)=>G.lvl(s.id)<G.lvl(a.id)?s:a).id;
    const w=G.wage(S.job);let L=0;G.LODGE.forEach((l,i)=>{if(G.rent(i)<=w*.5&&(S.coins>=G.rent(i)*30||i<=S.lodge))L=i});if(S.realm!=='masks')S.lodge=L;
    if(S.realm==='masks'&&day===0)for(const id of BARG)G.strike(id,false);
    if(G.mastered('masks'))for(const id of ['borrowed','glib'])if(G.strike(id,true))break;
    const reserve=G.rent(S.lodge)*60;
    while(S.coins-G.offerCost()>reserve&&G.makeOffer());
    if(G.age()>G.lifespan()-1)while(G.makeOffer());
    for(const j of openJobs)if(!seen[j.id]){seen[j.id]=1;if(life>0)log.push(j.n.split(' ')[0]+'@'+Math.floor(G.age()))}
   }
   TICKS+=1/G.quick();G.tick();day++;
  }
  const S=G.S;const ash=G.ashFor();
  if(S.beyond&&!globalThis.BEY){globalThis.BEY=1;res.push(`   ***** BEYOND OPEN at ${(TICKS/20/3600).toFixed(1)}h, life ${life}`)}
  if(globalThis.VIG&&G.vigilOpen&&G.vigilOpen()){const nv=['austere','gutter','quiet','steadfast'].find(id=>!G.vig(id));if(nv)S.vigilNext=nv;if(!globalThis.VK&&!nv){globalThis.VK=1;res.push(`   +++ all Vigils kept at ${(TICKS/20/3600).toFixed(1)}h, life ${life}`)}}
  if(G.treeWhole&&G.treeWhole()&&!globalThis.TW){globalThis.TW=1;res.push(`   +++ Ash Tree whole at ${(TICKS/20/3600).toFixed(1)}h, life ${life}`)}
  res.push(`[c${S.cycle} ${S.realm}] ${(TICKS/20/3600).toFixed(1)}h life ${life}: died ${Math.floor(G.age())}/${G.lifespan()} ash+${ash} (bank ${S.ash+ash}) offers ${S.offer} bargains ${Object.keys(S.bargains||{})} sold ${S.sold||0} | jobs: ${log.join(', ')} | skills: ${G.SKILLS.map(s=>s.id+G.lvl(s.id)).join(' ')}`);
  const th=G.threadsFor(ash);
  if(globalThis.ORD&&!S.ordEver){S.ordEver={orphan:1,silence:1,mayfly:1,forget:1}}
  if(G.augOpen()){res.push(`   @@@@@ AUGURY at ${(TICKS/20/3600).toFixed(1)}h, life ${life}, omens +${G.omensFor()}`);G.augur();break}
  S.autoUnb=false;for(const c of [...G.COVS].sort((a,b)=>a.c-b.c))if(!G.cov(c.id)&&(S.secrets||0)>=c.c){S.secrets-=c.c;S.covs=S.covs||{};S.covs[c.id]=1;res.push('   sealed '+c.id)}
  if(G.consOpen()&&G.bloodFor()>=1){res.push(`   ##### CONSECRATE at ${(TICKS/20/3600).toFixed(1)}h, life ${life}, secEarned ${S.secEarned}, blood +${G.bloodFor()}`);G.consecrate();S.relic='steady';for(const id of ['remember','twins','lineage','grave','fire','wander'])while(S.blood>=G.GIFTS.find(g=>g.id===id).c&&G.giftsHeld()<G.slots()&&(id==='remember'||!(S.gifts||{})[id])){S.blood-=G.GIFTS.find(g=>g.id===id).c;S.gifts=S.gifts||{};S.gifts[id]=(S.gifts[id]||0)+1;res.push('   gift '+id)}continue}
  if(G.unbOpen()&&true){const sec=S.secrets;G.unbind();if(globalThis.ORD&&S.unbindings===1&&!(S.consecrations)){S.secrets+=4;S.secEarned=(S.secEarned||0)+4}res.push(`   >>> UNBIND at ${(TICKS/20/3600).toFixed(1)}h: secrets ${sec}->${S.secrets}`);for(const c of [...G.COVS].sort((a,b)=>a.c-b.c))if(!G.cov(c.id)&&S.secrets>=c.c){S.secrets-=c.c;S.covs=S.covs||{};S.covs[c.id]=1;res.push('   sealed '+c.id)}continue}
  const allM=['ashen','masks','vale','spires'].every(r=>S.mastered.includes(r));
  if(S.beyond&&th>=(allM?+(globalThis.LATE_TT||4):TT)){S.nextRealm=['ashen','masks','vale','spires'].find(r=>!S.mastered.includes(r)&&r!==S.realm)||(globalThis.LATE_REALM||'hearth');
    const cyc=S.cycle,rl=S.realm;G.transmigrate();res.push(`   >>> TRANSMIGRATE from ${rl} cycle ${cyc}: +${th} threads (total ${S.threads}), mastered ${S.mastered}, next ${S.realm}`);
    if(G.unbOpen()&&!globalThis.UNB_T){globalThis.UNB_T=1;res.push(`   *** UNBINDING OPEN at ${(TICKS/20/3600).toFixed(1)}h, sigils life ${S.sigilsLife}`)}
    for(const id of ['child','long','inherit','oldsoul','anchor'])if(!S.loom[id]&&S.threads>=G.loomCost()){S.threads-=G.loomCost();S.loom[id]=1}
    res.push('   loom '+Object.keys(S.loom));}
  else G.reborn();
  for(let i=0;i<80;i++){const r=G.RITES.filter(r=>G.riteOpen(r)&&G.S.ash>=r.c).sort((a,b)=>a.c-b.c)[0];if(r){G.S.ash-=r.c;G.S.rites[r.id]=1;continue}const c=G.UPS.filter(u=>G.upOpen(u)&&G.S.ash>=G.upCost(u)).sort((a,b)=>G.upCost(a)-G.upCost(b))[0];if(!c)break;G.S.ash-=G.upCost(c);G.S.up[c.id]=(G.S.up[c.id]||0)+1}
  res.push('   rites '+Object.keys(G.S.rites).join(','));
  res.push('   ups '+JSON.stringify(G.S.up));
 }
 return res.join('\n');
},[LIVES,TT,BARG]);
console.log(out);console.log('errors',errs);await b.close();})();
