function drawCandle(onlyMarkup){
  if(S.voided&&!onlyMarkup)return drawVoid();
  if(divine()&&!onlyMarkup)return drawDivine();
  if(cosmic()&&!onlyMarkup)return drawCosmic();
  const f=S.dead?0:Math.max(0,1-(age()-START_AGE)/(lifespan()-START_AGE));
  const ghost=Object.values(S.past).reduce((a,b)=>a+b,0), mix=Math.round(Math.min(1,ghost/400)*100);
  const hue=`color-mix(in srgb,#9a72d6 ${mix}%,#4fae78)`;
  const C=110,P=(r,a)=>[C+r*Math.sin(a),C-r*Math.cos(a)].map(v=>v.toFixed(2)).join(' ');
  const poly=(r,n,rot)=>'M'+Array.from({length:n},(_,i)=>P(r,rot+i*2*Math.PI/n)).join(' L')+'Z';
  const ticks=Array.from({length:28},(_,i)=>{const a=i*2*Math.PI/28,lit=i/28<f;return `<path d="M${P(88,a)} L${P(i%7?93:97,a)}" stroke="${lit?hue:'var(--line)'}" stroke-opacity="${lit?.75:.6}"/>`}).join('');
  const runes=["M-3.6 -0.4 C-3.9 -4 -0.4 -4.3 0 -1.2 C0.4 -4.3 3.9 -4 3.6 -0.4 M0 -1.2 L0 4", "M-2.6 1.3 A2.6 2.6 0 1 0 2.6 1.3 A2.6 2.6 0 1 0 -2.6 1.3 M-3.4 -4 A3.4 2.7 0 0 0 3.4 -4", "M-3 -3.6 Q0 -2.4 3 -3.6 M-3 3.6 Q0 2.4 3 3.6 M-1.4 -3 L-1.4 3 M1.4 -3 L1.4 3", "M-3.0999999999999996 -1.5 A1.2 1.2 0 1 0 -0.7 -1.5 A1.2 1.2 0 1 0 -3.0999999999999996 -1.5 M-1.9 -2.7 C0.6 -3.8 2.8 -3 3.6 -1.4 M0.7 1.5 A1.2 1.2 0 1 0 3.0999999999999996 1.5 A1.2 1.2 0 1 0 0.7 1.5 M1.9 2.7 C-0.6 3.8 -2.8 3 -3.6 1.4", "M-3.4000000000000004 1.6 A1.3 1.3 0 1 0 -0.8 1.6 A1.3 1.3 0 1 0 -3.4000000000000004 1.6 M-0.9 1 C-1.6 -1.8 -0.6 -3.8 1.2 -3.8 C3.2 -3.8 3.4 -1.4 2.2 0.6 C1.4 2 1.8 3.4 3.4 3.4", "M-3.6 -2.6 L-3.6 2.8 M-3.6 -1.4 C-3.6 -3 -1.4 -3 -1.4 -1.4 L-1.4 2.8 M-1.4 -1.4 C-1.4 -3 0.8 -3 0.8 -1.4 L0.8 2 C0.8 3.8 3.6 3.6 3.6 1.4 C3.6 -0.4 1.6 0.2 0.8 2.6 L0.2 3.8", "M-3.6 3 L3.6 3 M-3.6 1.1 L-1.6 1.1 A2.3 2.3 0 1 1 1.6 1.1 L3.6 1.1", "M-3.6 -2.6 L-3.6 2.6 M-3.6 -1.4 C-3.6 -3 -1.6 -3 -1.6 -1.4 L-1.6 2.6 M-1.6 -1.4 C-1.6 -3 0.4 -3 0.4 -1.4 L0.4 2 C0.4 3.4 1.6 3.6 3 2.8 M2 1.8 L3 2.8 L2.2 3.9", "M-3.2 3.2 L3.2 -3.2 M0.3 -3.2 L3.2 -3.2 L3.2 -0.3 M-2.4 -0.4 L0.4 2.4", "M-3.8 -3 C-3.2 -3.3 -2.6 -3 -2.6 -2.2 L-2.6 3 M-2.6 -1.2 C-2.6 -3.4 0.6 -3.4 0.6 -1.2 L0.6 2.2 C0.6 3.4 -0.2 4 -1.2 4 M0.6000000000000001 1.9 A1.6 1.6 0 1 0 3.8000000000000003 1.9 A1.6 1.6 0 1 0 0.6000000000000001 1.9", "M-3.6 -0.6 L-2.4 -2 L-1.2 -0.6 L0 -2 L1.2 -0.6 L2.4 -2 L3.6 -0.6 M-3.6 2.4 L-2.4 1 L-1.2 2.4 L0 1 L1.2 2.4 L2.4 1 L3.6 2.4", "M-3.2 -3.6 C-1.4 -1.6 -1.4 1.6 -3.2 3.6 M3.2 -3.6 C1.4 -1.6 1.4 1.6 3.2 3.6 M-1.9 0 L1.9 0"];
  /* the twelve signs of the zodiac, Aries at the top, evenly spaced and kept upright as the ring turns, with a small dot between them */
  const runeG=runes.map((d,i)=>{const a=i*Math.PI/6+Math.PI/12,[x,y]=P(103.3,a).split(' '),[dx,dy]=P(103.3,a+Math.PI/12).split(' ');return `<g transform="translate(${x} ${y})"><g class="unspin"><path transform="scale(.86)" d="${d}" stroke-width="1.1"/></g></g><circle cx="${dx}" cy="${dy}" r=".7" fill="${hue}" stroke="none"/>`}).join('');
  const glyph=`<circle cx="${C}" cy="${C-6}" r="9"/><path d="M${C} ${C+3} L${C} ${C+26} M${C-9} ${C+16} L${C+9} ${C+16}"/><path d="M${C-10} ${C-25} A10 10 0 0 0 ${C+10} ${C-25}"/><circle cx="${C}" cy="${C-6}" r="1.6" fill="${hue}" stroke="none"/>`;
  /* the sigil grows with milestones; once drawn, a line stays (S.sm latches) */
  const sm=S.sm||(S.sm={}),latch=(k,c)=>{if(c&&!sm[k])sm[k]=1;return !!sm[k]};
  const mDeath=latch('death',S.lives>1),mRite=latch('rite',Object.keys(S.rites||{}).length>0),mBeyond=latch('beyond',S.beyond),mCross=latch('cross',S.cycle>1||(S.sigilsLife||0)>0),mCoven=latch('coven',S.rites&&S.rites.coven),mUnbind=latch('unbind',(S.unbindings||0)>0),mCons=latch('cons',(S.consecrations||0)>0);
  const PG={ashen:'M0 -5 L4 4 L-4 4Z M0 -1 L0 4',masks:'M-4 -3 A5 5 0 1 0 4 -3 A4 4 0 1 1 -4 -3',vale:'M-4 -5 L4 -5 L-4 5 L4 5Z',spires:'M0 -6 L0 6 M-3 -3 L3 -3 M-4 6 L4 6'};
  const planeG=['ashen','masks','vale','spires'].map((id,i)=>latch('m_'+id,mastered(id)||prank(id)>0)?(([x,y])=>`<path transform="translate(${x} ${y}) scale(.66)" d="${PG[id]}"/>${prank(id)>=2?`<circle cx="${x}" cy="${y}" r="5.1"/>`:''}${prank(id)>=3?`<circle cx="${x}" cy="${y}" r="6.5"/>`:''}`)(P(71.7,Math.PI/4+i*Math.PI/2).split(' ')):'').join('');
  const covN=Object.keys(S.covs||{}).length;
  const covG=Array.from({length:covN},(_,i)=>{const [x,y]=P(114,i*Math.PI/3).split(' ');return `<path transform="translate(${x} ${y}) rotate(${i*60})" d="M0 -3 L1.9 0 L0 3 L-1.9 0Z"/>`}).join('');
  const covenDots=mCoven?Array.from({length:6},(_,i)=>{const [x,y]=P(34.5,i*Math.PI/3+Math.PI/6).split(' ');return `<circle cx="${x}" cy="${y}" r="1.9"/>`}).join(''):'';
  const vigG=VIGILS.map((v,i)=>vig(v.id)?(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6"/><circle cx="${x}" cy="${y}" r="5"/>`)(P(i%2?76:66,i*Math.PI/2).split(' ')):'').join('');
  const shapes=`${vigG}<circle cx="${C}" cy="${C}" r="84"/>${mDeath?`<path d="${poly(84,4,Math.PI/4)}"/><circle cx="${C}" cy="${C}" r="39"/>`:''}${mRite?`<path d="${poly(84,3,0)}"/>`:''}${mBeyond?`<path d="${poly(84,3,Math.PI)}"/>`:''}${planeG}${covenDots}${S.completions?`<circle cx="${C}" cy="${C}" r="30"/>`:''}${glyph}`;
  const arc=(r,a0,a1)=>`<path d="M${P(r,a0)} A${r} ${r} 0 0 1 ${P(r,a1)}" pathLength="100" stroke-dasharray="12.5 5"/>`;
  const outer=(mUnbind?Array.from({length:6},(_,k)=>arc(114,k*Math.PI/3+.07,(k+1)*Math.PI/3-.07)).join('')+covG:'')+(mCons?`<circle cx="${C}" cy="${C}" r="119" stroke-dasharray="1 5" stroke-linecap="round" stroke-width="1.6"/>`:'');
  const glow=.05+.12*f;
  const m=sigilHTML(onlyMarkup?.8:f,hue,glow,shapes,outer,runeG,ticks,mCross,C,P);if(onlyMarkup)return m;svg.innerHTML=m;
}
function sigilHTML(f,hue,glow,shapes,outer,runeG,ticks,mCross,C,P){
  return `<defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter></defs>
   <circle cx="${C}" cy="${C}" r="70" fill="${hue}" opacity="${S.dead?0:glow}" filter="url(#soft)"/>
   <g fill="none" stroke="var(--line)" stroke-width="1" opacity=".9">${shapes}<circle cx="${C}" cy="${C}" r="108"/></g>
   <g fill="none" stroke="${hue}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity="${(.1+.38*f).toFixed(3)}">${shapes}</g>
   <g fill="none" stroke="${hue}" stroke-width="1" opacity="${S.dead?.15:.4}">${outer}</g>
   <g class="spin" style="transform-origin:${C}px ${C}px" fill="none" stroke="${hue}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity="${S.dead?.2:.62}">${mCross?runeG:''}</g>
   <g fill="none" stroke-width="1.2" stroke-linecap="round">${ticks}</g>
   <circle cx="${C}" cy="${C}" r="98" fill="none" stroke="var(--line)" stroke-width="2"/>
   ${f>0?`<circle cx="${C}" cy="${C}" r="98" fill="none" stroke="${hue}" stroke-width="2" stroke-linecap="round" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" transform="rotate(-90 ${C} ${C})" opacity=".8"/>
   <circle cx="${P(98,f*2*Math.PI).split(' ')[0]}" cy="${P(98,f*2*Math.PI).split(' ')[1]}" r="2.6" fill="${hue}" class="ember"/>`:''}`;
}

