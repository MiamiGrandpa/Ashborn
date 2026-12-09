let expText='',setMsg='',armed='',armT=0;
const encodeSave=()=>{save();return 'ASHBORN1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))};
function loadState(data,msg){
  S={...DEF(),...data,t:Date.now(),owed:0};migrate();owed=0;owedDone=0;acc=0;
  document.getElementById('veil').classList.remove('show');if(S.dead)showDeath();
  setMsg=msg;expText='';armed='';tab='settings';save();built='';render();
}
function importCode(raw){
  raw=(raw||'').trim();if(!raw){setMsg='Paste a save code first.';built='';render();return}
  try{const txt=raw.startsWith('ASHBORN1:')?decodeURIComponent(escape(atob(raw.slice(9)))):raw;const data=JSON.parse(txt);
    if(!data||typeof data!=='object'||typeof data.lives!=='number'||!data.jobs)throw 0;
    loadState(data,'Save loaded.')}
  catch(e){setMsg='That code could not be read. Check that it was copied whole.';built='';render()}
}
function settingsAction(a){
  if(a==='guide'){S.guideOff=!S.guideOff;setMsg=''}
  else if(a==='export'){expText=encodeSave();setMsg='Save code ready. Copy it and keep it somewhere safe.'}
  else if(a==='copy'){navigator.clipboard?.writeText(expText).then(()=>{setMsg='Copied.';built='';render()},()=>{setMsg='Copy was blocked. Select the code and copy it by hand.';built='';render()});return}
  else if(a==='import')return importCode(document.getElementById('impBox').value);
  else if(a==='restart'||a==='wipe'){
    if(armed!==a||Date.now()-armT>5000){armed=a;armT=Date.now();setTimeout(()=>{if(armed===a&&Date.now()-armT>=5000){armed='';built='';render()}},5100)}
    else if(a==='restart'){if(!S.completed)return;const keep={speed:S.speed,restarts:(S.restarts||0)+1,completions:S.completions||1,log:S.log};return loadState(keep,'The Great Work begins again.'),note(`The Great Work begins again. You carry the Mark of the Finished Work: all learning and wages ×${workMark().toFixed(1)}.`),save()}
    else{try{localStorage.removeItem(KEY)}catch(e){}return loadState({},'Everything was erased.'),note('You wake in a cold village, fourteen years old, with ash under your nails and a voice that is not yours behind your ribs.'),save()}
  }
  built='';render();
}
document.addEventListener('change',e=>{if(0){}
if(e.target.id==='impFile'&&e.target.files[0])e.target.files[0].text().then(importCode)});
