/* ---------- Guilds and Deeds: coin buys standing that outlasts a life ---------- */
const RANKS=[['Journeyman',50,'wage ×2'],['Master',500,'wage ×2 again and learning ×1.1'],['Guildmaster',5000,'each life starts this job at level 10'],['Grandmaster',50000,'a quarter of its wage is paid even while you work another job']];
const RANK_LV=50,DEED_DAYS=200,WORKS=['Restored','Warded','Hallowed'],HEARTHSTONE=1e4,MAX_SOC=2;
const aurum=()=>!!(S.stages&&S.stages.yellow);
const grankRaw=id=>(S.guild&&S.guild[id])||0;
const grank=id=>{let r=grankRaw(id);if(bl()&&S.trade===id&&r&&lineT('keen'))r=Math.min(4,r+1);return r};
const wage=id=>wage0(id)*2**Math.min(2,grank(id))*(aurum()?100:1);
const rankCost=id=>{const r=grankRaw(id);return r>=4?Infinity:wage0(id)*(aurum()?100:1)*RANKS[r][1]};
const rankOk=id=>!S.dead&&!spires()&&grankRaw(id)<4&&lvl(id)>=RANK_LV&&S.coins>=rankCost(id);
const temperSlots=()=>1+(S.beyond?(S.mastered||[]).length:0);
const temperCost=id=>{const r=grankRaw(id);return r?wage0(id)*(aurum()?100:1)*RANKS[r-1][1]:Infinity};
const gmIn=t=>JOBS.filter(j=>j.t===t&&grank(j.id)>=4).length;
const deedKey=(i,r=S.realm)=>r+':'+i;
const deedW=(i,r)=>S.deeds?S.deeds[deedKey(i,r)]:undefined;
const owns=(i,r)=>deedW(i,r)!==undefined;
const deedCost=i=>DEED_DAYS*LODGE[i].c;
const workCost=i=>{const w=deedW(i)||0;return w>=3?Infinity:deedCost(i)*10**(w+1)};
const lodgeOk=()=>S.realm!=='masks'&&!spires();
const waystations=memo(()=>['hearth','ashen','vale'].every(r=>LODGE.some((l,i)=>i&&owns(i,r))));
const sunkenKeep=()=>{if(!S.voided||!S.deeds)return {};const h=Object.entries(S.deeds).filter(([k,w])=>w>=3).sort((a,b)=>+b[0].split(':')[1]-+a[0].split(':')[1])[0];return h?{[h[0]]:3}:{}};
const keepRanks=ids=>Object.fromEntries(Object.entries(S.guild||{}).filter(([k])=>ids.includes(k)));
const CONJ_ANY=()=>litSet(sky()).size>0;
const observatory=()=>[1,2,3,4].some(i=>deedW(i,'hearth')>=3);
const patron=id=>{if(!isGod(id))return 0;const n=id==='forge'?JOBS.filter(j=>['Hearth','Pyre'].includes(j.t)).reduce((a,j)=>a+grank(j.id),0):id==='road'?JOBS.filter(j=>['Road','Mask'].includes(j.t)).reduce((a,j)=>a+grank(j.id),0):id==='grave'?Object.values(S.deeds||{}).reduce((a,w)=>a+1+w,0):0;return Math.min(.2,.02*n)};
function avail(o){if(o&&o.p==='sanctum')return throne('sanctum')&&(!o.t||S.realm==='hearth');return !o||!o.t||(o.p||'mortal')===(['ashen','masks','vale','spires'].includes(S.realm)?S.realm:'mortal')||(o.p==='spires'&&S.realm==='hearth'&&mastered('spires'))}
