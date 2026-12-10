/* ---------- Codex: one short page per mechanic, each page appears once that mechanic is unlocked ---------- */
let codexSel='life';
const tabOn=id=>{const b=document.querySelector(`[data-tab="${id}"]`);return b&&!b.hidden};
const CODEX=[
 {id:'life',g:'Life',n:'Life and death',on:()=>true,t:'Each life begins at 14 and ends in old age. Nothing ends a life early.',k:()=>[['Lifespan',`${lifespan().toFixed(1)} years`],['Time speed',`×${quick().toFixed(1)}`]]},
 {id:'work',g:'Life',n:'Work',on:()=>true,t:'Jobs pay coin every day and level as you work. Levels in one job open the next.',k:()=>[['Wage now',cash(wage(S.job))+'/day']]},
 {id:'study',g:'Life',n:'Study',on:()=>tabOn('study'),t:'Skills raise how fast you learn and earn. Study one while you work.'},
 {id:'home',g:'Life',n:'Lodging',on:()=>tabOn('home'),t:'Better rest speeds all learning. Rent comes out of each day’s wage.',k:()=>[['Learning here',`×${lodgeM().toFixed(2)}`]]},
 {id:'coin',g:'Life',n:'Coin',on:()=>true,t:'Copper, silver, gold, platinum. Each is worth 100 of the one before.'},
 {id:'ash',g:'Soul',n:'Ash',c:'#57e389',on:()=>S.lives>1||S.ash>0||S.dead,t:`Each life leaves ash. More levels, more ash. Offerings at the black altar add ${vig('austere')?'4.5':'4'}% each.`,k:()=>[['Ash held',fmt(S.ash)],['If you died now',fmt(ashFor())]]},
 {id:'echo',g:'Soul',n:'Echoes',c:'#57e389',on:()=>S.lives>1,t:'Every level reached in a past life makes that job or skill learn 8% faster.'},
 {id:'rites',g:'Soul',n:'Death rites',c:'#57e389',on:()=>S.lives>1,t:'Pick one at each death. Pyre: more ash. Burial: stronger echoes. Offering: a head start in coin.',k:()=>[['Your rite',DEATH_RITES.find(r=>r.id===(S.deathRite||'pyre')).n],...(S.loom.bier?[['Ritual of the Bier',S.autoRite!==false?'Pyre at a crossing, a layer reset or an ash Vigil; Burial before a level Vigil':'Stilled']]:[])]},
 {id:'tree',g:'Soul',n:'Ash Tree',c:'#57e389',on:()=>S.lives>1,t:'Spend ash on the tree. Whispering Dead, at its root, must come first; then three branches: Bone for life, Witchfire for learning, Tithe for coin.'},
 {id:'vigil',g:'Soul',n:'Vigils',c:'#57e389',on:()=>vigilOpen(),t:'Live one life under a hard rule. Keep it and its gift lasts forever. Beginning or abandoning one restarts the life from birth, like every challenge.'},
 {id:'guild',g:'Soul',n:'Guilds and Deeds',c:'#57e389',on:()=>S.lives>1,t:'Guild ranks raise a job’s wage and outlast death. A deed ends a home’s rent, and Works on it add learning.'},
 {id:'beyond',g:'Beyond',n:'Crossing the Veil',c:'#b48cff',on:()=>!!S.beyond,t:'Cross to reset ash and the tree for sigils. Each sigil ever earned adds 20% learning.'},
 {id:'grim',g:'Beyond',n:'The Grimoire',c:'#b48cff',on:()=>!!S.beyond,t:'Spend sigils on rituals that play for you, and seals that carry things across.'},
 {id:'planes',g:'Beyond',n:'Planes',c:'#b48cff',on:()=>!!S.beyond,t:'Each plane bends the rules and pays more sigils for the ash earned on it. Enter or leave one any time: the life restarts from birth. Cross with 2 sigils of ash earned there to master it.'},
 {id:'unbind',g:'Later',n:'Unbinding',c:'#d3cce4',on:()=>tabOn('unbind'),t:'Unbind the Grimoire for Secrets. Covenants and Ordeals shape the next cycle.'},
 {id:'blood',g:'Later',n:'Bloodline',c:'#e5574d',on:()=>tabOn('blood'),t:'Consecrate for Bloodmarks. Heirs carry gifts and curses down the line.'},
 {id:'cosmos',g:'Later',n:'Cosmos',c:'#7fd3ff',on:()=>tabOn('augury'),t:'The Orrery turns as you age. Lined-up omens bless the years they light.'},
 {id:'apo',g:'Later',n:'Pantheon',c:'#ecc24f',on:()=>tabOn('apo'),t:'Rise as a god for Ichor. Your Domain gathers Worship, prayers bring Faith for Miracles, and Ichor buys Thrones.'},
 {id:'gw',g:'Later',n:'Great Work',c:'#c6b8ef',on:()=>tabOn('gw'),t:'Quintessence buys Transmutations. Finish the Stages to end the Work.'}];
function codexHtml(){
  const L=CODEX.filter(e=>e.on());if(!L.some(e=>e.id===codexSel))codexSel=L[0].id;
  const e=L.find(x=>x.id===codexSel),seen=S.codexSeen||{},groups=[...new Set(L.map(x=>x.g))];
  const ks=e.k?e.k():[];
  return `<div class="codex"><h2>Codex</h2><p class="note">What you have learned of this world. New pages appear as you find them.</p>
   ${groups.map(g=>`<div class="cxg"><span class="cxh">${g}</span><div class="cxchips">${L.filter(x=>x.g===g).map(x=>`<button class="cxc${x.id===codexSel?' on':''}" style="--lc:${x.c||'var(--soft)'}" data-codex="${x.id}">${x.n}${seen[x.id]?'':'<i class="cxnew"></i>'}</button>`).join('')}</div></div>`).join('')}
   <div class="cxpage" style="--lc:${e.c||'var(--ember)'}"><h3>${e.n}</h3><p>${e.t}</p>${ks.length?`<dl>${ks.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`:''}</div></div>`}
