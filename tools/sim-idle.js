// usage: node idle.js <checkin minutes> <max hours> [file]
const p=require('puppeteer-core'),fs=require('fs');
const CI=+process.argv[2]||30, MAXH=+process.argv[3]||72, SRC=process.argv[4]||require("path").join(__dirname,"../dist/index.html");
let html=fs.readFileSync(SRC,'utf8').replace('let acc=0,last=performance.now();',`window.G={get S(){return S},tick,reborn,transmigrate,JOBS,SKILLS,LODGE,UPS,LOOM,lvl,wage,rent,open,ashFor,makeOffer,offerCost,upCost,upOpen,lifespan,age,threadsFor,loomCost,weaveCost,avail};let acc=0,last=performance.now();`).replace('render();requestAnimationFrame(loop);\nsetInterval','render();\nsetInterval');
fs.writeFileSync(require("os").tmpdir()+"/idlecopy.html",html);
(async()=>{const b=await p.launch({executablePath:(process.env.CHROME||"/usr/bin/google-chrome"),args:['--no-sandbox']});const pg=await b.newPage();const e=[];pg.on('pageerror',x=>e.push(x.message));
await pg.goto("file://"+require("os").tmpdir()+"/idlecopy.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();
const out=await pg.evaluate(([CI,MAXH])=>{
 const G=window.G,S=()=>G.S,TPS=20,res=[],ms={};const isJob=id=>G.JOBS.some(j=>j.id===id);
 const mark=(k)=>{if(!ms[k]){ms[k]=1;res.push(`${(T/TPS/3600).toFixed(1)}h  life ${S().lives}  ${k}`)}};
 let T=0;const idleStep=Math.round(CI*60*TPS);let step;
 const decide=()=>{const s=S();
  if(!s.loom.study){let target=null,tm=1e9;for(const o of [...G.JOBS,...G.SKILLS]){if(G.open(o)||!G.avail(o))continue;const miss=Object.entries(o.req).filter(([k,v])=>G.lvl(k)<v);if(miss.some(([k])=>!G.open(G.JOBS.find(j=>j.id===k)||G.SKILLS.find(x=>x.id===k))))continue;const m=miss.reduce((a,[k,v])=>a+v-G.lvl(k),0);if(m<tm){tm=m;target=miss}}
   const sk=target&&target.filter(([k])=>!isJob(k)).sort((x,y)=>(x[1]-G.lvl(x[0]))-(y[1]-G.lvl(y[0])))[0];s.skill=sk?sk[0]:G.SKILLS.filter(G.open).reduce((a,x)=>G.lvl(x.id)<G.lvl(a.id)?x:a).id;
   if(!s.loom.promote){const jm=target&&target.find(([k])=>isJob(k));const bj=G.JOBS.filter(G.open).reduce((a,j)=>G.wage(j.id)>G.wage(a.id)?j:a);s.job=jm?jm[0]:bj.id}}
  else if(!s.loom.promote){s.job=G.JOBS.filter(G.open).reduce((a,j)=>G.wage(j.id)>G.wage(a.id)?j:a).id}
  if(!s.loom.home){const w=G.wage(s.job);let L=0;G.LODGE.forEach((l,i)=>{if(G.rent(i)<=w*.5&&(s.coins>=G.rent(i)*30||i<=s.lodge))L=i});s.lodge=L}
  if(!s.loom.offer){while(s.coins-G.offerCost()>G.rent(s.lodge)*120&&G.makeOffer());}
  if(s.beyond&&G.threadsFor(G.ashFor())>=2)s.transNext=true;
 };
 const gifts=()=>{const s=S();for(let i=0;i<99;i++){const c=G.UPS.filter(u=>G.upOpen(u)&&s.ash>=G.upCost(u)).sort((a,b)=>G.upCost(a)-G.upCost(b))[0];if(!c)break;s.ash-=G.upCost(c);s.up[c.id]=(s.up[c.id]||0)+1}};
 const loom=()=>{const s=S();for(const id of ['auto','promote','study','home','offer','steward','child','long','inherit','oldsoul','anchor']){const l=G.LOOM.find(x=>x.id===id);if(!s.loom[id]&&s.threads>=G.weaveCost(l)){s.threads-=G.weaveCost(l);s.loom[id]=1;if(l.f)s[l.f]=true;mark('weave '+l.n)}}};
 let crossings=0;
 while(T<MAXH*3600*TPS){
  // check-in
  const s=S();step=(s.loom.study&&s.loom.promote&&s.loom.auto)?idleStep:(2400);
  if(s.dead){ if(s.beyond&&G.threadsFor(G.ashFor())>=1&&(s.transNext||G.threadsFor(G.ashFor())>=2)){s.nextRealm=['ashen','masks'].find(r=>!s.mastered.includes(r)&&r!==s.realm)||'masks';const th=G.threadsFor(G.ashFor()),from=s.realm;G.transmigrate();crossings++;mark(`cross #${crossings} from ${from} +${th} threads (mastered: ${S().mastered})`);loom()} else {G.reborn();if(!S().loom.steward)gifts()}}
  decide();
  for(let i=0;i<step;i++){if(S().dead)break;const L=S().lives;G.tick();
    if(S().lives!==L&&!S().loom.steward){} // auto rebirth happened
    if(S().jobs.archivist)mark('first Keeper of Lives');}
  T+=step;
 }
 res.push(JSON.stringify(S().past));res.push(`end ${(T/TPS/3600).toFixed(0)}h: lives ${S().lives}, cycle ${S().cycle}, threads ${S().threads}, earned ${S().threadsEarned||0}, loom ${Object.keys(S().loom).length}`);
 return res.join('\n');
},[CI,MAXH]);
console.log(out);console.log('errors',e);await b.close()})();
