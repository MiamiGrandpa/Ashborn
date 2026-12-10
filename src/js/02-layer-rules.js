/* time bends to the soul: Star Trials, the rank of your Domain, the Lord of Hours and the Great Work speed every life */
const godSpeed=memo(()=>1.15**Object.keys(S.trials||{}).length*(isGod(S.domain)?1.25**Math.min(4,drank(S.domain)):1)*(S.voided?2+.5*stagesDone():1)*(age()<(S.lordTo||0)?5:1));
const omenKinds=()=>OMENS.filter(o=>o.id!=='lantern'||trialDone('dusk'));
const trialLay=t=>{S.trialLays=S.trialLays||{};let l=S.trialLays[t.id];if(!l||l.length!==9){l=Array(9).fill(null);S.trialLays[t.id]=l}for(const[i,k]of Object.entries(t.fix))l[i]=k;return l};
const trialLeft=(t,k)=>(t.give[k]||0)-trialLay(t).filter((x,i)=>x===k&&!(i in t.fix)).length;
const ON=()=>throne('firmament')?5:3;
const mkLines=n=>{const L=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const r2=r+2*dr,c2=c+2*dc;if(r2<n&&c2>=0&&c2<n)L.push([0,1,2].map(k=>(r+k*dr)*n+c+k*dc))}return L};
const LINES3=mkLines(3),LINES5=mkLines(5),lines=()=>ON()===5?LINES5:LINES3;
/* a 3x3 layout moves to the middle of a 5x5 Orrery */
const fitOrr=(old,n)=>{const o=Array(n*n).fill(null);if(!old)return o;if(old.length===n*n)return old.slice();if(old.length===9&&n===5)old.forEach((k,i)=>{o[(Math.floor(i/3)+1)*5+i%3+1]=k});return o};
const orr=()=>{const n=ON();if(!S.orrery||S.orrery.length!==n*n)S.orrery=fitOrr(S.orrery,n);const c=(n*n-1)/2;if(S.orrery[c]){const k=S.orrery[c];S.orrery[c]=null;const e=S.orrery.findIndex((x,i)=>!x&&i!==c);if(e>=0)S.orrery[e]=k}return S.orrery};
/* the sky turns: the centre is the star; the inner ring turns one step each turn of the sky, the outer ring (5 x 5) the other way */
const RINGS={3:[[0,1,2,5,8,7,6,3]],5:[[6,7,8,13,18,17,16,11],[0,1,2,3,4,9,14,19,24,23,22,21,20,15,10,5]]};
const orbitY=()=>S.orbitY||10;
const stepAt=a=>Math.max(0,Math.floor((a-START_AGE)/orbitY()));
const skyOf=(home,step)=>{const n=home.length===25?5:3,out=Array(n*n).fill(null);RINGS[n].forEach((ring,ri)=>{const d=ri?-step:step,L=ring.length;ring.forEach((c,j)=>{out[ring[(((j+d)%L)+L)%L]]=home[c]})});return out};
const homeIdx=(i,n,step)=>{for(const[ri,ring]of RINGS[n].entries()){const j=ring.indexOf(i);if(j>=0){const d=ri?-step:step,L=ring.length;return ring[(((j-d)%L)+L)%L]}}return -1};
const litIn=(s,k)=>(s.length===25?LINES5:LINES3).some(l=>l.every(i=>s[i]===k));
const litSetC=new WeakMap();
const litSet=s=>{let v=litSetC.get(s);if(!v){v=new Set(OMENS.map(o=>o.id).filter(k=>litIn(s,k)));litSetC.set(s,v)}return v};
const trialNow=()=>S.trialNow?TRIALS.find(t=>t.id===S.trialNow):null;
let skyC={k:''};
const sky=memo(()=>{const t=trialNow(),o=t?trialLay(t):orr(),st=stepAt(age()),k=st+'|'+o.join();if(skyC.k!==k)skyC={k,v:skyOf(o,st)};return skyC.v});
/* which Conjunctions are lit at each turn of a life with this sky */
const calendar=(home,upTo)=>{const L=[];for(let s=0;s<=stepAt(upTo);s++)L.push(litSet(skyOf(home,s)));return L};
const DOMAINS=[
 {id:'forge',n:'Domain of the Forge',s:'Furnace and Pyre wages'},
 {id:'road',n:'Domain of the Road',s:'Crossroads and Mask wages, and all job learning'},
 {id:'grave',n:'Domain of the Grave',s:'Ash from every life'},
 {id:'hours',n:'Domain of Hours',s:'All learning, and aging slows by half as much'},
 {id:'stars',n:'Domain of the Stars',s:'Omens from every reading of the stars'}];
const THRONES=[
 {id:'hearth',n:'Throne of Hearth-Light',c:2,d:'Every life starts in the room above the chandlery, rent free, wherever there is lodging.'},
 {id:'remember',n:'Throne of Remembrance',c:4,d:'Echoes are never lost: not when you cross, unbind, consecrate, read the stars or ascend.'},
 {id:'firmament',n:'Throne of the Firmament',c:6,d:'The Orrery grows to 5 × 5: two rings that turn opposite ways around the star, and any three of a kind in a line align.'},
 {id:'sanctum',n:'Throne of the Sanctum',c:8,d:'A sanctum rises in your name: the Sanctum path opens on the Mortal Plane, with its own skill, Grace.'},
 {id:'twin',n:'Throne of Twin Crowns',c:12,d:'Hold two Domains at once, each worshipped in full.'},
 {id:'vessel',n:'Throne of the Divine Vessel',c:3,d:'Mortal limits fall away: every life starts with 150 years instead of 70.'},
 {id:'vessel2',n:'Throne of the Undying Vessel',c:10,req:'vessel',d:'Every life starts with 300 years.'}];
const APO_OMENS=32,GW_ICHOR=22;
const MIRACLES=[
 {id:'harvest',n:'Bless the Harvest',c:10,cd:600,d:'All wages ×5 for the next 10 years of this life.'},
 {id:'stay',n:'Stay the Hour',c:30,cd:1200,d:'You do not age for the next 5 years of time; you go on working and learning.'},
 {id:'kindle',n:'Kindle the Pyres',c:25,cd:900,d:'This life gives ×3 ash.'},
 {id:'lord',n:'Lord of Hours',c:40,cd:1800,d:'Time runs ×5 faster for the next 10 years of this life.'},
 {id:'saint',n:'Raise a Saint',c:20,cd:900,d:'The next heir of your bloodline is born with one more trait. Only while a bloodline lives.'}];
const HERESIES=[
 {id:'hollow',n:'The Hollow God',r:'Worship rises only half as high.',g:4,p:'Faith ×1.5.'},
 {id:'iron',n:'The Iron God',r:'The Domain of the Grave is forbidden: as its god you get no Worship.',g:3,p:'Ash ×2 from every life.'},
 {id:'thief',n:'The Thief of Hours',r:'Every Miracle costs twice the Faith.',g:3,p:'Miracles return 30% sooner.'},
 {id:'silent',n:'The Silent God',r:'No Faith comes to you at all.',g:4,p:'One more Temple in every Domain.'}];
const LITANY_COST=200;
const heresy=id=>S.heresy===id;
const lesser=id=>!!(S.lesser&&S.lesser[id]);
const TRANS=[
 {id:'calcined',r:{ichor:1},n:'Calcined Ash',c:1,d:'Ash grows faster with your levels: its power rises from 2 to 2.2.'},
 {id:'sharpened',r:{omens:2},n:'Sharpened Sigils',c:1,d:'Sigils grow faster with ash: the square root becomes a power of 0.6.'},
 {id:'deeper',r:{blood:3},n:'Deeper Secrets',c:2,d:'Secrets come every time sigils grow by half, not only when they double.'},
 {id:'thicker',r:{omens:3},n:'Thicker Blood',c:2,d:'Bloodmarks grow faster with Secrets: their power rises from 0.75 to 0.85.'},
 {id:'nearer',r:{omens:4},n:'Nearer Omens',c:3,d:'Each doubling of Bloodmarks draws two Omens instead of one.'},
 {id:'swifter',r:{ichor:3},n:'Swifter Worship',c:3,d:'Worship grows 25% faster, and can rise half as high again.'}];
const FIRST_COST=4;
const stageIchor=()=>14+7*Object.keys(S.stages||{}).length;
const qx=()=>1+.1*(S.quint||0);
const RES={ichor:['Ichor',()=>S.ichor||0,v=>{S.ichor-=v}],omens:['Omens',()=>S.omens||0,v=>{S.omens-=v;const o=orr();for(let i=o.length-1;i>=0&&o.filter(Boolean).length>S.omens;i--)if(o[i])o[i]=null;S.orrPlan=[...o]}],blood:['Bloodmarks',()=>S.blood||0,v=>{S.blood-=v}],faith:['Faith',()=>Math.floor(S.faith||0),v=>{S.faith-=v}]};
const recipe=t=>[`${t.c} Quintessence`,...Object.entries(t.r).map(([k,v])=>`${v} ${RES[k][0]}`)].join(' + ');
const canMake=t=>!tm(t.id)&&(S.quint||0)>=t.c&&Object.entries(t.r).every(([k,v])=>RES[k][1]()>=v);
const stagesDone=()=>Object.keys(S.stages||{}).length;
const STAGES=[
 {id:'black',n:'Before Memory',r:'No echoes: nothing learned in past lives speeds the next one.'},
 {id:'white',n:'Before the Worlds',r:'One Plane only: every crossing returns to the Mortal Plane, and Unbinding asks for four crossings there instead of four mastered worlds.'},
 {id:'yellow',n:'Before the Word',r:'All layer Rituals and the Litany sleep. Finishing it brings Aurification: wages ×100.'},
 {id:'red',n:'Before Light',r:'All three at once. Finishing it draws the First Sigil and ends the game.'}];
const stageDone=id=>!!(S.stages&&S.stages[id]);
const nextStage=()=>STAGES.find(s=>!stageDone(s.id));
const stageOk=s=>s&&(s.id!=='red'||TRANS.every(t=>tm(t.id)));
const opusRule=id=>S.stageNow===id||(S.stageNow==='red'&&id!=='red');
const rit=()=>!opusRule('yellow');
const tm=id=>!!(S.trans&&S.trans[id]);
const ichorWork=()=>S.ichorWork!=null?S.ichorWork:(S.ichorEver||0);
const quintFor=()=>ichorWork();
const gwOpen=()=>(S.ichorEver||0)>=GW_ICHOR&&quintFor()>=1;
const throne=id=>!!(S.thrones&&S.thrones[id]);
const divine=()=>!!S.divine;
const omensApo=()=>S.omensApo!=null?S.omensApo:(S.omensEver||0);
const ichorFor=()=>Math.floor(2*Math.sqrt(omensApo()));
// Ichor counted only from the Omens drawn since a Heresy or Opus Stage began (one begun mid-way starts from nothing)
const ichorSince=b=>Math.floor(2*Math.sqrt(Math.max(0,omensApo()-(b||0))));
const herIchor=()=>ichorSince(S.her0),stageIchorNow=()=>ichorSince(S.stg0);
const apoOpen=()=>(S.omensEver||0)>=APO_OMENS&&ichorFor()>=1;
const drank=id=>(S.dranks&&S.dranks[id])||0;
const isGod=id=>!!id&&!(S.heresy==='iron'&&id==='grave')&&(S.domain===id||(throne('twin')&&S.domain2===id));
const worship=id=>patron(id)+(isGod(id)?Math.min(.1*(tm('swifter')?1.25:1)*(S.worT||0)/3600,.5*(tm('swifter')?1.5:1)*drank(id)*(heresy('hollow')?.5:1)):0);
const temples=id=>((S.temples&&S.temples[id])||0)+(lesser('silent')?1:0);
const templeCost=()=>Math.ceil(50*2**Object.values(S.temples||{}).reduce((a,b)=>a+b,0));
const faithRate=()=>heresy('silent')||!S.domain?0:60*(1+[S.domain,throne('twin')?S.domain2:null].filter(Boolean).reduce((a,d)=>a+temples(d),0))*(1+worship(S.domain)+worship(S.domain2))*(lesser('hollow')?1.5:1);
const mirCost=m=>m.c*(heresy('thief')?2:1);
const mirLeft=m=>Math.max(0,((S.mirCd&&S.mirCd[m.id])||0)-(S.holyT||0));
const mirOk=m=>!S.dead&&!mirLeft(m)&&(S.faith||0)>=mirCost(m)&&(m.id!=='saint'||(bl()&&!S.saint));
function cast(id){const m=MIRACLES.find(x=>x.id===id);if(!m||!mirOk(m))return false;S.faith-=mirCost(m);S.mirCd=S.mirCd||{};S.mirCd[id]=(S.holyT||0)+m.cd*(lesser('thief')?.7:1);
  if(id==='harvest')S.blessTo=age()+10;if(id==='stay')S.stayLeft=5*365;if(id==='saint')S.saint=1;if(id==='kindle')S.kindled=1;if(id==='lord')S.lordTo=age()+10;stAdd('miracles');return true}
const wsh=id=>1+worship(id);
const omenN=memoId(k=>sky().filter(x=>x===k).length);
let conjC={s:null,m:{}};
const conj=k=>{const s=sky();if(conjC.s!==s)conjC={s,m:{}};return conjC.m[k]??=litIn(s,k)};
const cosmic=()=>!!S.augured;
const AUG_BLOOD=7;
const augOpen=()=>(S.bloodEver||0)>=AUG_BLOOD&&omensFor()>=1;
const omensFor=()=>{const b=S.bloodAug||0,base=(b>=1?Math.floor(Math.log2(b))*(tm('nearer')?2:1):0)+Math.floor((S.genMax||0)/20);return base>=1?Math.floor((base+(trialDone('fires')?1:0)+(trialDone('twin')?1:0))*wsh('stars')):0};
const TRAITS=[
 {id:'quick',n:'Quick Hands',d:k=>`job learning +${8*k}%`},
 {id:'bright',n:'Bright Mind',d:k=>`skill learning +${8*k}%`},
 {id:'hearth',n:'Hearth-Born',d:k=>`wages +${10*k}%`},
 {id:'ashen',n:'Ash-Marked',d:k=>`ash +${8*k}%`},
 {id:'keen',n:'Keen Memory',d:k=>`echoes +${8*k}%`}];
const CURSES=[
 {id:'breath',n:'Short Breath',r:'Every life in the line is 10% shorter.',b:'Broken: +5 years of life on every life, forever.'},
 {id:'luck',n:'Bad Luck',r:'Each child carries only one trait.',b:'Broken: each child carries three traits, forever.'},
 {id:'debt',n:'Debtor’s Blood',r:'All wages ×0.75.',b:'Broken: all wages ×1.15, forever.'}];
const CURSE_GENS=12;
const NAMES=['Maren','Ivo','Sabeth','Corin','Ysolde','Tam','Edda','Rhun','Liesel','Oskar','Wenna','Brannoc','Isaut','Pell','Hester','Aurel','Morwen','Jory','Signe','Cael','Ottilie','Dunstan','Nell','Ansel','Briar','Fenn','Odile','Rowan','Talwyn','Ulric'];
const HOUSES=['Vey','Ashgrove','Morrow','Candlefield','Thorne','Wick','Hallow','Greaves','Marrowby','Sallow'];
const bl=()=>(S.consAug||0)>0;
const lineT=id=>(S.line&&S.line[id])||0;
const curse=id=>S.curse===id;
const broken=id=>!!(S.broken&&S.broken[id]);
function rollHeirs(){let seed=(S.lives*7919+(S.gen||0)*104729)%2147483647||7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const ids=TRAITS.map(t=>t.id),pick=ex=>{const o=ids.filter(x=>!ex.includes(x));return o[Math.floor(rnd()*o.length)]};
  const line=Object.entries(S.line||{}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),n=curse('luck')?1:broken('luck')?3:2;
  rnd();rnd();const out=[],names=[],keys=[];for(let i=0;i<3;i++){let tr,k,tries=0;do{tr=[];if(i<2&&line[i])tr.push(line[i]);while(tr.length<n)tr.push(pick(tr));k=tr.slice().sort().join()}while(keys.includes(k)&&++tries<12);keys.push(k);
    let nm;do nm=NAMES[Math.floor(rnd()*NAMES.length)];while(names.includes(nm));names.push(nm);out.push({name:nm,traits:tr})}return out}
const heirScore=h=>h.traits.reduce((a,t)=>a+(lineT(t)+1)*(t===S.favTrait?10:1),0);
const autoHeir=()=>S.cradle&&S.autoCradle!==false&&S.heirs?S.heirs.reduce((b,h,i)=>heirScore(h)>heirScore(S.heirs[b])?i:b,0):0;
function applyHeir(){if(!S.heirs||!bl())return;const h=S.heirs[Math.min(2,S.heirPick||0)];S.line=Object.fromEntries(h.traits.map(t=>[t,Math.min(5,lineT(t)+1)]));if(S.saint){const t=TRAITS.find(x=>!(x.id in S.line));if(t)S.line[t.id]=1;S.saint=0}S.heirName=h.name;S.heirs=null;S.heirPick=0;
  note(`Born as ${h.name} of the House of ${S.house||'Vey'}: ${h.traits.map(t=>`${TRAITS.find(x=>x.id===t).n} ${lineT(t)}`).join(', ')}.`)}
const gift=id=>(S.gifts&&S.gifts[id])||0;
const slots=()=>2+Math.floor((S.bloodLife||0)/10);
const giftsHeld=()=>Object.values(S.gifts||{}).reduce((a,b)=>a+b,0);
const consOpen=()=>COVS.every(c=>learned(c.id));
const bloodFor=()=>{const b=Math.floor(((S.secEarned||0)/4)**(tm('thicker')?.85:.75));return b>=1?b+(S.curseLine?1:0):0};
const TOPS=['warden','mapper','archivist','speaker','hourthief','broker','voice','hand'];
const cov=id=>learned(id)&&(S.sworn||[]).includes(id);
const ord=id=>S.ordeal===id;
const passed=id=>ordTier(id)>0;
const moon=()=>cov('moon')&&S.lives%4===0;
const unbOpen=()=>(S.sigilsLife||0)>=UNB_SIGILS&&(opusRule('white')?(S.cycle||1)>=5:['ashen','masks','vale','spires'].every(mastered));
const UNB_SIGILS=16;
const secretsFor=(extra=0)=>{const n=(S.unbSigils||0)+extra;return n>=2?Math.floor(2*Math.log(n)/Math.log(tm('deeper')?1.5:2)*qx()):0};
function passOrdeal(id){if(!ord(id))return;const t=S.ordTierNow||ordTry(id),o=ORDEALS.find(x=>x.id===id),first=ordEverT(id)<t;S.ordPassed=S.ordPassed||{};S.ordPassed[id]=Math.max(ordTier(id),t);S.ordEver=S.ordEver||{};S.ordEver[id]=Math.max(ordEverT(id),t);if(first){S.secrets=(S.secrets||0)+t;S.secEarned=(S.secEarned||0)+t;stAdd('ordTiers')}S.ordeal=null;note(`${o.n}, tier ${t}, passed.${first?` ${t} Secret${t>1?'s':''} earned. ${ordGiftText(o,t)} for good${t===3?', and a step toward another Covenant slot':''}.`:''} The restriction lifts.`)}
const ordGoal=(id,t)=>{if(!ord(id))return false;
  if(id==='orphan')return ordAsh()>=[1e4,5e4,2.5e5][t-1];if(id==='ashless')return ordAsh()>=[5e3,2.5e4,1e5][t-1];
  if(id==='silence')return TOPS.some(j=>open(ALL[j])&&lvl(j)>=[0,20,40][t-1]);if(id==='mayfly')return ordLives()>=[50,75,100][t-1];
  if(id==='stranger')return open(ALL.archivist)&&age()<[999,50,35][t-1];if(id==='inverted')return JOBS.some(j=>lvl(j.id)>=[50,65,80][t-1]);return false};
/* An Ordeal counts only what is earned since it began (S.ord0: the cycle's ash, weighted ash and lives at that moment),
   so one begun mid-cycle starts from nothing. */
const ord0=()=>S.ord0||{a:0,w:0,l:0};
const ordAsh=()=>Math.max(0,(S.cycleAsh||0)-ord0().a);
const ordLives=()=>Math.max(0,(S.cycleLives||0)-ord0().l);
const ordSigils=()=>sigFrom(ordAsh(),Math.max(0,cycleW()-ord0().w));
function setOrdeal(id){S.ordeal=id&&ordEverT(id)<3?id:null;S.ordTierNow=S.ordeal?ordTry(S.ordeal):0;S.ord0={a:S.cycleAsh||0,w:cycleW(),l:S.cycleLives||0};if(S.ordeal)note(`${ORDEALS.find(o=>o.id===S.ordeal).n}, tier ${S.ordTierNow}, begins: ${ORDEALS.find(o=>o.id===S.ordeal).r}`)}
