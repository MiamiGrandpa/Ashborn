let expText='',setMsg='',armed='',armT=0;
const encodeSave=()=>{save();return 'ASHBORN1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))};
function loadState(data,msg){bump();
  S={...DEF(),...data,t:Date.now(),owed:0};migrate();owed=0;owedDone=0;acc=0;
  document.getElementById('veil').classList.remove('show');if(S.dead)showDeath();startClose();
  setMsg=msg;expText='';armed='';tab='settings';save();built='';render();
}
/* Codes get mangled on the way: line wraps, spaces, invisible or non-breaking characters from notes apps,
   quotes or text around them, URL-safe letters, lost padding, even '+' turned into spaces. Try each repair in turn. */
function readCode(raw){
  const txt=String(raw||'').replace(/[\u200b-\u200f\u2060\ufeff]/g,'');
  const at=txt.search(/ASHBORN1\s*:/i);
  if(at<0){const j=txt.indexOf('{');if(j<0)throw 0;return JSON.parse(txt.slice(j,txt.lastIndexOf('}')+1))}
  const body=(txt.slice(at).replace(/^ASHBORN1\s*:/i,'').match(/^[A-Za-z0-9+/=_\-\s]*/)||[''])[0];
  const tryB=b=>{b=b.replace(/-/g,'+').replace(/_/g,'/').replace(/[^A-Za-z0-9+/]/g,'');b+='='.repeat((4-b.length%4)%4);return JSON.parse(decodeURIComponent(escape(atob(b))))};
  const t=body.trim().split(/\s+/);
  for(let k=t.length;k>0&&k>=t.length-4;k--)try{return tryB(t.slice(0,k).join(''))}catch(e){}  /* words pasted after the code */
  return tryB(body.trim().replace(/ /g,'+').replace(/\s+/g,''));
}
function importCode(raw){
  if(!String(raw||'').trim()){setMsg='Paste a save code first.';built='';render();return}
  try{const data=readCode(raw);
    if(!data||typeof data!=='object'||typeof data.lives!=='number'||!data.jobs)throw 0;
    loadState(data,'Save loaded.')}
  catch(e){setMsg='That code could not be read. Check that it was copied whole, from ASHBORN1: to the last letter.';built='';render()}
}
function settingsAction(a){
  if(a.startsWith('bak:'))return bakAsk(a.slice(4));
  if(a==='guide'){S.guideOff=!S.guideOff;setMsg=''}
  else if(a==='export'){S.expAt=Date.now();expText=encodeSave();setMsg='Save code ready. Copy it and keep it somewhere safe.'}
  else if(a==='copy'){navigator.clipboard?.writeText(expText).then(()=>{setMsg='Copied.';built='';render()},()=>{setMsg='Copy was blocked. Select the code and copy it by hand.';built='';render()});return}
  else if(a==='import')return importCode(document.getElementById('impBox').value);
  else if(a==='restart'||a==='wipe'){
    if(armed!==a||Date.now()-armT>5000){armed=a;armT=Date.now();setTimeout(()=>{if(armed===a&&Date.now()-armT>=5000){armed='';built='';render()}},5100)}
    else if(a==='restart'){if(!S.completed)return;const keep={speed:S.speed,restarts:(S.restarts||0)+1,completions:S.completions||1,log:S.log};return loadState(keep,'The Great Work begins again.'),note(`The Great Work begins again. You carry the Mark of the Finished Work: all learning and wages ×${workMark().toFixed(1)}.`),save()}
    else{localBackup(true);try{localStorage.removeItem(KEY)}catch(e){}return loadState({},'Everything was erased.'),note('You wake in a cold village, fourteen years old, with ash under your nails and a voice that is not yours behind your ribs.'),save()}
  }
  built='';render();
}
document.addEventListener('change',e=>{if(0){}
if(e.target.id==='impFile'&&e.target.files[0])e.target.files[0].text().then(importCode)});
/* tapping the export box selects the whole code, so a hand copy never takes only part of it */
document.addEventListener('focusin',e=>{if(e.target.id==='expBox')setTimeout(()=>{e.target.select();e.target.setSelectionRange(0,e.target.value.length)},0)});
