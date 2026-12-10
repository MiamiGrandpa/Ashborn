/* ---------- sealed tabs and whispers (Chris 2026-12-10): hints at the next prestige layer without naming it ----------
   Once the player is halfway to the next layer's gate, a dim nameless tab with only a glyph sits where that layer's tab
   will go; tapping it shows a one-line riddle about the requirement. Near the gate, deaths sometimes leave a whisper
   in the Book of Lives, more often the closer the gate. When the layer opens, LAYER_NEWS takes over. */
const SEAL_GLY={
 beyond:'M7 20V10A5 5 0 0 1 17 10V20 M4.5 20H19.5',
 unbind:'M12 4L18 12L12 20L6 12Z M12 9.5V14.5',
 blood:'M12 4C15.5 9 17 11.5 17 14.5A5 5 0 0 1 7 14.5C7 11.5 8.5 9 12 4Z',
 augury:'M12 3.5L13.6 10.4L20.5 12L13.6 13.6L12 20.5L10.4 13.6L3.5 12L10.4 10.4Z',
 apo:'M16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12Z M12 3.5V5.5 M12 18.5V20.5 M3.5 12H5.5 M18.5 12H20.5 M6 6L7.4 7.4 M16.6 16.6L18 18 M18 6L16.6 7.4 M7.4 16.6L6 18',
 gw:'M19 12A7 7 0 1 0 5 12A7 7 0 1 0 19 12Z M14.5 14A2.5 2.5 0 1 0 9.5 14A2.5 2.5 0 1 0 14.5 14Z'};
const keeperP=()=>{if(open(ALL.archivist))return 1;const r=Object.entries(ALL.archivist.req);return r.reduce((a,[k,v])=>a+Math.min(1,Math.max(lv(k),S.past[k]||0)/gateV(ALL.archivist,v)),0)/r.length};
/* in layer order; p() = how near the gate is, 0 to 1 */
const SEALS=[
 {id:'beyond',p:()=>{const n=UPS.length+RITES.length,t=UPS.filter(u=>(S.up[u.id]||0)>0).length+RITES.filter(r=>(S.rites||{})[r.id]).length;return (t/n+VIGILS.filter(v=>vig(v.id)).length/VIGILS.length+keeperP())/3},
  riddle:'Be the keeper of lives beneath a whole ash tree, with four vows kept.',
  w:['The world wore thin at the edges, like cloth worn through at the elbow.','For a breath the room had two doors, and one of them was not for the living.','A voice from very far off said your name, then a name you have not worn yet.','The ash on the pyre settled into the shapes of places you have never seen.','As the last line burned out, something behind the smoke pressed its palm to yours.']},
 {id:'unbind',p:()=>(Math.min(1,(S.sigilsLife||0)/UNB_SIGILS)+['ashen','masks','vale','spires'].filter(mastered).length/4)/2,
  riddle:'Sixteen sigils earned, and four worlds walked to their end.',
  w:['The sigils you carry tightened, like cords pulled from somewhere below.','Something old counted the worlds you have walked, and seemed to wait.','In the dark between lives, a knot you did not know you wore began to loosen.','Bones knocked softly under the earth, spelling a word with no sound.','A chain you cannot see rang once, as if struck.']},
 {id:'blood',p:()=>COVS.filter(c=>learned(c.id)).length/COVS.length,
  riddle:'Learn every Covenant, and the blood will answer.',
  w:['Your blood ran warm on the way out, as though it remembered someone.','A child not yet born called you by a family name.','Every Covenant you have learned hummed in your veins at once.','Red threads ran from your heart into a darkness full of faces like yours.','For a moment you tasted iron, and heard a great house breathing.']},
 {id:'augury',p:()=>(S.bloodEver||0)/AUG_BLOOD,
  riddle:'Seven Bloodmarks drawn, and the far stars turn to look.',
  w:['Far beyond the blood, a cold star turned and looked your way.','The dark between the stars leaned closer, counting the marks in your blood.','As you fell from the flesh you glimpsed wheels of light, turning without a sound.','A star you never named burned brighter at the moment of your death.','Something vast and patient traced your life like a line on a chart.']},
 {id:'apo',p:()=>(S.omensEver||0)/APO_OMENS,
  riddle:'Two and thirty Omens read, and the light above the stars makes room.',
  w:['As your light went out, you heard hymns with no singer.','Somewhere very high, a seat of gold was dusted off.','The Omens you read began, very faintly, to read you back.','Warm light touched your face at the end, and a voice said: not yet.','Far above the stars, someone lit a lamp in a hall built for you.']},
 {id:'gw',p:()=>(S.ichorEver||0)/GW_ICHOR,
  riddle:'Two and twenty drops of Ichor, and the deep beneath the light will open.',
  w:['Under the gold, under the light, something black and patient stirred.','A drop of ink fell upward through you and was gone.','For an instant every life you have lived lay open at once, and beneath them, a dark well.','Something older than any god breathed out, and the light flickered.','The deep remembered you. It has always remembered you.']}];
/* the next layer still unknown to the player, if they are halfway to it */
function sealNow(){if(guideOn())return null;
  for(const s of SEALS){if(S.seenTabs&&S.seenTabs[s.id])continue;const b=document.querySelector(`[data-tab="${s.id}"]`);if(b&&!b.hidden)return null;
    const p=Math.min(1,s.p());return p>=.5?{s,p}:null}
  return null}
function sealRender(){const n=sealNow();
  for(const b of document.querySelectorAll('[data-seal]')){const on=!!n&&n.s.id===b.dataset.seal;setHd(b,!on);
    if(on&&!b.firstChild)b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SEAL_GLY[b.dataset.seal]}"/></svg>`}}
function sealAsk(id){const s=SEALS.find(x=>x.id===id);if(s)ask('Sealed',s.riddle,'It opens when the words come true.','Close',null,null)}
/* at death: a whisper, 10% of deaths at halfway, rising to 60% at the gate */
let lastWhisper='';
function whisper(){const n=sealNow();if(!n||Math.random()>=.1+(n.p-.5))return;
  const o=n.s.w.filter(x=>x!==lastWhisper),t=o[Math.floor(Math.random()*o.length)];lastWhisper=t;note(t);S.log[0].w=1}
