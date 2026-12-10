/* ---------- the Ash Tree ---------- */
let grimCh='rit',treeSel='echo',pick2=false,okind='grave',trialSel='dusk',tkind=null;
const GLYPH={roots:'<path d="M6 6l12 12M18 6L6 18"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>',
 hands:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M12 11c2 2.5 2.5 4 2.5 5a2.5 2.5 0 0 1-5 0c0-1 .5-2.5 2.5-5z"/>',
 purse:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
 cap:'<path d="M12 3l2.6 7.9H23l-6.8 4.9 2.6 7.9L12 18.8 5.2 23.7l2.6-7.9L1 10.9h8.4z"/>',
 echo:'<path d="M12 12m-1 0a1 1 0 1 0 2 0a3 3 0 1 0-6 0a5 5 0 1 0 10 0a7 7 0 1 0-14 0"/>'};
const TREE=[
 {id:'coven',k:'rite',c:2,r:1,g:'cap'},
 {id:'ossified',k:'rite',c:1,r:3,g:'roots'},{id:'thirdeye',k:'rite',c:2,r:3,g:'hands'},{id:'debt',k:'rite',c:3,r:3,g:'purse'},
 {id:'second',k:'rite',c:1,r:4,g:'roots'},{id:'overspill',k:'rite',c:2,r:4,g:'hands'},{id:'ferryman',k:'rite',c:3,r:4,g:'purse'},
 {id:'marrow',k:'rite',c:1,r:5,g:'roots'},{id:'whisper',k:'rite',c:2,r:5,g:'hands'},{id:'gravegoods',k:'rite',c:3,r:5,g:'purse'},
 {id:'roots',k:'up',c:1,r:6,g:'roots'},{id:'hands',k:'up',c:2,r:6,g:'hands'},{id:'purse',k:'up',c:3,r:6,g:'purse'},
 {id:'echo',k:'up',c:2,r:7,g:'echo'}];
const EDGES=[['echo','roots'],['echo','hands'],['echo','purse'],['roots','marrow'],['marrow','second'],['second','ossified'],['hands','whisper'],['whisper','overspill'],['overspill','thirdeye'],['purse','gravegoods'],['gravegoods','ferryman'],['ferryman','debt'],['ossified','coven'],['thirdeye','coven'],['debt','coven']];
const tInfo=id=>{const t=TREE.find(x=>x.id===id);if(t.k==='up'){const u=UPS.find(x=>x.id===id);return {n:u.n,d:u.d,held:up(id)>0,open:upOpen(u),cost:upCost(u),rank:up(id),btn:`data-up="${id}"`,need:'a rank of '+UPS.find(x=>x.id==='echo').n}}
 const r=RITES.find(x=>x.id===id);return {n:r.n,d:r.d,held:rite(id),open:riteOpen(r),cost:r.c,btn:`data-rite="${id}"`,need:r.b==='cap'?'the last rite of all three branches':r.req?RITES.find(x=>x.id===r.req).n:'a rank of '+UPS.find(u=>u.id===r.b).n}};
function treeHtml(){
  const sel=tInfo(treeSel);
  const heads=BRANCHES.map(([id,n],i)=>`<div class="bhead g-${id}" style="grid-column:${i+1};grid-row:2">${n}</div>`).join('');
  const nodes=TREE.map(t=>{const i=tInfo(t.id),st=t.k==='up'?(i.held?'s-held':i.open?'s-open':'s-lock'):i.held?'s-held':i.open?'s-open':'s-lock';
    const can=!i.held||t.k==='up'?S.ash>=i.cost&&i.open:false;
    return `<button class="tn g-${t.g} ${st}${can?' can':''}${t.k==='up'?' rank':''}" data-sel="${t.id}" aria-pressed="${treeSel===t.id}" style="grid-column:${t.c};grid-row:${t.r}"><span class="orb">${t.k==='up'?`<b>${i.rank}</b>`:''}<svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[t.g]}</svg></span><span class="tl">${i.n}</span></button>`}).join('');
  const state=sel.rank!==undefined?`Rank ${sel.rank}${sel.open?'':`. Needs ${sel.need}`}`:sel.held?'Held':sel.open?'Ready to perform':`Needs ${sel.need}`;
  const act=sel.rank!==undefined&&sel.open||(!sel.held&&sel.open)?`<button class="btn" ${sel.btn} ${S.ash<sel.cost?'disabled':''}>${sel.rank!==undefined?'Add a rank':'Perform'} · ${fmt(sel.cost)} ash</button>`:'';
  return `<div class="treewrap"><div class="tree" id="tree"><svg class="tlines" id="tlines" aria-hidden="true"></svg>${heads}${nodes}</div>
   <div class="tdetail" role="status"><div><h3>${sel.n}</h3><p class="m">${state}</p><p>${sel.d}</p></div>${act}</div></div>`;
}
/* branch colours: Bone bone-white, Witchfire green, Tithe gold (match .g-* in the CSS) */
const BCOL={roots:'var(--bone)',hands:'var(--wf)',purse:'var(--tithe)'};
function drawTreeLines(){
  const tr=document.getElementById('tree'),sv=document.getElementById('tlines');if(!tr||!sv)return;
  const box=tr.getBoundingClientRect(),pos={};
  for(const el of tr.querySelectorAll('.tn')){const o=el.querySelector('.orb').getBoundingClientRect(),r=el.getBoundingClientRect();pos[el.dataset.sel]=[o.left-box.left+o.width/2,o.top-box.top,r.bottom-box.top+3]}
  const lit=id=>{const t=TREE.find(x=>x.id===id);return t.k==='up'?up(id)>0:rite(id)};
  sv.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
  sv.innerHTML=EDGES.map(([a,b])=>{const A=pos[a],B=pos[b];if(!A||!B)return'';const y1=A[1],y2=B[2],my=(y1+y2)/2,on=lit(a)&&lit(b);
    const d=`M${A[0]} ${y1} C ${A[0]} ${my}, ${B[0]} ${my}, ${B[0]} ${y2}`;const ga=TREE.find(x=>x.id===a).g,gb=TREE.find(x=>x.id===b).g,bc=BCOL[ga]||BCOL[gb]||'var(--ghost)';
    return on?`<path d="${d}" stroke="${bc}" stroke-width="9" opacity=".18" fill="none"/><path d="${d}" stroke="${bc}" stroke-width="2.5" fill="none"/>`:`<path d="${d}" stroke="var(--line)" stroke-width="2" stroke-dasharray="${lit(a)?'0':'4 5'}" fill="none"/>`}).join('');
}
const treeRO=new ResizeObserver(()=>drawTreeLines());
