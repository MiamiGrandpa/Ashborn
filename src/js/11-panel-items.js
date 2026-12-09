/* ---------- panels ---------- */
const panel=document.getElementById('panel');
let tab='work', built='', holding=false;ready=true;
addEventListener('pointerdown',()=>{holding=true});
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,()=>setTimeout(()=>{holding=false},0));
const itemHtml=(o,kind)=>{
  const r=rec(o.id), on=(kind==='job'?S.job:S.skill)===o.id, p=S.past[o.id]||0;
  if(!open(o))return `<div class="item lock"><span class="n">${o.n}</span><span class="r">Locked</span><span class="m">${reqText(o)}</span></div>`;
  const two2=kind==='job'&&rite('coven')&&S.job2===o.id&&S.job2!==S.job;
  const right=kind==='job'?(spires()?'No coin':`${cash(wage(o.id))}/day`):`Lv ${r.l}`;
  const sub=kind==='job'?`Lv ${r.l}${grank(o.id)?' · '+RANKS[grank(o.id)-1][0]:''}${on&&rite('coven')&&S.job2&&S.job2!==S.job?' · main job':''}${two2?' · second job':''}`:o.d;
  return `<button class="item${on?' on':''}${two2?' on2':''}" data-${kind}="${o.id}"><span class="n">${o.n}</span><span class="r">${right}</span>
   <span class="m">${sub}</span><span class="echo">${p?`echo ×${echo(o.id).toFixed(2)}`:''}</span>
   <div class="bar${kind==='skill'?' g':''}"><i data-bar="${o.id}"></i></div></button>`;
};

