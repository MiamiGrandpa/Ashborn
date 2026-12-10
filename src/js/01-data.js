const KEY='ashborn.v1', TPS=20, START_AGE=14;let ready=false,owed=0,owedDone=0;
/* bonus memo: values that only change with the game state (bonuses, lifespan, the sky) are worked out once per epoch.
   The epoch moves on (bump) every frame, every click, at each step of a tick, on every level-up and every note. */
let EP=0;const bump=()=>{EP++};
const memo=f=>{let e=-1,v;return()=>e===EP?v:(e=EP,v=f())};
const memoId=f=>{let e=-1;const m=new Map();return id=>{if(e!==EP){e=EP;m.clear()}if(m.has(id))return m.get(id);const v=f(id);m.set(id,v);return v}};
const JOBS=[
 {id:'kindler',t:'Hearth',n:'Ash Sifter',pay:2},
 {id:'burner',t:'Hearth',n:'Charnel Stoker',pay:7,req:{kindler:15}},
 {id:'lamp',t:'Hearth',n:'Tallow Chandler',pay:24,req:{burner:25,steady:20}},
 {id:'furnace',t:'Hearth',n:'Keeper of the Black Furnace',pay:80,req:{lamp:35,grit:35}},
 {id:'warden',t:'Hearth',n:'Hierophant of Flame',pay:260,req:{furnace:50,grit:60}},
 {id:'runner',t:'Road',n:'Grave Runner',pay:4,req:{steady:10}},
 {id:'carter',t:'Road',n:'Hearse Driver',pay:16,req:{runner:20,grit:15}},
 {id:'clerk',t:'Road',n:'Crossroads Tollkeeper',pay:55,req:{carter:30,tongue:30}},
 {id:'mapper',t:'Road',n:'Cartographer of the Dead Roads',pay:190,req:{clerk:45,tongue:50,memory:25}},
 {id:'acolyte',t:'Rite',n:'Vigil Acolyte',pay:12,req:{stillness:20}},
 {id:'reader',t:'Rite',n:'Tephromancer',pay:60,req:{acolyte:30,stillness:40}},
 {id:'cantor',t:'Rite',n:'Cantor of the Pyre',pay:280,req:{reader:45,memory:50}},
 {id:'archivist',t:'Rite',n:'Keeper of Lives',pay:1100,req:{cantor:50,stillness:75,memory:70}},
 {id:'drift',t:'Pyre',p:'ashen',n:'Driftwood Gatherer',pay:3},
 {id:'pyretend',t:'Pyre',p:'ashen',n:'Pyre-Tender',pay:12,req:{drift:25}},
 {id:'ashread',t:'Pyre',p:'ashen',n:'Ash Reader',pay:55,req:{pyretend:40,stillness:45}},
 {id:'speaker',t:'Pyre',p:'ashen',n:'Speaker at the Tideline',pay:240,req:{ashread:55,memory:60}},
 {id:'clockwright',t:'Clock',p:'vale',n:'Clockwright',pay:3},
 {id:'bellkeeper',t:'Clock',p:'vale',n:'Bell-Keeper',pay:14,req:{clockwright:25}},
 {id:'hourthief',t:'Clock',p:'vale',n:'Hour-Thief',pay:300,req:{bellkeeper:50,stillness:45,memory:45}},
 {id:'pilgrim',t:'Anchor',p:'spires',n:'Pilgrim',pay:6},
 {id:'anchorite',t:'Anchor',p:'spires',n:'Anchorite',pay:40,req:{pilgrim:20,floor:3}},
 {id:'stylite',t:'Anchor',p:'spires',n:'Stylite',pay:220,req:{anchorite:35,floor:6}},
 {id:'voice',t:'Anchor',p:'spires',n:'Voice in the Stone',pay:1600,req:{stylite:50,floor:9}},
 {id:'charm',t:'Mask',p:'masks',n:'Charm Peddler',pay:4},
 {id:'maskmaker',t:'Mask',p:'masks',n:'Mask-Maker',pay:15,req:{charm:25}},
 {id:'collector',t:'Mask',p:'masks',n:'Debt Collector',pay:65,req:{maskmaker:40,tongue:35}},
 {id:'broker',t:'Mask',p:'masks',n:'Soul Broker',pay:280,req:{collector:55,memory:55}},
 {id:'votive',t:'Halo',p:'sanctum',n:'Votive Bearer',pay:40,req:{grace:5}},
 {id:'choir',t:'Halo',p:'sanctum',n:'Choir of the Threshold',pay:220,req:{votive:30,grace:25}},
 {id:'oracle',t:'Halo',p:'sanctum',n:'Oracle of the Sanctum',pay:1200,req:{choir:45,grace:45}},
 {id:'hand',t:'Halo',p:'sanctum',n:'Hand of the God',pay:6000,req:{oracle:55,grace:65,memory:60}}];
const pathOpens=t=>{const j=JOBS.find(x=>x.t===t);if(!j.req)return '';const miss=Object.entries(j.req);return ` Opens at ${miss.map(([k,v])=>ALL[k].n+' '+v).join(' and ')}.`};
const PATH_TAG={Hearth:'Coin ×1.25',Road:'Study ×1.25 while working here',Rite:'Levels count ×1.25 for ash'};
const PATHS={Hearth:['The Furnace',''],Road:['The Crossroads',''],Rite:['The Ossuary',''],Pyre:['The Pyre','Burning what the red tide brings in. The only work on this shore.'],Clock:['The Clocks','Gears, bells and stolen hours. Here the clock only turns while you work.'],Anchor:['The Anchorites','Walled cells cut into the spire. Floors are climbed by skill: your vow in the Spires, your best skill anywhere else.'],Halo:['The Sanctum','Temples raised in your name. Mortals pay well to serve near their god.'],Mask:['The Masks','Every trade here is a face you put on. Masks come off as easily as they go on, and none of them pays rent.']};
const SKILLS=[
 {id:'steady',n:'Sure Hand',d:'+1% job learning per level'},
 {id:'grit',n:'Iron Will',d:'+1% wages per level'},
 {id:'tongue',n:'Bargainer’s Tongue',d:'Lodging costs 1% less per level, compounding',req:{steady:15}},
 {id:'stillness',n:'Trance',d:'+1% skill learning per level',req:{steady:25}},
 {id:'breath',n:'Barrow Breath',d:'+0.5% to wages and to all learning per level',req:{stillness:20}},
 {id:'memory',n:'Anamnesis',d:'Past-life echoes 1% stronger per level',req:{stillness:35,breath:25}},
 {id:'grace',p:'sanctum',n:'Grace',d:'+1% to all learning and wages per level',req:{stillness:10}}];
const LODGE=[
 {n:'A cold gutter',c:0,m:1},{n:'A pallet in the bone loft',c:5,m:1.15},{n:'A room above the chandlery',c:40,m:1.35},
 {n:'A house with salted thresholds',c:300,m:1.7},{n:'A warded manor',c:2500,m:2.2}];
const UPS=[
 {id:'roots',n:'Rite of Roots',d:'+3 years of life, bound to you by the grave soil',b:25,g:1.9},
 {id:'hands',n:'Witchfire Hands',d:'All learning ×1.25',b:15,g:1.55},
 {id:'purse',n:'Tithe of the Buried',d:'All wages ×1.3',b:15,g:1.55},
 {id:'echo',n:'Whispering Dead',d:'+15% to past-life echoes',b:40,g:1.8}];
const DEATH_RITES=[
 {id:'burial',n:'Burial',d:'Laid in the grave soil. In your next life, every echo is 30% stronger.'},
 {id:'pyre',n:'Pyre',d:'Burned to the bone. This life gives 25% more ash.'},
 {id:'offering',n:'Offering',d:'Given to the altar. Your next life starts with coin equal to a tenth of this life’s wages.'}];
const dr=()=>S.bierRite||S.deathRite||'pyre';
const VIGILS=[
 {id:'steadfast',n:'Vigil of the Single Trade',r:'The job you hold at 15 is the only one you may work this life.',g:'Reach level 60 in it.',e:'All job learning ×1.1 forever.'},
 {id:'quiet',n:'Vigil of the Closed Book',r:'No skill can grow after age 30.',g:'Gather 500 ash from this life.',e:'All skill learning ×1.1 forever.'},
 {id:'austere',n:'Vigil of Empty Hands',r:'No offerings on the altar.',g:'Gather 200 ash from this life.',e:'Each offering adds 4.5% ash instead of 4%.'},
 {id:'gutter',n:'Vigil of the Gutter',r:'You may not leave the cold gutter.',g:'Reach level 50 in any job.',e:'The learning bonus of every lodging is 10% stronger.'}];
const vig=id=>!!(S.vigils&&S.vigils[id]);
const vow=id=>S.vigil===id;
const vigilOpen=()=>!!S.vigilSeen||Object.keys(S.rites||{}).length>0;
/* the Beyond opens once all three hold in a life (Chris 2026-12-09): Keeper of Lives, the whole Ash Tree, every Vigil kept */
const treeWhole=()=>UPS.every(u=>(S.up[u.id]||0)>0)&&RITES.every(r=>!!(S.rites||{})[r.id]);
const vigilsAll=()=>VIGILS.every(v=>vig(v.id));
const beyondReady=()=>open(ALL.archivist)&&treeWhole()&&vigilsAll();
const vigilMet=()=>{const v=S.vigil;if(!v)return false;
  if(v==='steadfast')return !!S.vowJob&&lvl(S.vowJob)>=60;if(v==='quiet')return ashFor()>=500;if(v==='austere')return ashFor()>=200;if(v==='gutter')return JOBS.some(j=>lvl(j.id)>=50);return false};
const lodgeM=memo(()=>1+(LODGE[S.lodge].m*(1+.05*(deedW(S.lodge)||0)*(bl()&&lineT('hearth')?2:1))-1)*(vig('gutter')?1.1:1));
const BRANCHES=[['roots','Bone'],['hands','Witchfire'],['purse','Tithe']];
const RITES=[
 {id:'marrow',b:'roots',n:'Marrow Wax',d:'Aging slows 15% after age 50.',c:100},
 {id:'second',b:'roots',req:'marrow',n:'Second Tracing',d:'Once per life, when your sigil would burn out, it is traced again for five more years.',c:400},
 {id:'ossified',b:'roots',req:'second',n:'Ossified Years',d:'+10% lifespan for each Bone rite you hold.',c:1000},
 {id:'whisper',b:'hands',n:'Familiar’s Whisper',d:'Each life, skills start at 5% of their best past level.',c:100},
 {id:'overspill',b:'hands',req:'whisper',n:'Overspill',d:'10% of all learning also flows into your weakest skill.',c:400},
 {id:'thirdeye',b:'hands',req:'overspill',n:'Third Eye',d:'Ash from each life grows faster with your levels (power 2 → 2.05).',c:1000},
 {id:'gravegoods',b:'purse',n:'Grave Goods',d:'Each life starts with three months of your last life’s rent.',c:100},
 {id:'ferryman',b:'purse',req:'gravegoods',n:'Silver for the Ferryman',d:'Altar offerings cost 20% less.',c:400},
 {id:'debt',b:'purse',req:'ferryman',n:'Debt of the Dead',d:'+1% wages for each offering made this cycle.',c:1000},
 {id:'coven',b:'cap',n:'The Coven Within',d:'Work two jobs at once, each at 60% pay. Needs Ossified Years, Third Eye and Debt of the Dead.',c:3000}];
const REALMS=[
 {id:'hearth',n:'The Mortal Plane',r:'The world of your first breath. Nothing is bent.',m:1,mast:'None'},
 {id:'ashen',n:'The Ashen Shore',r:'A cinder shore; lives last half as long and only the Pyre path is open. Every 5 years the tide turns: low tide skills ×3, high tide wages ×3.',m:1.5,mast:'On every plane, choose low or high tide for the first 5 years of each life'},
 {id:'vale',n:'The Hourless Vale',r:'A valley of stopped clocks; only the Clock path. Studying stops time (15 years a life) and skills learn ×2, but nothing is earned.',m:2,mast:'The first 10 years of every life pass at half speed, on every plane'},
 {id:'spires',n:'The Hollow Spires',r:'Hollow towers with no coin or beds; only the Anchorite path. The skill you study at 15 is your vow and the only one that grows. Every 8 levels climbs a floor: +10% learning.',m:3,mast:'The Anchorite path opens on the Mortal Plane, and pays there'},
 {id:'masks',n:'The Masked Bazaar',r:'A masked night bazaar; only the Mask path, no lodging. Bargains sell boons for years of your life.',m:2,mast:'On every plane, strike one Bargain per life and pay in coin instead of years'}];
const BARGAINS=[
 {id:'glib',n:'A Gilded Tongue',d:'All wages ×3 for the rest of this life.',y:6},
 {id:'faces',n:'A Thousand Faces',d:'Every job you have unlocked keeps learning at half speed while you wear another.',y:5},
 {id:'borrowed',n:'Borrowed Hours',d:'All learning ×2 for the rest of this life.',y:8},
 {id:'pawn',n:'Pawned Memory',d:'Past-life echoes count double this life.',y:10},
 {id:'credit',n:'Ash on Credit',d:'+50% ash when this life ends.',y:12}];
const PRELICS={
 ashen:{n:'Tide-Glass',d:r=>`Skills learn ${15*r}% faster.`},
 masks:{n:'Spare Mask',d:r=>`Each life begins with ${r===1?'one Bargain':r+' Bargains'} struck for free: the ones you mark for the Market first, then Borrowed Hours, A Gilded Tongue and Ash on Credit.`},
 vale:{n:'Stopped Watch',d:r=>`You age ${5*r}% slower.`},
 spires:{n:'Pilgrim’s Stone',d:r=>`Each floor your best skill has climbed adds ${2.5*r}% to all learning.`}};
const RANKG={
 ashen:['Cross with 2 sigils of ash earned on the Shore this cycle.','Gather 2,000 ash in one life on the Shore.','Gather 8,000 ash in one life on the Shore.'],
 masks:['Cross with 2 sigils of ash earned in the Bazaar this cycle.','Strike all five Bargains in one life.','Strike all five Bargains and gather 3,000 ash in one life.'],
 vale:['Cross with 2 sigils of ash earned in the Vale this cycle.','Reach Hour-Thief in one life.','Reach level 40 as Hour-Thief in one life.'],
 spires:['Cross with 2 sigils of ash earned in the Spires this cycle.','Climb to floor 9 in one life.','Climb to floor 12 in one life.']};
const prank=id=>Math.max((S.pranks&&S.pranks[id])||0,mastered(id)?1:0);
const carried=id=>(S.carry||[]).includes(id)&&prank(id)>=1;
const relicR=id=>carried(id)?prank(id):0;
const CARRY=3,carryN=()=>CARRY+(cov('crossroads')?1:0);
function rankUp(id,r){S.pranks=S.pranks||{};if((S.pranks[id]||0)>=r)return;S.pranks[id]=r;stAdd('ranks');
  S.carry=S.carry||[];S.carryNext=S.carryNext||[...S.carry];if(!S.carry.includes(id)&&S.carry.length<carryN()){S.carry.push(id);if(!S.carryNext.includes(id))S.carryNext.push(id)}
  note(`${REALMS.find(x=>x.id===id).n}: rank ${r}. ${r===1?`The ${PRELICS[id].n} is yours to carry.`:`The ${PRELICS[id].n} grows stronger.`}`)}
const rankGoal=(id,r)=>{if(S.realm!==id)return false;
  if(id==='ashen')return ashFor()>=(r===2?2000:8000);
  if(id==='masks')return BARGAINS.every(b=>bargain(b.id))&&(r===2||ashFor()>=3000);
  if(id==='vale')return r===2?lvl('hourthief')>=1:lvl('hourthief')>=40;
  if(id==='spires')return floorNo()>=(r===2?9:12);return false};
const bargain=id=>!!(S.bargains&&S.bargains[id]);
const bargainsOn=()=>S.realm==='masks'||mastered('masks');
const bargainCoin=b=>b.y*365*wage(S.job);
const LOOM=[
 {id:'promote',n:'Ritual of Ascent',d:'Moves you up to the best open job on your current path (and your second job up its own path): whenever a new job opens, and at the start of each life.',a:1,c:1,f:'autoJob'},
 {id:'familiar',n:'Ritual of the Familiar',d:'Needs The Coven Within. A familiar works the best open job on a Mortal path neither of your jobs is on, at 25% pay and learning, so that path’s bonus counts too.',a:1,c:3,f:'autoFam'},
 {id:'home',n:'Ritual of the Hearth',d:'Moves you to the best home you can afford, buys deeds and Works when you have the coin, and sets the Hearthstone.',a:1,c:1,f:'autoHome'},
 {id:'auto',n:'Ritual of Return',d:'Return to the flesh automatically when a life ends.',a:1,c:1,f:'autoOn'},
 {id:'bier',n:'Ritual of the Bier',d:'Chooses the death rite for you: Pyre when the death crosses the veil or resets a layer, or a Vigil needs ash; Burial before a Vigil that needs levels; otherwise the rite you chose.',a:1,c:1,f:'autoRite'},
 {id:'study',n:'Ritual of Study',d:'A familiar chooses your studies: it picks the skill your next unlock needs, or else your weakest skill.',a:1,c:2,f:'autoStudy'},
 {id:'offer',n:'Ritual of Offering',d:'Burns spare coin on the altar but keeps two months’ rent. In your last year it burns everything.',a:1,c:2,f:'autoOffer'},
 {id:'market',n:'Ritual of the Market',d:'Strikes your marked Bargains as each life begins; once the Bazaar is mastered, pays coin for one anywhere.',a:1,c:2,f:'autoBargain'},
 {id:'steward',n:'Ritual of the Steward',d:'At each rebirth, spends your ash: the cheapest open branch rite first, then ranks (Whispering Dead before any other).',a:1,c:3,f:'autoGifts'},
 {id:'inherit',n:'Seal of Inheritance',d:'Each life starts with 5% of the last life’s peak coin.'},
 {id:'child',n:'Seal of the Witch-Child',d:'All learning ×1.5 until age 18.'},
 {id:'anchor',n:'Seal of Binding',d:'Keep a quarter of your ash rite ranks, and your highest branch rite, when you cross the veil.'},
 {id:'oldsoul',n:'Seal of the Old Soul',d:'Keep half of every echo when you cross the veil.'},
 {id:'long',n:'Seal of Long Years',d:'+20 years of life on every plane.'}];
const COVS=[
 {id:'return',n:'Covenant of Return',c:1,d:'A life that outlives your oldest age gives 10% more ash.'},
 {id:'kin',n:'Covenant of Blood-Kin',c:2,d:'Whatever skill you study also gives 5% of its learning to every other open skill.'},
 {id:'moon',n:'Covenant of the Blood Moon',c:3,d:'Every 4th life is a Blood Moon life: all learning and wages ×3.'},
 {id:'scribe',n:'Covenant of the Scribe',c:3,d:'Each Seal costs ×1.6 the last instead of ×2.'},
 {id:'reversal',n:'Covenant of Reversal',c:5,d:'Once per life, on reaching 80, your age runs back to 60.'},
 {id:'crossroads',n:'Covenant of the Crossroads',c:8,d:'Carry one more Planar Relic.'}];
const ORDEALS=[
 {id:'orphan',n:'Ordeal of the Orphan',r:'No Seal of Inheritance and no Grave Goods: every life starts with nothing.',g:['Earn 10,000 ash under the Ordeal.','Earn 50,000 ash under the Ordeal.','Earn 250,000 ash under the Ordeal.'],e:'All wages'},
 {id:'silence',n:'Ordeal of Silence',r:'Skills cannot grow. Jobs ignore skill requirements.',g:['Reach the last job of any path.','Reach level 20 in the last job of any path.','Reach level 40 in the last job of any path.'],e:'All job learning'},
 {id:'mayfly',n:'Ordeal of the Mayfly',r:'Every life ends at 20.',g:['Live 50 lives under the Ordeal.','Live 75 lives under the Ordeal.','Live 100 lives under the Ordeal.'],e:'Past-life echoes'},
 {id:'forget',n:'Ordeal of Forgetting',r:'Ash rites and their ranks do nothing.',g:['Cross with 1 sigil of ash earned under it.','Cross with 3 sigils of ash earned under it.','Cross with 6 sigils of ash earned under it.'],e:'Ash from every life'},
 {id:'ashless',n:'Ordeal of the Ashless',r:'No ash is kept between lives, so the Ash Tree cannot grow. Ash still counts toward sigils.',g:['Earn 5,000 ash under the Ordeal.','Earn 25,000 ash under the Ordeal.','Earn 100,000 ash under the Ordeal.'],e:'Sigils from every crossing'},
 {id:'stranger',n:'Ordeal of the Stranger',r:'Echoes do nothing: every life starts as a stranger to the last.',g:['Reach Keeper of Lives in one life.','Reach Keeper of Lives before age 50.','Reach Keeper of Lives before age 35.'],e:'All learning'},
 {id:'lastname',n:'Ordeal of the Last Name',r:'One life only. Return to the flesh and the Ordeal fails; you must cross at the death that ends it.',g:['Cross from that one life with 1 sigil of its ash.','Cross from that one life with 2 sigils of its ash.','Cross from that one life with 3 sigils of its ash.'],e:'Years of life (+2 a tier)',yrs:1},
 {id:'inverted',n:'Ordeal of Inverted Ages',r:'All learning is halved before age 40 and doubled after it.',g:['Reach level 50 in any job in one life.','Reach level 65 in any job in one life.','Reach level 80 in any job in one life.'],e:'All skill learning'}];
const ordTier=id=>(S.ordPassed&&S.ordPassed[id])||0;
const ordEverT=id=>(S.ordEver&&S.ordEver[id])||0;
const ordTry=id=>Math.min(3,ordEverT(id)+1);
const ordG=id=>1+.1*ordTier(id);
const ordGiftText=(o,t)=>o.yrs?`+${2*t} years of life`:`${o.e} ×${(1+.1*t).toFixed(1)}`;
const covSlots=()=>3+((S.consecrations||0)>0?1:0)+Math.min(2,Math.floor(ORDEALS.filter(o=>ordEverT(o.id)>=3).length/4));
const learned=id=>!!(S.covs&&S.covs[id]);
const GIFTS=[
 {id:'fire',n:'Firekeeper’s Blood',c:1,d:'Furnace jobs pay ×3.'},
 {id:'wander',n:'Wanderer’s Blood',c:1,d:'Crossroads jobs pay ×3.'},
 {id:'grave',n:'Gravewise Blood',c:1,d:'Ossuary jobs pay ×3, and every life gives 10% more ash.'},
 {id:'remember',n:'Remembered Covenant',c:3,d:'Keep one Covenant through consecration, the costliest first. Can be taken more than once.',stack:1},
 {id:'twins',n:'Twin Births',c:5,d:'A twin lives each life beside you and dies with you. Its ash is pooled with yours: +75% ash from every life.'},
 {id:'lineage',n:'Long Lineage',c:8,d:'+2 years of life for every generation born since you consecrated, up to +40.'}];
const OMENS=[
 {id:'furnace',n:'The Forge Star',sh:'Forge Star',s:'Furnace wages ×2',cn:'The Forge Ascendant',c:'While lit, all wages ×3'},
 {id:'cross',n:'The Wandering Star',sh:'Wanderer',s:'Crossroads wages ×2',cn:'The Wanderer’s Road',c:'While lit, job learning ×3'},
 {id:'grave',n:'The Dark Moon',sh:'Dark Moon',s:'Ash ×1.5',cn:'The Eclipse',c:'Ash ×5 if lit when the life ends'},
 {id:'sigil',n:'The Long Comet',sh:'Comet',s:'+5 years of life',cn:'The Great Return',c:'The first time it is lit in a life, that life gains 20 years'},
 {id:'grim',n:'The Scribing Star',sh:'Scribe Star',s:'Sigils ×1.25',cn:'The Written Sky',c:'While lit, each Seal costs ×1.6 the last instead of ×2'},
 {id:'lantern',n:'The Pale Lantern',sh:'Lantern',s:'All learning ×1.25',cn:'The Long Night',c:'While lit, skill learning ×3'}];
const TRIALS=[
 {id:'dusk',n:'The Trial of Dusk',fix:{},give:{grave:3},goal:'The Eclipse is lit when the life ends.',test:h=>h[h.length-1].has('grave'),r:'The Pale Lantern joins the heavens: a sixth kind of Omen.'},
 {id:'fires',n:'The Trial of Two Fires',fix:{1:'grave',7:'sigil'},give:{furnace:3,cross:3},goal:'The Forge Ascendant and the Wanderer’s Road are lit at the same time.',test:h=>h.some(s=>s.has('furnace')&&s.has('cross')),r:'One more Omen every time the stars are read.'},
 {id:'return',n:'The Trial of the Long Return',fix:{5:'grim'},give:{sigil:4},goal:'The Great Return stays lit through every turn of the sky in the life.',test:h=>h.every(s=>s.has('sigil')),r:'You may set the pace of the turning sky: one turn every 6, 10 or 15 years.'},
 {id:'twin',n:'The Trial of Twin Lights',need:'dusk',fix:{},give:{lantern:4,grave:4},goal:'Two Conjunctions stay lit through every turn of the sky in the life.',test:h=>h.every(s=>s.size>=2),r:'One more Omen every time the stars are read.'}];
const trialDone=id=>!!(S.trials&&S.trials[id]);
