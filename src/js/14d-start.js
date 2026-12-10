/* ---------- First-time start screen (Chris 2026-12-10): whispered lines, then the sigil gate as a menu.
   Shown only while S.begun===false (a browser with no save). Time does not run until Begin. ---------- */
let startOn=S.begun===false;
const START_LINES=['You have been here before.','You will be here again.','Open your eyes.'];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let startT=[];
function startOpen(){
  const d=document.createElement('div');d.id='start';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Ashborn');
  d.innerHTML=`<div class="whis" aria-live="polite">${START_LINES.map(w=>`<p>${w}</p>`).join('')}</div>
  <div class="gate" hidden><div class="gsig dim"><svg viewBox="-10 -10 240 240" aria-hidden="true"></svg></div>
   <h1>Ashborn</h1><p class="lore">You have lived before. You do not remember it yet.</p>
   <div class="gmenu"><button class="go" data-start="begin">Begin your first life</button>
    <button class="lk" data-start="load">Load a saved soul</button><button class="lk" data-start="skip">I have played before (skip the guide)</button></div>
   <div class="gload" hidden><textarea id="startBox" rows="4" placeholder="Paste a save code (ASHBORN1:…)" aria-label="Save code"></textarea>
    <p class="gerr" role="status"></p>
    <div class="grow"><button class="go" data-start="loadgo">Load</button><button class="q" data-start="back">Back</button></div>
    <label class="lk">Or choose a save file<input type="file" id="startFile" accept=".txt,text/plain" hidden></label></div>
  </div>`;
  document.body.appendChild(d);
  if(calm)return startGate();
  const ps=d.querySelectorAll('.whis p');
  ps.forEach((p,i)=>startT.push(setTimeout(()=>{p.classList.add('on');ps.forEach((q,j)=>{if(j<i)q.style.opacity=j<i-1?.35:.7})},700+i*1700)));
  startT.push(setTimeout(startGate,700+START_LINES.length*1700+1400));
}
function startGate(){
  const d=$('start');if(!d||d.classList.contains('g'))return;
  startT.forEach(clearTimeout);startT=[];d.classList.add('g');
  const svg=d.querySelector('.gsig svg');svg.innerHTML=drawCandle(true);
  /* the Mercury glyph alone glows: small shapes in the middle of the sigil */
  svg.querySelectorAll('circle,path').forEach(e=>{try{const b=e.getBBox();if(b.width<26&&b.height<34&&Math.abs(b.x+b.width/2-110)<14&&Math.abs(b.y+b.height/2-110)<34)e.classList.add('merc')}catch(x){}});
  d.querySelector('.whis').hidden=true;d.querySelector('.gate').hidden=false;
  requestAnimationFrame(()=>d.classList.add('in'));
  d.querySelector('[data-start=begin]').focus({preventScroll:true});
}
function startBegin(skipGuide){
  const d=$('start');if(!d||d.classList.contains('out'))return;
  if(skipGuide)S.guideOff=true;
  d.querySelector('.gsig').classList.remove('dim');d.classList.add('lit');
  setTimeout(()=>{d.classList.add('out');S.begun=true;startOn=false;last=performance.now();bump();built='';render();save()},calm?0:1100);
  setTimeout(()=>d.remove(),calm?0:2000);
}
function startClose(){const d=$('start');startOn=false;if(d)d.remove()}
function startLoad(raw){
  const err=$('start').querySelector('.gerr');
  if(!String(raw||'').trim()){err.textContent='Paste a save code first.';return}
  try{const data=readCode(raw);if(!data||typeof data!=='object'||typeof data.lives!=='number'||!data.jobs)throw 0;
    startClose();loadState(data,'Save loaded.');tab='work';built='';render()}
  catch(e){err.textContent='That code could not be read. Check that it was copied whole, from ASHBORN1: to the last letter.'}
}
document.addEventListener('click',e=>{
  const d=$('start');if(!d)return;
  if(!d.classList.contains('g'))return startGate();  /* a tap during the whispers goes straight to the gate */
  const a=e.target.closest('[data-start]');if(!a)return;const k=a.dataset.start;
  const menu=d.querySelector('.gmenu'),ld=d.querySelector('.gload');
  if(k==='begin')startBegin(false);
  else if(k==='skip')startBegin(true);
  else if(k==='load'){menu.hidden=true;ld.hidden=false;$('startBox').focus()}
  else if(k==='back'){menu.hidden=false;ld.hidden=true}
  else if(k==='loadgo')startLoad($('startBox').value);
},true);
document.addEventListener('change',e=>{if(e.target.id==='startFile'&&e.target.files[0])e.target.files[0].text().then(startLoad)});
addEventListener('keydown',e=>{if(startOn&&$('start')&&!$('start').classList.contains('g')){e.stopImmediatePropagation();startGate()}},true);
if(startOn)startOpen();
