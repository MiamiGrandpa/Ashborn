/* header chip: tap to cycle through the currencies of every layer unlocked; remembers the last one picked (S.curPick) */
const CURS=[{id:'ash',n:'ash kept from past lives',col:'#57e389',v:()=>S.ash,on:()=>true},
 {id:'sig',n:'sigils',col:'#b48cff',v:()=>S.threads||0,on:()=>!!S.beyond||S.cycle>1},
 {id:'sec',n:'Secrets',col:'#d3cce4',v:()=>S.secrets||0,on:()=>!document.querySelector('[data-tab="unbind"]').hidden},
 {id:'blood',n:'Bloodmarks',col:'#e5574d',v:()=>S.blood||0,on:()=>!document.querySelector('[data-tab="blood"]').hidden},
 {id:'om',n:'Omens',col:'#7fd3ff',v:()=>S.omens||0,on:()=>!document.querySelector('[data-tab="augury"]').hidden},
 {id:'ich',n:'Ichor',col:'#ecc24f',v:()=>S.ichor||0,on:()=>!document.querySelector('[data-tab="apo"]').hidden},
 {id:'faith',n:'Faith',col:'#ecc24f',v:()=>Math.floor(S.faith||0),on:()=>!!S.divine},
 {id:'q',n:'Quintessence',col:'#c6b8ef',v:()=>S.quint||0,on:()=>!document.querySelector('[data-tab="gw"]').hidden}];
const curList=()=>CURS.filter(c=>c.on());
/* patch the panel in place instead of replacing it, so a button under a finger is never swapped out mid-tap */
let candleT=0,candleK=null;
const morphT=document.createElement('template');
function morphKids(a,b){const an=[...a.childNodes],bn=[...b.childNodes];
  for(let i=0;i<bn.length;i++){const x=an[i],y=bn[i];
    if(!x){a.appendChild(y);continue}
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||(x.nodeType===1&&x.id!==y.id)){a.replaceChild(y,x);continue}
    if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue}
    if(x===document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(x.nodeName))continue;
    for(const at of [...x.attributes])if(!y.hasAttribute(at.name)&&at.name!=='open'&&!(at.name==='style'&&x.dataset.bar!==undefined))x.removeAttribute(at.name);
    for(const at of y.attributes)if(x.getAttribute(at.name)!==at.value&&!(at.name==='style'&&x.dataset.bar!==undefined))x.setAttribute(at.name,at.value);
    if(x===glowEl&&!x.classList.contains('glow'))x.classList.add('glow');
    if(x.nodeName==='INPUT'&&x.value!==(y.getAttribute('value')||'')&&y.hasAttribute('value'))x.value=y.getAttribute('value');
    if(x.id==='tlines')continue;if(x.nodeName==='svg'||x.nodeName==='CANVAS'){if(x.outerHTML!==y.outerHTML)a.replaceChild(y,x);continue}
    morphKids(x,y)}
  for(let i=an.length-1;i>=bn.length;i--)an[i].remove()}
function morph(el,html){morphT.innerHTML=html;morphKids(el,morphT.content)}
/* write to the page only when a value changed, so a paused or idle screen does almost no work */
const setT=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
const setH=(id,v)=>{const e=$(id);if(e._h!==v){e._h=v;e.innerHTML=v}};
const setW=(e,v)=>{if(e._w!==v){e._w=v;e.style.width=v}};
const setHd=(id,v)=>{const e=typeof id==='string'?$(id):id;v=!!v;if(e.hidden!==v)e.hidden=v};
const setA=(id,a,v)=>{const e=$(id);if(e.getAttribute(a)!==v)e.setAttribute(a,v)};
const setD=(o,k,v)=>{if(v==null){if(k in o)delete o[k]}else if(o[k]!==v)o[k]=v};
/* the sigil redraws 10 times a second, 2 when paused, and at full speed while a layer change or the ending plays */
const sigilBusy=()=>!!(S.shatterPending||S.ascendPending||S.voidPending||S.endModal||ascP()!=null||voidP()!=null||endP()!=null||(S.shatterAt&&Date.now()-S.shatterAt<6500));
function render(){bump();
  const k=structKey();
  if(k!==built){const fresh=built==='';built=k;if(panel.dataset.t!==tab)panel.dataset.t=tab;if(fresh||!panel.firstChild)panel.innerHTML=panelHtml();else morph(panel,panelHtml());if(tab==='soul'){const tr=document.getElementById('tree');if(tr){treeRO.disconnect();treeRO.observe(tr);drawTreeLines()}}}
  if(tab==='beyond'&&$('toSigil'))setT('toSigil',toSigilText());
  for(const b of panel.querySelectorAll('[data-bar]')){const r=rec(b.dataset.bar);setW(b,(r.x/need(r.l)*100).toFixed(1)+'%')}
  setT('sAge',String(Math.floor(age())));setT('sLife',`of ${lifespan()<1000?lifespan().toFixed(1):Math.round(lifespan()).toLocaleString()} years${quick()>1.05?`, time ×${quick()<10?quick().toFixed(1):Math.round(quick()).toLocaleString()}`:''}`);
  const net=wage(S.job)-rent(S.lodge);
  setH('sCoin',cash(S.coins));setH('sNet',`in your purse, ${net<0?'−':'+'}${cash(Math.abs(net))}/day`);
  {const L=curList(),i=Math.max(0,L.findIndex(c=>c.id===S.curPick)),c=L[i]||CURS[0],el=$('ashStat');
   setT('sAsh',fmt(c.v()));setT('sAshL',c.n);if(el._lc!==c.col){el._lc=c.col;el.style.setProperty('--lc',c.col)}el.classList.toggle('many',L.length>1);
   const dk=L.length+':'+i;if(el.dataset.dk!==dk){el.dataset.dk=dk;setH('curDots',L.length>1?L.map((x,j)=>`<b class="${j===i?'on':''}" style="--lc:${x.col}"></b>`).join(''):'')}}
  const soulSeen=S.lives>1||S.dead||S.ash>0;
  /* the Soul tab also holds the altar, so it opens in life 1 once the altar would */
  const soulTab=soulSeen||!guideOn()||gTab('shrine');
  setHd('ashStat',!soulSeen);
  const newsInit=!S.seenTabs;if(newsInit)S.seenTabs={};
  if(vigilOpen()&&!S.vigilSeen){S.vigilSeen=1;if(!newsInit&&!S.dead&&!$('ask').classList.contains('show'))ask('Vigils are open','In the Soul tab you can now vow to live one life under a hard rule. Keep the vow and reach its goal, and its gift lasts forever.','Nothing changes until you choose one.','Show me','Later',()=>{tab='soul';for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-selected',x.dataset.tab==='soul');built=''})}
  for(const[id,show]of[['soul',soulTab],['beyond',S.beyond],['bargain',bargainsOn()],['unbind',unbOpen()||(S.unbindings||0)>0||(S.consecrations||0)>0],['blood',consOpen()||(S.consecrations||0)>0],['augury',(S.bloodEver||0)>=AUG_BLOOD||!!S.augured],['apo',(S.omensEver||0)>=APO_OMENS||!!S.apos],['gw',(S.ichorEver||0)>=GW_ICHOR||!!S.gws],['home',S.realm!=='masks'&&!spires()]]){const b=document.querySelector(`[data-tab="${id}"]`);setHd(b,!show);if(show&&LAYER_NEWS[id]&&!S.seenTabs[id]&&!S.dead){S.seenTabs[id]=1;if(!newsInit&&!$('ask').classList.contains('show')){const [t2,b2]=LAYER_NEWS[id];ask(t2,b2,'Nothing changes until you choose it.','Show me','Later',()=>{tab=id;for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-selected',x.dataset.tab===id);built=''})}}if(!show&&tab===id){tab='work';document.querySelector('[data-tab="work"]').setAttribute('aria-selected',true);built=''}}
  guideRender();sealRender();
  const j=rec(S.job),s=rec(S.skill);
  setT('nJob',`${ALL[S.job].n}, Lv ${j.l}${rite('coven')&&S.job2&&S.job2!==S.job&&open(ALL[S.job2])?` + ${ALL[S.job2].n}`:''}`);setW($('nJobBar'),(j.x/need(j.l)*100)+'%');
  setT('nSkill',`${ALL[S.skill].n}, Lv ${s.l}`);setW($('nSkillBar'),(s.x/need(s.l)*100)+'%');
  setD(document.documentElement.dataset,'realm',S.realm);
  {const sp=spires();setHd('floorRow',!sp);if(sp)setT('nFloor',`Floor ${floorNo()}, learning +${floorNo()*10}% (next floor at ${ALL[S.vowed||S.skill].n} ${(floorNo()+1)*8})`);}
  {const v=S.realm==='vale';setHd('clockRow',!v);if(v)setT('nClock',S.vmode!=='work'&&S.still>0?`Stopped while you study (${(S.still/365).toFixed(1)} years of stillness left)`:'Running while you work');}
  setT('nLodge',spires()?'A cell in the spire wall':S.realm==='masks'?'No roof. The Bazaar never sleeps':LODGE[S.lodge].n);
  /* one row per challenge under way, each with the same Abandon (Leave for a plane) */
  setH('chalRows',Object.entries(CHALS).map(([k,c])=>{const id=c.on();if(!id)return '';const met=!!(c.done&&c.done()),v=k==='vigil'?VIGILS.find(x=>x.id===id):null;
    return `<div class="row"><span>${c.w}</span><div class="vrow"><b${v?` title="${v.r} Goal: ${v.g}"`:''}>${c.n(id)}${k==='ordeal'?`, tier ${S.ordTierNow||1}`:''}${met?', goal reached':''}</b>${canRestart()&&!met?`<button class="btn q sm" data-chalquit="${k}">${k==='plane'?'Leave':'Abandon'}</button>`:''}</div></div>`}).join(''));
  {const td=tide();setHd('tideRow',!td);if(td){const left=5-((age()-START_AGE)%5);setT('nTide',`${td==='low'?'Low tide: skills learn ×3':'High tide: wages ×3'} (${S.realm==='ashen'?'turns':'ends'} in ${left<1?'under a year':Math.ceil(left)+(Math.ceil(left)===1?' year':' years')})`)}}
  setT('lifeLine',`${S.cycle>1||S.beyond?`${realm().n}.`:''}${moon()?' A Blood Moon life: all learning and wages ×3.':''}${S.ordeal?` Under the ${ORDEALS.find(o=>o.id===S.ordeal).n}.`:''}${trialNow()?` Undertaking ${trialNow().n}.`:''}${S.stageNow?` ${STAGES.find(x=>x.id===S.stageNow).n} holds the work.`:''}${age()<(S.blessTo||0)?' The harvest is blessed.':''}${S.stayLeft>0?' The hour stands still.':''}${S.heresy?` ${HERESIES.find(x=>x.id===S.heresy).n} contests your heavens.`:''} ${S.completed&&S.voided?'The Great Work is finished. The First Sigil burns above the deep, and the soul may live on as long as it likes.':S.voided?'Each life is lent to you by the deep. When the ink closes over the well, it takes the soul back, and it remembers.':divine()?'Each life is one day beneath your own halo. When its light dims, the soul is called back, and it remembers.':cosmic()?'Each life is one turn of a world around its star. When the orbit closes, the soul is called back, and it remembers.':'Each life is a sigil drawn in witchfire. When its last line burns out, the soul is called back into flesh, and it remembers.'}`);
  {const a=ascP(),va=voidP(),vd=!!S.voided&&!S.voidPending&&!(va!=null&&va<.5),dv=!vd&&divine()&&!S.ascendPending&&!(a!=null&&a<.45),r=document.documentElement.dataset;
   setD(r,'void',vd?'1':null);setD(r,'divine',dv?'1':null);setD(r,'cosmic',cosmic()&&!dv&&!vd?'1':null);}
  for(const b of document.querySelectorAll('[data-speed]'))b.classList.toggle('q',S.paused||+b.dataset.speed!==S.speed);
  const pb=$('pauseBtn');setT('pauseBtn',S.paused?'Resume':'Pause');pb.classList.toggle('q',!S.paused);setA('pauseBtn','aria-pressed',String(!!S.paused));
  setT('pause',S.paused?(S.voided?'Time is still. Even the deep waits.':divine()?'Time is still. Even the gods wait.':cosmic()?'Time is still. The heavens stop turning.':'Time is still. The sigil stops burning.'):owed>TPS*60?`Catching up on time away: ${Math.ceil(owed*quick()/365)} years to go.`:'');svg.classList.toggle('still',!!S.paused);
  {const n=performance.now(),busy=sigilBusy();if(n-candleT>=(busy?(S.voided||divine()||cosmic()?50:33):S.paused?500:100)||built!==candleK){candleT=n;candleK=built;drawCandle()}}
}

document.addEventListener('click',e=>{holding=false;bump();
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='askOk'){const f=askFn;closeAsk();if(f)f();built='';render();save();return}
  if(t.id==='askNo'){closeAsk();return}
  if(t.id==='endOk'){S.endModal=false;S.endAt=0;save();drawEnding();built='';render();return}
  const d=t.dataset;
  if(d.seal){sealAsk(d.seal);return}
  if(d.codex){codexSel=d.codex;S.codexSeen=S.codexSeen||{};S.codexSeen[d.codex]=1}
  if(d.tab){tab=d.tab;for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',b===t);t.classList.remove('fadein')}
  else if(d.hintx){const s=guideStep();if(s)gDone(s.id)}
  else if(d.sigilok)gDone('sigil');
  else if(d.pick)pick2=d.pick==='2';
  else if(d.job&&!S.dead&&!(S.vowJob&&!pick2)){if(pick2&&rite('coven')){S.job2=S.job2===d.job||d.job===S.job?'':d.job}else{if(d.job===S.job2)S.job2=S.job;S.job=d.job}}
  else if(d.skill&&!S.dead&&!(spires()&&S.vowed))S.skill=d.skill;
  else if(d.vmode)S.vmode=d.vmode;
  else if(d.mark){const m=S.marked||(S.marked=[]);const i=m.indexOf(d.mark);if(i<0)m.push(d.mark);else m.splice(i,1);autoPick()}
  else if(d.bargain)strike(d.bargain,false);
  else if(d.bargaincoin)strike(d.bargaincoin,true);
  else if(d.rank){const id=d.rank;if(rankOk(id)){S.coins-=rankCost(id);S.guild=S.guild||{};S.guild[id]=grankRaw(id)+1;note(`${ALL[id].n}: ${RANKS[grankRaw(id)-1][0]} of the guild.`)}}
  else if(d.temper){const id=d.temper,t=S.temper=S.temper||[];if(t.includes(id))t.splice(t.indexOf(id),1);else if(t.length<temperSlots()&&S.coins>=temperCost(id)){S.coins-=temperCost(id);t.push(id)}}
  else if(d.society){const id=d.society,t=S.society=S.society||[];if(t.includes(id))t.splice(t.indexOf(id),1);else if(t.length<MAX_SOC&&(S.secrets||0)>=1&&grankRaw(id)>=2){S.secrets-=1;t.push(id)}}
  else if(d.trade){S.trade=S.trade===d.trade?null:d.trade}
  else if(d.deed&&!S.dead&&lodgeOk()){const i=+d.deed,o=owns(i),c=o?workCost(i):deedCost(i);if(S.coins>=c){S.coins-=c;S.deeds=S.deeds||{};S.deeds[deedKey(i)]=o?deedW(i)+1:0;note(o?`${LODGE[i].n}: ${WORKS[deedW(i)-1]}.`:`The deed to ${LODGE[i].n.toLowerCase()} is yours.`)}}
  else if(d.hstone&&!S.dead){const i=+d.hstone;S.hearthAt=S.hearthAt||{};if(S.hearthAt[S.realm]!==i&&owns(i)&&S.coins>=HEARTHSTONE){S.coins-=HEARTHSTONE;S.hearthAt[S.realm]=i}}
  else if(d.endow){const c=templeCost(),f=Math.ceil(c/2),m=(c-f)*1e6;if((S.faith||0)>=f&&S.coins>=m&&Object.keys(S.deeds||{}).length){S.faith-=f;S.coins-=m;S.temples=S.temples||{};S.temples[d.endow]=(S.temples[d.endow]||0)+1}}
  else if(d.lodge&&!S.dead&&S.realm!=='masks'&&!spires()&&!vow('gutter')){const i=+d.lodge;if(i===0||owns(i)||S.coins>=rent(i)*30||i<S.lodge)S.lodge=i;}
  else if(d.up){const u=UPS.find(x=>x.id===d.up),c=upCost(u);if(upOpen(u)&&S.ash>=c){S.ash-=c;S.up[u.id]=up(u.id)+1;note(`Performed ${u.n}, rank ${S.up[u.id]}.`)}}
  else if(d.speed){S.speed=+d.speed;S.paused=false}
  else if(d.autojob){S.autoJob=S.autoJob===false;if(S.autoJob){S.climb=true;autoPick()}}
  else if(d.autohome){S.autoHome=S.autoHome===false;if(S.autoHome)autoPick()}
  else if(d.set)return settingsAction(d.set);
  else if(d.sel)treeSel=d.sel;
  else if(d.rite){const r=RITES.find(x=>x.id===d.rite);if(r&&riteOpen(r)&&S.ash>=r.c){S.ash-=r.c;S.rites[r.id]=1;note(`Performed ${r.n}.`)}}
  else if(d.firsttide)S.firstTide=d.firsttide;
  else if(t.id==='pauseBtn')S.paused=!S.paused;
  else if(d.offer){let n=0;while(makeOffer()){n++;if(d.offer==='1')break}if(n)note(`Burned ${n} offering${n>1?'s':''} on the altar. Ash at death +${Math.round(offerBonus()*100)}%.`)}
  else if(t.id==='reborn')return reborn();
  else if(t.id==='trans')return confirmReset('cross',true,transmigrate);
  else if(t.id==='unbindNow')return confirmReset('unbind',true,unbind);
  else if(t.id==='consNow')return confirmReset('cons',true,consecrate);
  else if(t.id==='augNow')return confirmReset('aug',true,augur);
  else if(t.id==='gwNow')return confirmReset('gw',true,greatWork);
  else if(d.gwnext){if(S.gwNext)S.gwNext=false;else return confirmReset('gw',false,()=>{S.gwNext=true})}
  else if(d.opus){S.opusNext=S.opusNext===false}
  else if(d.tm){const x=TRANS.find(t=>t.id===d.tm);if(x&&canMake(x)){S.quint-=x.c;for(const[k,v]of Object.entries(x.r))RES[k][2](v);S.trans=S.trans||{};S.trans[x.id]=1;note(`Transmuted: ${x.n}.`)}}
  else if(d.first){if(!S.completed&&(S.quint||0)>=FIRST_COST&&TRANS.every(t=>tm(t.id)))return ask('Draw the First Sigil?','This ends the game. The soul draws the sigil it was given in its first life, anew, out of the deep, and the Great Work is finished.','Your save stays open afterwards, and you can keep playing. Restart opens in Settings.','Draw it','Not yet',()=>{S.quint-=FIRST_COST;S.endAt=Date.now();S.endModal=true;finishGame()})}
  else if(d.apoat)S.apoAt=Math.max(1,Math.min(99,(S.apoAt||3)+ +d.apoat));
  else if(d.autoapo)S.autoApo=S.autoApo===false;
  else if(t.id==='apoNow')return confirmReset('apo',true,apotheosize);
  else if(d.aponext){if(S.apoNext)S.apoNext=false;else return confirmReset('apo',false,()=>{S.apoNext=true})}
  else if(d.dom){S.domainNext=d.dom;if(S.domain2Next===d.dom)S.domain2Next=null}
  else if(d.dom2)S.domain2Next=S.domain2Next===d.dom2?null:d.dom2;
  else if(d.cast){cast(d.cast)}
  else if(d.temple){const c=templeCost();if((S.faith||0)>=c){S.faith-=c;S.temples=S.temples||{};S.temples[d.temple]=(S.temples[d.temple]||0)+1}}
  else if(d.litany){if(!S.litany&&(S.faith||0)>=LITANY_COST){S.faith-=LITANY_COST;S.litany=1;S.litOn={}}}
  else if(d.liton){S.litOn=S.litOn||{};S.litOn[d.liton]=!S.litOn[d.liton]}
  else if(d.heresy){S.heresyNext=S.heresyNext===d.heresy?null:d.heresy}
  else if(d.throne){const th=THRONES.find(x=>x.id===d.throne);if(th&&!throne(th.id)&&(!th.req||throne(th.req))&&(S.ichor||0)>=th.c){S.ichor-=th.c;S.thrones=S.thrones||{};S.thrones[th.id]=1;S.thronePlan=[...new Set([...(S.thronePlan||[]),th.id])];if(th.id==='firmament'){orr();if(S.orrPlan)S.orrPlan=fitOrr(S.orrPlan,5)}note(`Took the ${th.n}.`)}}
  else if(d.augat)S.augAt=Math.max(1,Math.min(99,(S.augAt||3)+ +d.augat));
  else if(d.autoaug)S.autoAug=S.autoAug===false;
  else if(d.augnext){if(S.augNext)S.augNext=false;else return confirmReset('aug',false,()=>{S.augNext=true})}
  else if(d.okind)okind=d.okind;
  else if(d.grimch)grimCh=d.grimch;
  else if(d.trialsel){trialSel=d.trialsel;tkind=null}
  else if(d.tkind)tkind=d.tkind;
  else if(d.tcell!=null&&d.tcell!==undefined&&d.tcell!==''){const t=TRIALS.find(x=>x.id===trialSel),l=trialLay(t),i=+d.tcell;if(!(i in t.fix)&&i!==4){if(l[i])l[i]=null;else if(tkind&&trialLeft(t,tkind)>0)l[i]=tkind}}
  else if(d.trialnext){const t=TRIALS.find(x=>x.id===d.trialnext);S.trialNext=S.trialNext===t.id?null:t.id;if(S.trialNext)note(`${t.n} will hold the sky next life.`)}
  else if(d.orbity){S.orbitY=+d.orbity}
  else if(d.cell!=null&&d.cell!==undefined&&d.cell!==''){const n=ON(),i=homeIdx(+d.cell,n,stepAt(age())),o=orr();if(i<0)return;if(o[i])o[i]=null;else if(o.filter(Boolean).length<(S.omens||0))o[i]=okind;S.orrPlan=[...o]}
  else if(d.consat)S.consAt=Math.max(1,Math.min(99,(S.consAt||3)+ +d.consat));
  else if(d.autocons)S.autoCons=S.autoCons===false;
  else if(d.consnext){if(S.consNext)S.consNext=false;else return confirmReset('cons',false,()=>{S.consNext=true})}
  else if(d.gift){const g=GIFTS.find(x=>x.id===d.gift);if(g&&(S.blood||0)>=g.c&&giftsHeld()<slots()&&(g.stack||!gift(g.id))){S.blood-=g.c;S.gifts=S.gifts||{};S.gifts[g.id]=gift(g.id)+1;S.giftPlan={...S.gifts};note(`Took ${g.n} into the blood.`)}}
  else if(d.release){S.gifts[d.release]--;if(!S.gifts[d.release])delete S.gifts[d.release];note(`Let ${GIFTS.find(x=>x.id===d.release).n} fade from the blood.`)}
  else if(d.relic)S.relic=S.relic===d.relic?null:d.relic;
  else if(d.unbat)S.unbAt=Math.max(1,Math.min(99,(S.unbAt||3)+ +d.unbat));
  else if(d.autounb)S.autoUnb=S.autoUnb===false;
  else if(d.cov){const c=COVS.find(x=>x.id===d.cov);if(c&&!learned(c.id)&&(S.secrets||0)>=c.c){S.secrets-=c.c;S.covs=S.covs||{};S.covs[c.id]=1;S.sworn=S.sworn||[];S.swornNext=S.swornNext||[...S.sworn];if(S.sworn.length<covSlots()&&!S.sworn.includes(c.id)){S.sworn.push(c.id);if(!S.swornNext.includes(c.id))S.swornNext.push(c.id)}note(`Learned the ${c.n}.${cov(c.id)?' It is sworn at once.':' Swear it at your next unbinding.'}`)}}
  else if(d.swear){const n=S.swornNext||(S.swornNext=[...(S.sworn||[])]),i=n.indexOf(d.swear);if(i>=0)n.splice(i,1);else if(n.length<covSlots())n.push(d.swear);S.sworn=S.sworn||[];if(i<0&&S.sworn.length<covSlots()&&!S.sworn.includes(d.swear))S.sworn.push(d.swear)}
  else if(d.ordnext)S.ordealNext=S.ordealNext===d.ordnext?null:d.ordnext;
  else if(d.ordquit){note(`Abandoned the ${ORDEALS.find(o=>o.id===S.ordeal).n}.`);S.ordeal=null}
  else if(d.unbnext){if(S.unbindNext)S.unbindNext=false;else return confirmReset('unbind',false,()=>{S.unbindNext=true})}
  else if(d.veilat)S.veilAt=Math.max(1,Math.min(99,(S.veilAt||3)+ +d.veilat));
  else if(d.autoveil)S.autoVeil=S.autoVeil===false;
  else if(d.next){S.nextRealm=d.next;showDeath();return}
  else if(d.carry){const c=S.carryNext||(S.carryNext=[...(S.carry||[])]);const i=c.indexOf(d.carry);if(i>=0)c.splice(i,1);else if(c.length<carryN())c.push(d.carry);if(!S.carry||!S.carry.length)S.carry=[...c]}
  else if(d.heir!=null&&d.heir!==undefined&&d.heir!==''&&S.heirs){S.heirPick=+d.heir;if(S.dead){showDeath();save();return}}
  else if(d.cradle){if(!S.cradle&&(S.blood||0)>=1){S.blood-=1;S.cradle=true;note('Bought the Ritual of the Cradle.')}}
  else if(d.fav)S.favTrait=S.favTrait===d.fav?null:d.fav;
  else if(d.curse){if(!S.curse&&bl()&&!broken(d.curse)&&!S.curseLine){S.curse=d.curse;S.curseGen=0;S.curseLine=true;note(`The House of ${S.house||'Vey'} takes on the curse of ${CURSES.find(x=>x.id===d.curse).n}.`)}}
  else if(d.drite){S.deathRite=d.drite;S.bierRite=null;bump();if(S.dead){showDeath();save();return}}
  else if(d.chalquit){const k=d.chalquit,c=CHALS[k],id=c&&c.on();if(id){const pl=k==='plane';ask(pl?`Leave ${c.n(id).replace(/^The /,'the ')}?`:`Abandon ${c.n(id)}?`,pl?'This life starts again from birth on the Mortal Plane. Everything earned since it began is lost; ash already banked this cycle stays.':`It ends now, and this life starts again from birth without it. Everything earned since this life began is lost, so nothing carries over from this attempt.`,'',pl?'Leave and restart':'Abandon and restart',pl?'Stay':'Keep going',()=>{abandonChal(k);save();render()})}}
  else if(d.chalgo){const[k,id]=d.chalgo.split(':'),c=CHALS[k],cur=c.on(),pl=k==='plane';
    const info=k==='vigil'?(v=>`${v.r} Goal: ${v.g}`)(VIGILS.find(x=>x.id===id)):k==='plane'?REALMS.find(x=>x.id===id).r:k==='ordeal'?(o=>`${o.r} Goal: ${o.g[Math.min(2,ordEverT(id))]}`)(ORDEALS.find(x=>x.id===id)):k==='curse'?CURSES.find(x=>x.id===id).r:k==='trial'?`Goal: ${TRIALS.find(x=>x.id===id).goal}`:k==='heresy'?(h=>`${h.r} Beat it by ascending with at least ${h.g} Ichor from Omens drawn under it.`)(HERESIES.find(x=>x.id===id)):STAGES.find(x=>x.id===id).r;
    ask(pl?`Enter ${c.n(id).replace(/^The /,'the ')}?`:`Begin ${c.n(id)}?`,`This life starts again from birth ${pl?'there':'under it'}, and everything earned since it began is lost.${pl?' Ash already banked this cycle stays.':''} ${info}`,cur&&!pl?`${c.n(cur)} ends without its reward.`:'You can abandon it later from the life panel.',pl?'Enter from birth':'Begin from birth','Not now',()=>{beginChal(k,id);save();render()})}
  else if(t.closest&&t.closest('#ashStat')){const L=curList();if(L.length>1){const i=Math.max(0,L.findIndex(c=>c.id===S.curPick));S.curPick=L[(i+1)%L.length].id;save()}}
  else if(d.vigil){S.vigilNext=S.vigilNext===d.vigil?null:d.vigil}
  else if(d.loom){const l=LOOM.find(x=>x.id===d.loom),c=weaveCost(l);if(S.threads>=c&&!S.loom[d.loom]){S.threads-=c;S.loom[d.loom]=1;if(l.f)S[l.f]=true;note(`Inscribed ${LOOM.find(l=>l.id===d.loom).n} in the Grimoire.`);S.climb=true;autoPick()}}
  else if(d.flag){S[d.flag]=S[d.flag]===false;S.climb=true;autoPick()}
  else if(d.tnext)S.transNext=!S.transNext;
  else return;
  built='';render();save();
});

