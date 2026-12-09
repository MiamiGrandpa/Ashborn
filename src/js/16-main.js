let acc=0,last=performance.now();
function loop(now){
  const dt=now-last;last=now;
  if(!S.paused){st().time=(st().time||0)+Math.min(1000,dt)/1000;acc+=Math.min(1000,dt)*TPS*S.speed/1000*quick();if(dt>1000)owed+=(dt-1000)*TPS/1000}
  {const k=stride();while(acc>=k&&!S.dead){tick(k);acc-=k}}
  const t0=performance.now();
  while(owed>=1&&!S.dead&&!S.paused){
    for(let i=0;i<2000&&owed>=1&&!S.dead;i++){const q=quick(),k=stride();tick(k);owed-=k/q;owedDone+=k}
    if(performance.now()-t0>40)break}
  if(S.dead){acc=0;owed=0}
  if(owed<1&&owedDone>TPS*60){note(`While you were away, ${Math.floor(owedDone/365)} years passed.`);owedDone=0}else if(owed<1)owedDone=0;
  render();requestAnimationFrame(loop);
}
if(!S.log.length)note('You wake in a cold village, fourteen years old, with ash under your nails and a voice that is not yours behind your ribs.');
if(S.dead)showDeath();
render();requestAnimationFrame(loop);
setInterval(save,5000);addEventListener('beforeunload',save);
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('ask').classList.contains('show')){closeAsk();return}if(e.key==='p'&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(e.target.tagName)){S.paused=!S.paused;built='';render();save()}});
