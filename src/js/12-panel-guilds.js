/* ---------- Guilds and Deeds panels ---------- */
const guildKey=()=>[JSON.stringify(S.guild),JSON.stringify(S.temper),JSON.stringify(S.society),S.trade,JSON.stringify(S.deeds),JSON.stringify(S.hearthAt),S.secrets,JOBS.map(j=>rankOk(j.id)?1:0).join(''),LODGE.map((l,i)=>S.coins>=(owns(i)?workCost(i):deedCost(i))?1:0).join(''),Math.floor(Math.log10(1+S.coins)),S.dead,aurum(),Math.floor(S.faith||0)].join(';');
/* the first rule shows; rules added by later layers fold away under one line */
const notesHtml=n=>`<p class="note">${n[0]}</p>${n.length>1?`<details class="more"><summary>${n.length-1} more rule${n.length>2?'s':''} from later layers</summary>${n.slice(1).map(x=>`<p class="note">${x}</p>`).join('')}</details>`:''}`;
function guildHtml(){
  if(spires())return '';
  const list=JOBS.filter(j=>avail(j)&&(grank(j.id)||lvl(j.id)>=RANK_LV));
  if(!list.length&&!Object.keys(S.guild||{}).length)return '';
  const tmp=S.temper||[],soc=S.society||[];
  const notes=[`At level ${RANK_LV}, buy guild ranks for a job with coin. Ranks outlast death.`];
  if(S.beyond)notes.push(`Crossing clears ranks unless tempered (costs the rank’s price). Temper slots: ${temperSlots()}, +1 for each plane mastered (mastery is lost at Unbinding).`);
  if(S.veil)notes.push(`Secret Societies: 1 Secret keeps a Master+ job’s ranks through Unbinding. Up to ${MAX_SOC}, until you consecrate.`);
  if(bl())notes.push(`Family Trade: its ranks last until the stars are read. Keen heirs work it a rank higher.`);
  if(S.augured)notes.push(`Star Charts: each Grandmaster adds +1 to its path’s Conjunction (Hearth: Forge Ascendant, Road: Wanderer’s Road).`);
  if(S.divine)notes.push(`Patron of the Trade: as god of the Forge or Road, each rank in its jobs adds 2% Worship (max 20%).`);
  if(aurum())notes.push(`Aurification: wages and rank prices ×100.`);
  return `<div class="track"><h3>The guilds</h3>${notesHtml(notes)}
   ${list.map(j=>{const r=grankRaw(j.id),g=grank(j.id),t=tmp.includes(j.id),so=soc.includes(j.id);
     return `<div class="item" style="cursor:default"><span class="n">${j.n}</span><span class="r">${g?RANKS[g-1][0]:'Unranked'}</span>
      <span class="m">${r<4?`Next, ${RANKS[r][0]}: ${RANKS[r][2]}.${lvl(j.id)<RANK_LV?` Reach level ${RANK_LV} this life first.`:''}`:'The highest rank.'}${g>r?' Raised by the family trade.':''}</span>
      <span class="autorow" style="grid-column:1/-1;margin:6px 0 0">${r<4?`<button class="btn" data-rank="${j.id}" ${rankOk(j.id)?'':'disabled'}>Rank up · ${cash(rankCost(j.id))}</button>`:''}
      ${S.beyond&&r?`<button class="btn${t?'':' q'}" data-temper="${j.id}" aria-pressed="${t}" ${t||(tmp.length<temperSlots()&&S.coins>=temperCost(j.id))?'':'disabled'}>${t?'Tempered':`Temper · ${cash(temperCost(j.id))}`}</button>`:''}
      ${S.veil&&r>=2?`<button class="btn${so?'':' q'}" data-society="${j.id}" aria-pressed="${so}" ${so||(soc.length<MAX_SOC&&(S.secrets||0)>=1)?'':'disabled'}>${so?'Sworn to a society':'Swear to a society · 1 Secret'}</button>`:''}
      ${bl()?`<button class="btn${S.trade===j.id?'':' q'}" data-trade="${j.id}" aria-pressed="${S.trade===j.id}">${S.trade===j.id?'The family trade':'Make it the family trade'}</button>`:''}</span></div>`}).join('')}</div>`;
}
function deedHtml(){
  if(S.lives<2&&!Object.keys(S.deeds||{}).length)return '';
  const notes=[`Buy a home’s deed (${DEED_DAYS} days of rent): no rent, move in at once. Then improve it: Restored, Warded and Hallowed each add +5% learning. A Hearthstone (${cashT(HEARTHSTONE)}) starts every life here. Deeds stay in their world when you cross.`];
  if(S.beyond)notes.push(`Waystations: a home on the Mortal Plane, Ashen Shore and Hourless Vale gives learning ×1.05. ${waystations()?'<b>Done.</b>':''}`);
  if(S.veil)notes.push(`Hidden Rooms: Warded and Hallowed deeds survive Unbinding.`);
  if(bl())notes.push(`Family Estate: in a bloodline, all deeds last until the stars are read. Hearth-Born heirs double works’ learning.`);
  if(S.augured)notes.push(`Observatory: a Hallowed Mortal Plane home gives learning ×1.1 while a Conjunction is lit.${observatory()?' <b>Built.</b>':''}`);
  if(S.divine)notes.push(`Shrines: with a deed, endow Temples for half Faith plus ${cashT(1e6)} per Faith left. As god of the Grave, each deed and work adds 2% Worship (max 20%).`);
  if(S.voided)notes.push(`The Sunken House: your best Hallowed home survives every reset.`);
  const here=S.hearthAt&&S.hearthAt[S.realm];
  return `<div class="track"><h3>Deeds</h3>${notesHtml(notes)}
   ${lodgeOk()?LODGE.map((l,i)=>{if(!i)return '';const w=deedW(i),o=w!==undefined,c=o?workCost(i):deedCost(i);
     return `<div class="item" style="cursor:default"><span class="n">${l.n}</span><span class="r">${o?(w?WORKS[w-1]:'Owned'):'Not yours'}</span><span class="m">${o?`Learning ×${(l.m*(1+.05*w*(bl()&&lineT('hearth')?2:1))).toFixed(2)}${here===i?'. The Hearthstone is here.':''}`:(rent(i)>0?`Rent ${cash(rent(i))}/day`:'Rent free')}</span>
      <span class="autorow" style="grid-column:1/-1;margin:6px 0 0">${!o||w<3?`<button class="btn" data-deed="${i}" ${S.coins>=c&&!S.dead?'':'disabled'}>${o?WORKS[w]:'Buy the deed'} · ${cash(c)}</button>`:''}${o?`<button class="btn${here===i?'':' q'}" data-hstone="${i}" aria-pressed="${here===i}" ${here===i||(S.coins>=HEARTHSTONE&&!S.dead)?'':'disabled'}>${here===i?'Hearthstone set':`Set the Hearthstone · ${cash(HEARTHSTONE)}`}</button>`:''}</span></div>`}).join(''):`<p class="note">There is nothing to own on this plane.</p>`}</div>`;
}
