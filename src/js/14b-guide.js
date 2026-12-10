/* ---------- first-hour guidance: new saves only (S.guide false = never, .end = finished, S.guideOff = skipped) ---------- */
const guideOn=()=>!!S.guide&&!S.guide.end&&!S.guideOff;
const gd=id=>!!(S.guide&&S.guide.d&&S.guide.d[id]);
const gDone=id=>{if(S.guide)(S.guide.d||(S.guide.d={}))[id]=1};
const gTab=id=>!!(S.guide&&S.guide.t&&S.guide.t[id]);
const GUIDE_TABS=['study','home','log','stats'];
const firstJob=()=>S.lives===1&&JOBS.find(j=>j.id!==S.job&&open(j)&&!lvl(j.id));
const firstSkill=()=>S.lives===1&&SKILLS.find(k=>k.req&&k.id!==S.skill&&open(k)&&!lvl(k.id));
const bought=()=>Object.keys(S.up).length>0||Object.keys(S.rites).length>0;
const canTree=()=>UPS.some(u=>upOpen(u)&&S.ash>=upCost(u))||RITES.some(r=>riteOpen(r)&&S.ash>=r.c);
const treeSel_=()=>panel.querySelector('[data-up]:not([disabled]),[data-rite]:not([disabled])')?'#panel [data-up]:not([disabled]),#panel [data-rite]:not([disabled])':'.tn.can';
/* each step: when it may show, what to point at, and when it is done */
const GSTEPS=[
 {id:'work',when:()=>S.lives===1,txt:'You sift ash for coin. Each day of work raises your level, and your wage with it.',done:()=>age()>=14.5},
 {id:'study',when:()=>gTab('study')&&S.lives===1,tab:'study',txt:'Study is open. A skill grows beside your work and makes you better at it.',done:()=>tab==='study'},
 {id:'job',when:()=>gd('study')&&!!firstJob(),tab:'work',sel:()=>`[data-job="${firstJob().id}"]`,txt:'New work has opened. Take it: a new job starts low, but its wage climbs as it levels.',done:()=>S.job!==startJob()||JOBS.some(j=>j.id!==startJob()&&lvl(j.id)>0)},
 {id:'skill',when:()=>gd('study')&&!!firstSkill(),tab:'study',sel:()=>`[data-skill="${firstSkill().id}"]`,txt:'A new skill has opened. Switch whenever you like; nothing learned this life is lost.',done:()=>!!ALL[S.skill].req||SKILLS.some(k=>k.req&&lvl(k.id)>0)},
 {id:'home',when:()=>gTab('home')&&S.lives===1&&S.lodge===0&&S.coins>=rent(1)*30,tab:'home',sel:()=>'[data-lodge="1"]',txt:'You can afford a roof. Better lodging speeds all learning, but rent comes out of each day’s wage.',done:()=>S.lodge>0},
 {id:'altar',when:()=>gTab('shrine')&&S.lives===1&&S.coins>=offerCost(),tab:'soul',sel:()=>'[data-offer="1"]',txt:'Spare coin can burn on the black altar. Each offering adds to the ash you keep when you die.',done:()=>S.offer>0},
 {id:'soul',when:()=>S.lives>1,tab:'soul',sel:treeSel_,txt:'You came back with ash. It buys rites on the Ash Tree that last through every life. Whispering Dead, at its root, comes first.',done:()=>bought()||(tab==='soul'&&!canTree())},
 {id:'echo',when:()=>S.lives>1&&gd('soul'),txt:'Your old levels linger as echoes, so the work comes back faster each life.',done:()=>age()>=22},
 {id:'tree',when:()=>S.lives>1&&canTree(),tab:'soul',sel:treeSel_,txt:'You have ash enough for a rite. Spend it on the Ash Tree, starting at its root.',done:bought}];
const guideStep=()=>{for(const s of GSTEPS){if(gd(s.id))continue;if(s.done()){gDone(s.id);continue}if(s.when())return s}return null};
let glowEl=null,hintNow='';
function setGlow(el){if(glowEl===el)return;if(glowEl)glowEl.classList.remove('glow');glowEl=el;if(el)el.classList.add('glow')}
function guideRender(){
  const tip=$('sigilTip'),hint=$('hint');if(!S.dead)$('reborn').classList.remove('glow');
  if(!guideOn()){setGlow(null);hint.hidden=true;tip.hidden=true;for(const id of GUIDE_TABS)if(id!=='home')document.querySelector(`[data-tab="${id}"]`).hidden=false;return}
  const g=S.guide;g.t=g.t||{};const a=age(),past=S.lives>1;
  if(S.lives===1){const sb=document.querySelector('[data-tab="soul"]');if(!g.t.shrine&&(gd('home')&&S.coins>=offerCost()||a>=22)){g.t.shrine=1;sb.classList.add('fadein')}}
  const rv={study:gd('work')||a>=15,home:past||(gd('study')&&S.coins>=rent(1)*30)||a>=18,log:past||gd('altar')||a>=25,stats:past};
  for(const id of GUIDE_TABS){const b=document.querySelector(`[data-tab="${id}"]`);
    if(rv[id]&&!g.t[id]){g.t[id]=1;b.classList.add('fadein')}
    if(g.t[id]){if(id!=='home')b.hidden=false}else{b.hidden=true;if(tab===id){tab='work';document.querySelector('[data-tab="work"]').setAttribute('aria-selected',true);built=''}}}
  const s=S.dead?null:guideStep();
  if(!s&&gd('echo')&&bought()){g.end=1;setGlow(null);hint.hidden=true;return}
  hint.hidden=!s;if(s&&hintNow!==s.id){hintNow=s.id;$('hintT').textContent=s.txt}
  let el=null;
  if(s&&s.tab){el=tab===s.tab&&s.sel?panel.querySelector(s.sel()):tab!==s.tab?document.querySelector(`[data-tab="${s.tab}"]`):null}
  setGlow(el);
  tip.hidden=!(S.lives===1&&!S.dead&&!gd('sigil')&&a>=15.5);
}
/* the first death reads as a moment, not a rules screen */
function guideDeath(){
  const on=guideOn()&&S.lives===1,row=document.querySelector('#dRite .autorow');
  $('reborn').classList.toggle('glow',on&&!!S.deathRite);if(row)row.classList.toggle('glow',on&&!S.deathRite);
  if(!on)return;
  $('dT').textContent='Your body fails';
  $('dBody').textContent=`At ${Math.floor(age())} the last line of the sigil burns out. Your body fails, but something remains. Choose what to carry forward.`;
}
