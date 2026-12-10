/* ---------- "While you were away": what the catch-up gained, shown once it is played out ---------- */
let awayBefore=null,awayShow=null;
const AWAY=[['lives','Lives lived',()=>S.lives],['coin','Coin earned',()=>st().marks||0],['ash','Ash made',()=>st().ashMade||0],['offers','Offerings made',()=>st().offers||0],
 ['cross','Veil crossings',()=>st().crossings||0],['sig','Sigils',()=>S.sigilsLife||0],['sec','Secrets',()=>S.secEarned||0],['blood','Bloodmarks',()=>S.bloodEver||0],
 ['om','Omens',()=>S.omensEver||0],['ich','Ichor',()=>S.ichorEver||0],['faith','Faith',()=>Math.floor(S.faith||0)],['q','Quintessence',()=>S.quintEver||0]];
function awaySnap(o){const v={};for(const[k,,f]of AWAY)v[k]=f();return {v,secs:o/TPS,lives:S.lives,job:S.job,jl:lvl(S.job),skill:S.skill,sl:lvl(S.skill)}}
const awayTime=s=>s<3600?`${Math.round(s/60)} minutes`:s<86400*2?`${(s/3600).toFixed(s<36000?1:0)} hours`:`${Math.round(s/86400)} days`;
function awayReport(){const b=awayBefore;awayBefore=null;if(!b||b.secs<120)return;  /* short absences get no pop-up */
  const lines=[`${Math.floor(owedDone/365)} years passed in the world.`];
  for(const[k,n,f]of AWAY){const d=f()-b.v[k];if(d>0)lines.push(`${n}: +${k==='coin'?cashT(d):fmt(d)}`)}
  if(S.lives===b.lives&&!S.dead){if(lvl(S.job)>b.jl&&S.job===b.job)lines.push(`${ALL[S.job].n}: Lv ${b.jl} → ${lvl(S.job)}`);if(lvl(S.skill)>b.sl&&S.skill===b.skill)lines.push(`${ALL[S.skill].n}: Lv ${b.sl} → ${lvl(S.skill)}`)}
  if(S.dead)lines.push('Your sigil burned out while you were gone.');
  awayShow=[lines.join('\n'),`You were gone for ${awayTime(b.secs)}.`]}
let acc=0,last=performance.now();
function loop(now){bump();
  const dt=now-last;last=now;
  if(!S.paused&&!startOn){st().time=(st().time||0)+Math.min(1000,dt)/1000;acc+=Math.min(1000,dt)*TPS*S.speed/1000*quick();if(dt>1000)owed+=(dt-1000)*TPS/1000}
  {const k=stride();while(acc>=k&&!S.dead){tick(k);acc-=k}}
  if(owed>=1&&!awayBefore)awayBefore=awaySnap(owed);
  const t0=performance.now();
  while(owed>=1&&!S.dead&&!S.paused){
    for(let i=0;i<2000&&owed>=1&&!S.dead;i++){const q=quick(),k=stride();tick(k);owed-=k/q;owedDone+=k}
    if(performance.now()-t0>40)break}
  if(S.dead){acc=0;owed=0}
  if(owed<1&&owedDone>TPS*60){note(`While you were away, ${Math.floor(owedDone/365)} years passed.`);awayReport();owedDone=0}else if(owed<1){owedDone=0;awayBefore=null}
  if(awayShow&&!$('ask').classList.contains('show')){ask('While you were away',awayShow[0],awayShow[1],'Welcome back',null,null);awayShow=null}
  render();requestAnimationFrame(loop);
}
if(!S.log.length)note('You wake in a cold village, fourteen years old, with ash under your nails and a voice that is not yours behind your ribs.');
if(S.dead)showDeath();
render();requestAnimationFrame(loop);
setInterval(save,5000);addEventListener('beforeunload',save);
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('ask').classList.contains('show')){closeAsk();return}if(e.key==='p'&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(e.target.tagName)){S.paused=!S.paused;built='';render();save()}});
