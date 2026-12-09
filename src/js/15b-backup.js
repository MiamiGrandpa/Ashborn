/* ---------- Backups (Chris 2026-12-09, after a save was lost to a cleared browser) ----------
   Three rolling copies in this browser (ashborn.bak, one every 20 min), plus, when the page can reach the
   player's Claude account (artifact db, private path data/users/<id>), a 'latest' copy every 2 min and
   three hourly copies b0..b2. A newer account copy on load is offered back to the player.
   Nothing is written to the account until it has been read, so a wiped browser never overwrites it. */
const BAK='ashborn.bak',BAK_N=3,BAK_GAP=20*60e3,CLOUD_GAP=2*60e3,CLOUD_BAK_GAP=60*60e3,SLOTS=['b0','b1','b2'];
let cloud=null,cloudState='',cloudRead=false,cloudDocs={},cloudLast=0,cloudBusy=false,keepOld=null,bakStamp=0;
const playHrs=()=>(st().time||0)/3600;
const bakInfo=()=>({t:Date.now(),age:Math.floor(age()),lives:S.lives,hrs:+playHrs().toFixed(2),code:encodeSave()});
const localBaks=()=>{try{return JSON.parse(localStorage.getItem(BAK))||[]}catch(e){return []}};
function localBackup(force){
  if((st().time||0)<120)return;  /* a brand-new game is not worth a copy */
  const l=localBaks();if(!force&&l[0]&&Date.now()-l[0].t<BAK_GAP)return;
  l.unshift(bakInfo());try{localStorage.setItem(BAK,JSON.stringify(l.slice(0,BAK_N)));bakStamp++}catch(e){}
}
const bakWhen=t=>{const d=new Date(t),today=new Date().toDateString()===d.toDateString();return today?d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString([],{month:'short',day:'numeric'})+', '+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const bakLine=b=>`Age ${Number(b.age)||0}, ${(Number(b.hrs)||0).toFixed(1)} hours played, saved ${bakWhen(Number(b.t)||0)}`;
const oldestSlot=()=>SLOTS.reduce((a,k)=>(cloudDocs[k]?cloudDocs[k].t:0)<(cloudDocs[a]?cloudDocs[a].t:0)?k:a,SLOTS[0]);
const timeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);

async function cloudInit(){
  /* a page opened on its own (not framed by Claude, e.g. the public web address) never gets window.claude: say so at once */
  let framed=true;try{framed=window.top!==window}catch(e){}
  if(!framed&&!window.claude){cloudState='off';bakStamp++;return}
  for(let i=0;i<75&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,200));
  if(!(window.claude&&window.claude.use)){cloudState='off';bakStamp++;return}
  try{
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    const id=db&&user?await user.id():null;
    if(!id){cloudState='off';bakStamp++;return}
    cloud=db.collection('data/users/'+id);
  }catch(e){cloudState='off';bakStamp++;return}
  cloudLoad(0);
}
async function cloudLoad(tries){
  try{
    const keys=['latest',...SLOTS],snaps=await timeout(Promise.all(keys.map(k=>cloud.doc(k).get())),15000);
    /* an empty answer from the cache does not mean nothing is stored: ask again */
    if(snaps.some(s=>!s.exists&&s.metadata&&s.metadata.fromCache))throw new Error('cache');
    snaps.forEach((s,i)=>{if(s.exists){const d=s.data();if(d&&typeof d.code==='string')cloudDocs[keys[i]]={...d}}});
    cloudRead=true;cloudState='on';bakStamp++;
    const top=cloudDocs.latest;
    if(top&&(Number(top.hrs)||0)>playHrs()+.05){
      keepOld=top;  /* kept as an hourly copy before 'latest' is overwritten, whichever button is pressed */
      ask('A newer save was found',`In your Claude account: ${bakLine(top)}.`,'Load it? This replaces the game in this browser.','Load it','Keep this one',()=>restoreBak(top));
    }
  }catch(e){if(tries<5)setTimeout(()=>cloudLoad(tries+1),20000*(tries+1));else{cloudState='err';bakStamp++}}
}
async function cloudTick(force){
  if(!cloud||!cloudRead||cloudBusy)return;
  if(Date.now()-cloudLast<(force?20e3:CLOUD_GAP))return;
  if((st().time||0)<120&&!keepOld)return;
  cloudBusy=true;
  try{
    if(keepOld){const k=oldestSlot();await cloud.doc(k).set(keepOld);cloudDocs[k]=keepOld;keepOld=null}
    if((st().time||0)>=120){
      const b=bakInfo();await cloud.doc('latest').set(b);cloudDocs.latest=b;
      const newest=Math.max(0,...SLOTS.map(k=>cloudDocs[k]?cloudDocs[k].t:0));
      if(Date.now()-newest>CLOUD_BAK_GAP){const k=oldestSlot();await cloud.doc(k).set(b);cloudDocs[k]=b}
    }
    cloudLast=Date.now();cloudState='on';
  }catch(e){cloudState='err';cloudLast=Date.now()}
  cloudBusy=false;bakStamp++;
}
function restoreBak(b){
  try{const data=readCode(b.code);if(!data||typeof data!=='object'||typeof data.lives!=='number'||!data.jobs)throw 0;
    localBackup(true);keepOld=null;loadState(data,'Backup restored.');cloudLast=0;bakStamp++}
  catch(e){setMsg='That backup could not be read.';built='';render()}
}
function bakAsk(key){
  const b=key.startsWith('c:')?cloudDocs[key.slice(2)]:localBaks()[+key.slice(2)];if(!b)return;
  ask('Restore this backup?',bakLine(b)+'.','The game in this browser is replaced. It is kept as a backup first.','Restore','Cancel',()=>restoreBak(b));
}
function bakHtml(){
  const rows=[];
  if(cloudState==='on'){const c=[['latest',cloudDocs.latest],...SLOTS.map(k=>[k,cloudDocs[k]])].filter(x=>x[1]).sort((a,b)=>b[1].t-a[1].t);
    c.forEach(([k,b],i)=>rows.push([i?'Account copy':'Account, latest',b,'c:'+k]))}
  localBaks().forEach((b,i)=>rows.push(['This browser',b,'l:'+i]));
  const note=cloudState==='on'?'Copies also go to your Claude account every few minutes, so a cleared browser cannot take them.':cloudState===''?'Checking your Claude account…':'Copies are kept in this browser only, so export your save now and then.';
  return `<div class="track"><h3>Backups</h3><p class="note">${note}</p>
    ${rows.length?rows.map(([n,b,k])=>`<div class="item" style="cursor:default"><span class="n">${n}</span><span class="r"><button class="btn q" data-set="bak:${k}">Restore</button></span><span class="m">${bakLine(b)}</span></div>`).join(''):'<p class="note">The first copy is made after a few minutes of play.</p>'}</div>`;
}
/* with no account copies, ask now and then (every 3 days of real time) for a copied code */
function remindTick(){
  if(cloudState==='on'||cloudState===''||playHrs()<1||S.dead||owed>=1||$('ask').classList.contains('show'))return;
  const last=Math.max(S.expAt||0,S.remindAt||0);if(!last){S.remindAt=Date.now();return}
  if(Date.now()-last<3*86400e3)return;
  S.remindAt=Date.now();
  ask('Keep a copy of your save?','Your game lives only in this browser. If it gets cleared, a copied code brings it back.','Paste it into a note or a message to yourself.','Copy code','Later',()=>{
    const code=encodeSave();S.expAt=Date.now();
    const show=()=>{expText=code;tab='settings';setMsg='Copy was blocked. Select the code and copy it by hand.';built='';render()};
    if(navigator.clipboard)navigator.clipboard.writeText(code).then(()=>note('Save code copied. Keep it somewhere safe.'),show);else show()});
}
localBackup();
setInterval(()=>{localBackup();cloudTick();remindTick()},30e3);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){save();cloudTick(true)}});
cloudInit();
