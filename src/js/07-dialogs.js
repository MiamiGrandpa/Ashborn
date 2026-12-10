/* every reset the player starts is confirmed first; rituals the player set up are not */
let askFn=null;
function ask(t,b,sub,ok,no,fn){$('askNo').hidden=!no;$('askT').textContent=t;$('askB').textContent=b;$('askS').textContent=sub||'';$('askOk').textContent=ok;$('askNo').textContent=no;askFn=fn;$('ask').classList.add('show');$('askOk').focus()}
function closeAsk(){$('ask').classList.remove('show');askFn=null}
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const RESETS={
 cross:()=>({t:'Cross the veil?',b:`Your ash, ash rites, echoes and untempered guild ranks are lost, and a new cycle begins on ${(REALMS.find(r=>r.id===(opusRule('white')?'hearth':S.nextRealm||S.realm))||REALMS[0]).n}. You gain ${plural(threadsFor(S.dead?ashFor():0),'sigil')}, which are never lost.`,first:!S.sigilsLife&&S.cycle<2}),
 unbind:()=>({t:'Unbind?',b:`Sigils, the Grimoire, the mastery of every plane, guild ranks outside a society${bl()?' or the family trade':' and deeds not yet Warded'} are lost, and everything starts over on the Mortal Plane. You draw out ${plural(secretsFor(S.dead?threadsFor(ashFor()):0),'Secret')}.`,first:!S.unbindings&&!S.veil}),
 cons:()=>({t:'Consecrate?',b:`Secrets, Covenants and everything beneath them are lost. The soul is bound to a bloodline and carries ${plural(bloodFor(),'Bloodmark')}.`,first:!S.consecrations&&!S.unbRitual}),
 aug:()=>({t:'Read the stars?',b:`The bloodline falls away, with its Bloodmarks, Blood Gifts, every guild rank and ${S.voided?'every deed but the Sunken House':'every deed'}, and everything beneath them. You draw ${plural(omensFor(),'Omen')} down from the heavens.`,first:!S.augured}),
 gw:()=>({t:'Begin the Great Work?',b:`Every layer falls away, Thrones and Domain ranks too, and the wheel turns again from your first life. Your rituals stay. You distil ${quintFor()} Quintessence.${S.opusNext!==false&&stageOk(nextStage())?` ${nextStage().n} begins: ${nextStage().r}`:''}`,first:!S.voided}),
 apo:()=>({t:'Ascend?',b:`Every Omen, the Orrery and everything beneath them fall away. You become god of the ${DOMAINS.find(x=>x.id===(S.domainNext||'grave')).n} and carry ${ichorFor()} Ichor.`,first:!S.divine})};
const RESET_OK={cross:'Cross the veil',unbind:'Unbind',cons:'Consecrate',aug:'Read the stars',apo:'Ascend',gw:'Begin the Great Work'};
function confirmReset(k,now,fn){const r=RESETS[k]();
  ask(r.t,now?r.b:'At your next death, '+r.b[0].toLowerCase()+r.b.slice(1),(r.first?'This is the first time. The game will change in ways it has not before, and there is no undoing it. ':'There is no undoing it. ')+(now?'':'You can cancel it any time before that death.'),now?RESET_OK[k]:'Yes, at next death','Not yet',fn)}
/* a layer announces itself the first time its tab opens */
const LAYER_NEWS={beyond:['The veil grows thin','The Beyond tab is open. Cross into other worlds at death for sigils, which are never lost.'],
 unbind:['Unbinding is within reach','The Unbinding tab is open. Give up sigils and mastered planes for Secrets, which teach Covenants.'],
 blood:['A bloodline calls','The Bloodline tab is open. Give up Secrets and Covenants for Bloodmarks.'],
 augury:['The stars are watching','The Cosmos tab is open. Give up the bloodline for Omens to hang in the Orrery.'],
 gw:['Something older than the gods stirs','The Great Work tab is open. Give up everything, even Thrones, for Quintessence. Four Stages lead to the end.'],
 apo:['The gods make room','The Pantheon tab is open. Give up Omens for Ichor and become the god of a Domain.']};
function greatWork(){
  const q=quintFor(),first=!S.voided;
  S.quint=(S.quint||0)+q;S.quintEver=(S.quintEver||0)+q;S.gws=(S.gws||0)+1;S.gwNext=false;
  Object.assign(S,AUG_RESET(),{omens:0,omensApo:0,orrery:null,augNext:false,apoNext:false,ichor:0,ichorWork:0,thrones:{},dranks:{},domain:null,domain2:null,worT:0,faith:0,temples:{},heresy:null,heresyNext:null,mirCd:{}});
  const stg=S.opusNext!==false&&stageOk(nextStage())?nextStage():null;S.stageNow=stg?stg.id:null;S.stg0=0;
  S.voided=true;S.divine=true;S.augured=true;S.consRitual=true;S.augRitual=true;S.apoRitual=true;if(first){S.voidPending=true;S.ascendPending=false}S.lives++;
  Object.assign(S,fresh());S.dead=false;S.peak=0;startLife();
  note(first?`The Great Work begins. A darkness opens at the heart of the light and swallows the heavens whole, thrones and stars and all. The soul sinks into the deep, an abyss of ink below everything, with ${q} Quintessence, and the wheel turns again from the first life. The Empty Throne will ascend for you now.`:`The Great Work turns again: ${q} Quintessence distilled, and the wheel begins once more from the first life.`);
  if(stg)note(`${stg.n} begins. ${stg.r} It is finished by an apotheosis of at least ${stageIchor()} Ichor.`);
  closeDeath();
}
function closeDeath(){document.getElementById('veil').classList.remove('show');save();if(ready){built='';render()}}
function showDeath(){
  document.getElementById('dBody').textContent=`This life ends at age ${Math.floor(age())}, as ${/^[AEIOU]/.test(ALL[S.job].n)?'an':'a'} ${ALL[S.job].n}. ${S.voided?'The ink closes over the well':divine()?'Your halo dims':cosmic()?'The orbit closes':'The sigil has burned out'}, but nothing you learned is lost.`;document.getElementById('dT').textContent=S.voided?'The deep takes you back':divine()?'The light dims':cosmic()?'The orbit closes':'The sigil burns out';
  document.getElementById('dAsh').textContent=`+${ashFor()} ash`;
  const heirHtml=S.heirs&&bl()?`<p class="sub" style="margin:10px 0 6px">Three children of the House of ${S.house||'Vey'} wait to carry the blood. Choose the heir; their traits pass down and grow stronger for each generation that keeps them.</p><div style="display:grid;gap:6px;margin:0 0 8px">${S.heirs.map((h,i)=>`<button class="btn${(S.heirPick||0)===i?'':' q'}" data-heir="${i}" aria-pressed="${(S.heirPick||0)===i}" style="text-align:left;font-weight:600;font-size:14px">${h.name}: ${h.traits.map(t=>`${TRAITS.find(x=>x.id===t).n} ${Math.min(5,lineT(t)+1)}`).join(', ')}</button>`).join('')}</div>`:'';
  document.getElementById('dRite').innerHTML=heirHtml+`<p class="sub rsub" style="margin:0 0 6px">${S.bierRite?`The Ritual of the Bier chose ${DEATH_RITES.find(r=>r.id===S.bierRite).n} for this death. Tap a rite to choose yourself.`:'Choose a rite for the body; it stays chosen.'}</p><div class="autorow riterow">${DEATH_RITES.map(r=>`<button class="btn${dr()===r.id?'':' q'}" data-drite="${r.id}" aria-pressed="${dr()===r.id}">${r.n}</button>`).join('')}</div><p class="sub rsub" style="margin:0;font-size:14px">${DEATH_RITES.find(r=>r.id===dr()).d}${dr()==='pyre'||!S.beyond?'':' Burial and Offering only take hold when you return to the flesh, not when you cross or reset a layer.'}</p>`;
  document.getElementById('dOff').textContent=S.offer?`Your ${S.offer} offering${S.offer>1?'s':''} added ${Math.round(offerBonus()*100)}%.`:'';
  {const lost=S.coins>=offerCost()&&!vow('austere'),e=document.getElementById('dCoin');e.hidden=!lost;if(lost)e.innerHTML=`<b>${cash(S.coins)}</b> goes into the grave unspent. ${S.loom.inherit&&!ord('orphan')?'Only a twentieth of your fullest purse follows you':'Coin does not follow you'}; next time, burn it on the black altar in the Soul tab for ash.`}
  const tr=document.getElementById('dTrans');
  const nr=REALMS.find(r=>r.id===(S.nextRealm||S.realm))||REALMS[0],sg=threadsFor(ashFor());
  /* when crossing would pay nothing, say why and how much more ash the first sigil needs (earned on the plane picked below) */
  const need=sg<1?ashToSigil(ashFor(),nr.m):0;
  tr.innerHTML=S.beyond?`<p class="sub" style="margin-top:14px">Or slip through the veil into another world. This burns away your ash, ash rites, echoes and untempered guild ranks, and pays <b>${sg} sigil${sg===1?'':'s'}</b>.${(S.carryNext||[]).length?` You will carry ${S.carryNext.map(id=>PRELICS[id].n).join(', ')}.`:''}</p>
   ${opusRule('white')?'':`<p class="sub" style="font-size:14px;margin:8px 0 0">The next life is born on:</p><div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px">${REALMS.map(r=>`<button class="btn${nr.id===r.id?'':' q'}" data-next="${r.id}" aria-pressed="${nr.id===r.id}">${r.n}</button>`).join('')}</div>
   <p class="sub" style="font-size:14px;margin:0 0 10px">${nr.r} Sigils ×${nr.m} for ash earned there.</p>`}
   ${sg<1?`<p class="sub" id="noSigil" style="font-size:14px;margin:0 0 8px">Crossing now would pay no sigils: they come from this cycle's ash (${fmt((S.cycleAsh||0)+ashFor())} so far, this life included). ${need===Infinity?'':`The first sigil needs about <b>${fmt(need)} more ash</b> this cycle${nr.m!==realm().m?` on ${nr.n.replace(/^The /,'the ')}`:''}.`}</p>`:''}
   <button class="btn q" id="trans" ${sg<1?'disabled':''}>Cross the veil</button>`:'';
  if(gwOpen())tr.innerHTML+=`<p class="sub" style="margin-top:14px">Or begin the Great Work: let every layer fall away, Thrones and Domains too, and distil <b>${quintFor()} Quintessence</b>.</p><button class="btn q" id="gwNow">Begin the Great Work</button>`;
  if(apoOpen())tr.innerHTML+=`<p class="sub" style="margin-top:14px">Or ascend: let the heavens and everything beneath them fall away, become god of the ${DOMAINS.find(x=>x.id===(S.domainNext||'grave')).n}, and carry <b>${ichorFor()} Ichor</b>.</p><button class="btn q" id="apoNow">Ascend</button>`;
  if(augOpen())tr.innerHTML+=`<p class="sub" style="margin-top:14px">Or read the stars: let the bloodline and all beneath it fall away, and draw <b>${omensFor()} Omen${omensFor()===1?'':'s'}</b> down from the heavens.</p><button class="btn q" id="augNow">Read the stars</button>`;
  if(consOpen()&&bloodFor()>=1)tr.innerHTML+=`<p class="sub" style="margin-top:14px">Or consecrate: give up Secrets, Covenants and all below them, bind the soul to a bloodline, and carry <b>${bloodFor()} Bloodmark${bloodFor()===1?'':'s'}</b>.</p><button class="btn q" id="consNow">Consecrate</button>`;
  if(unbOpen())tr.innerHTML+=`<p class="sub" style="margin-top:14px">Or unbind: give up sigils, the Grimoire and every plane's mastery, and draw out <b>${secretsFor(threadsFor(ashFor()))} Secret${secretsFor(threadsFor(ashFor()))===1?'':'s'}</b>.</p><button class="btn q" id="unbindNow">Unbind</button>`;
  guideDeath();
  document.getElementById('veil').classList.add('show');
}

// time away counts in full, at 1x pace; it is played out over the next frames (see loop)
owed=S.paused?(S.owed||0):(S.owed||0)+Math.max(0,(Date.now()-S.t)/1000)*TPS;
if(!S.paused)st().time=(st().time||0)+Math.max(0,(Date.now()-S.t)/1000);if(!st().started)st().started=Date.now();

