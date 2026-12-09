/* ---------- drawing ---------- */
const svg=document.getElementById('candle');
// a fixed, uneven starfield: dust drifting along a faint band, a scatter of mid stars, a few bright ones that glint
let _cosStars=null;
function cosStars(){
  if(_cosStars)return _cosStars;
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,g=()=>rnd()+rnd()+rnd()-1.5;
  const cols=['#e8e9fb','#e8e9fb','#e8e9fb','#cfe0ff','#bcd4ff','#fff1d6','#ffe2b8','#ffc9bd','#d6c8ff'],out=[],f=v=>+v.toFixed(1);
  const add=(x,y,r,o,a,big)=>out.push({x:f(x),y:f(y),r:+r.toFixed(2),o,a,big,c:cols[Math.floor(rnd()*cols.length)],sp:.3+rnd()*1.6,ph:rnd()*6.3});
  // the band: dust clustered about a diagonal line, thicker in clumps
  for(let i=0;i<150;i++){const t=rnd()*280-30,w=g()*(rnd()<.3?10:26);add(t+w*.45,t*.62+40+w,.14+rnd()**2*.45,.25+rnd()*.4,.5,0)}
  // loose dust anywhere
  for(let i=0;i<70;i++)add(rnd()*240-10,rnd()*240-10,.12+rnd()**2*.35,.12+rnd()*.3,.4,0);
  // mid stars, few of them large
  for(let i=0;i<38;i++)add(rnd()*240-10,rnd()*240-10,.35+rnd()**3*1.1,.45+rnd()*.4,.6,0);
  // bright stars that glint
  const bright=[];for(let n=0;bright.length<7&&n<400;n++){const x=rnd()*230-5,y=rnd()*230-5;if(Math.hypot(x-110,y-110)>62&&bright.every(b=>Math.hypot(b[0]-x,b[1]-y)>45)){bright.push([x,y]);add(x,y,.8+rnd()*.6,.9,.35,1)}}
  return _cosStars=out;
}
function drawCosmic(onlyMarkup){
  const f=S.dead?0:Math.max(0,1-(age()-START_AGE)/(lifespan()-START_AGE)),C=110,T=performance.now()/1000;
  const ghost=Object.values(S.past).reduce((a,b)=>a+b,0),mix=Math.round(Math.min(1,ghost/400)*100);
  const hue=`color-mix(in srgb,#b49cff ${mix}%,#7fd3ff)`;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const stars=cosStars().map(s=>{const tw=1-s.a+s.a*(.5+.5*Math.sin(T*s.sp+s.ph));const o=(s.o*tw).toFixed(2),xy=`cx="${s.x}" cy="${s.y}"`;
    return s.big?`<circle ${xy} r="${(s.r*2.2).toFixed(2)}" fill="${s.c}" opacity="${(s.o*tw*.1).toFixed(3)}"/><path d="M${s.x-s.r*4} ${s.y}H${s.x+s.r*4}M${s.x} ${s.y-s.r*4}V${s.y+s.r*4}" stroke="${s.c}" stroke-width=".25" opacity="${(s.o*tw*.55).toFixed(2)}"/><circle ${xy} r="${s.r}" fill="${s.c}" opacity="${o}"/>`:`<circle ${xy} r="${s.r}" fill="${s.c}" opacity="${o}"/>`}).join('');
  // the orbit: an ellipse; the lit part is the years left, the world rides its tip
  const rx=92,ry=34,tilt=-14,ang=a=>{const x=rx*Math.cos(a),y=ry*Math.sin(a),t=tilt*Math.PI/180;return [C+x*Math.cos(t)-y*Math.sin(t),C+x*Math.sin(t)+y*Math.cos(t)]};
  const ell=`M${ang(0).join(' ')} `+Array.from({length:72},(_,i)=>'L'+ang((i+1)/72*2*Math.PI).map(v=>v.toFixed(2)).join(' ')).join(' ');
  const [px,py]=ang(f*2*Math.PI);
  // omens become stars of a constellation, conjunction lines join them
  const o=sky(),n=o.length===25?5:3,sp=n===3?60:30,jt=n===3?1:.5,pos=i=>[C-sp*(n-1)/2+(i%n)*sp+((i*37)%13-6)*jt,C-(sp+2)*(n-1)/2+Math.floor(i/n)*(sp+2)+((i*53)%11-5)*jt];
  const cons=(n===5?LINES5:LINES3).filter(l=>o[l[0]]&&l.every(i=>o[i]===o[l[0]])).map(l=>`<path d="M${pos(l[0]).join(' ')} L${pos(l[2]).join(' ')}" stroke="${hue}" stroke-width=".8" opacity=".45"/>`).join('');
  const omenStars=o.map((k,i)=>k?`<circle cx="${pos(i)[0]}" cy="${pos(i)[1]}" r="2.1" fill="${hue}" opacity=".85"/><circle cx="${pos(i)[0]}" cy="${pos(i)[1]}" r="6" fill="${hue}" opacity=".12"/>`:'').join('');
  // what is left of the broken sigil drifts at the edge
  const shards=[0,1,2,3,4].map(i=>{const a=i*1.26+T*.02*spinK(),[x,y]=[C+112*Math.cos(a),C+112*Math.sin(a)];return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a*57+T*3)%360})" d="M-6 0 L5 -2 M-3 3 L4 4" stroke="var(--soft)" stroke-width=".7" opacity=".22"/>`}).join('');
  if(!onlyMarkup&&S.shatterPending&&owed<1&&!document.hidden){S.shatterPending=false;S.shatterAt=Date.now()}
  let shatter='',fade=1;const DUR=6500,st=!onlyMarkup&&S.shatterAt&&Date.now()-S.shatterAt<DUR?(Date.now()-S.shatterAt)/DUR:null;
  if(st!=null){const sig=drawCandle(true),hold=.18,q=Math.max(0,(st-hold)/(1-hold)),e=q*q;fade=Math.min(1,q*1.4);
    const W=i=>{const a0=i*Math.PI/3+.2,a1=a0+Math.PI/3,p=a=>`${(C+170*Math.sin(a)).toFixed(1)},${(C-170*Math.cos(a)).toFixed(1)}`;return `<clipPath id="wd${i}"><polygon points="${C},${C} ${p(a0)} ${p((a0+a1)/2)} ${p(a1)}"/></clipPath>`};
    const crack=st<hold?st/hold:1;
    shatter=`<defs>${[0,1,2,3,4,5].map(W).join('')}</defs>`+[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3+.2+Math.PI/6,d=e*120,rot=(i%2?1:-1)*e*35;
      return `<g clip-path="url(#wd${i})" opacity="${(1-q).toFixed(3)}"><g transform="translate(${(Math.sin(a)*d).toFixed(1)} ${(-Math.cos(a)*d).toFixed(1)}) rotate(${rot.toFixed(1)} ${C} ${C})">${sig}</g></g>`}).join('')
      +[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3+.2;return `<path d="M${C} ${C} L${(C+120*Math.sin(a)*crack).toFixed(1)} ${(C-120*Math.cos(a)*crack).toFixed(1)}" stroke="#f4f0ff" stroke-width="1.4" opacity="${(st<hold?.9:.9*(1-q*3)).toFixed(2)}"/>`}).join('')
      +`<circle cx="${C}" cy="${C}" r="${(20+q*140).toFixed(1)}" fill="none" stroke="#f4f0ff" stroke-width="${(2*(1-q)).toFixed(2)}" opacity="${(st<hold?0:.6*(1-q)).toFixed(2)}"/>`}
  const m=`<defs><radialGradient id="sun"><stop offset="0" stop-color="#fff8e0"/><stop offset=".35" stop-color="${hue}" stop-opacity=".9"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient>
   <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter></defs>
   <g opacity="${fade.toFixed(3)}">${stars}${shards}${cons}${omenStars}
   <circle cx="${C}" cy="${C}" r="60" fill="${hue}" opacity="${S.dead?.03:.06+.08*f}" filter="url(#soft)"/>
   <path d="${ell}" fill="none" stroke="var(--line)" stroke-width="1.2"/>
   ${f>0?`<path d="${ell}" fill="none" stroke="${hue}" stroke-width="1.6" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" stroke-linecap="round" opacity=".85"/>`:''}
   <circle cx="${C}" cy="${C}" r="${(14+2*Math.sin(T*.8)).toFixed(2)}" fill="url(#sun)" opacity="${S.dead?.35:1}"/>
   ${f>0?`<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="3.2" fill="#e8e9fb"/><circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="7" fill="${hue}" opacity=".25"/>`:''}
   </g>${shatter}`;
  if(onlyMarkup)return m;svg.innerHTML=m;
}
const ASC_DUR=7500;
const ascP=()=>S.ascendAt&&Date.now()-S.ascendAt<ASC_DUR?(Date.now()-S.ascendAt)/ASC_DUR:null;
/* the divine look: a halo of light whose lit arc is the years left, rays, clouds and the prayers of worshippers rising */
function drawDivine(onlyMarkup){
  if(!onlyMarkup&&S.ascendPending&&owed<1&&!document.hidden){S.ascendPending=false;S.ascendAt=Date.now()}
  if(!onlyMarkup&&S.ascendPending)return drawCosmic();
  const a=onlyMarkup?null:ascP(),f=S.dead?0:Math.max(0,1-(age()-START_AGE)/(lifespan()-START_AGE)),C=110,T=performance.now()/1000;
  const gold='#c8901a',deep='#94650c';
  const P=(r,t)=>[C+r*Math.sin(t),C-r*Math.cos(t)];
  const rays=Array.from({length:24},(_,i)=>{const t=i*Math.PI/12+T*.03*spinK(),[x1,y1]=P(34,t),[x2,y2]=P(i%2?92:104,t);return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${gold}" stroke-width="${i%2?.6:1}" opacity="${(.14+.1*f).toFixed(2)}"/>`}).join('');
  const w=Math.max(worship(S.domain),worship(S.domain2)),nW=S.domain?Math.min(18,4+Math.round(w*20)):0;
  const prayers=Array.from({length:nW},(_,i)=>{const q=((T*.07+i*.618)%1),sx=C+((i*71)%150-75),x=sx+(C-sx)*q*q,y=228-(228-(C+18))*q,op=Math.sin(q*Math.PI)*.85;return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8-q).toFixed(2)}" fill="${gold}" opacity="${op.toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#ffe49a" opacity="${(op*.3).toFixed(2)}"/>`}).join('');
  const cloud=(cx,cy,k,drift)=>{const x=cx+Math.sin(T*.05+drift)*6;return `<g transform="translate(${x.toFixed(1)} ${cy}) scale(${k})" opacity=".95"><ellipse cx="0" cy="6" rx="46" ry="11" fill="#e7d9b8" opacity=".45"/><ellipse cx="-22" cy="0" rx="24" ry="13" fill="#fff"/><ellipse cx="4" cy="-6" rx="26" ry="17" fill="#fff"/><ellipse cx="28" cy="1" rx="20" ry="11" fill="#fff"/><ellipse cx="0" cy="5" rx="44" ry="9" fill="#fff"/></g>`};
  const o=orr(),placed=o.filter(Boolean).length;
  const omenPts=Array.from({length:placed},(_,i)=>{const [x,y]=P(84,(i+.5)*2*Math.PI/Math.max(placed,1));return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 -3 L.8 -.8 L3 0 L.8 .8 L0 3 L-.8 .8 L-3 0 L-.8 -.8Z" fill="${deep}" opacity=".55"/>`}).join('');
  const [px,py]=P(70,f*2*Math.PI);
  let m=`<defs><radialGradient id="dsun"><stop offset="0" stop-color="#fffef6"/><stop offset=".45" stop-color="#ffe6a0"/><stop offset="1" stop-color="#ffd66b" stop-opacity="0"/></radialGradient>
   <radialGradient id="dglow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
   <circle cx="${C}" cy="${C}" r="112" fill="url(#dglow)" opacity="${S.dead?.25:.5+.4*f}"/>
   <g fill="none">${rays}</g>
   ${cloud(48,184,1,0)}${cloud(176,196,.85,2)}${cloud(120,212,.7,4)}
   ${prayers}${omenPts}
   ${throne('vessel')?`<circle cx="${C}" cy="${C}" r="78" fill="none" stroke="${gold}" stroke-width=".9" opacity=".45"/>`:''}${throne('vessel2')?`<circle cx="${C}" cy="${C}" r="86" fill="none" stroke="${gold}" stroke-width=".7" opacity=".35" stroke-dasharray="2 4"/>`:''}
   <circle cx="${C}" cy="${C}" r="70" fill="none" stroke="var(--line)" stroke-width="2.4"/>
   ${f>0?`<circle cx="${C}" cy="${C}" r="70" fill="none" stroke="${gold}" stroke-width="2.6" stroke-linecap="round" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" transform="rotate(-90 ${C} ${C})"/>
   <circle cx="${C}" cy="${C}" r="70" fill="none" stroke="#ffe49a" stroke-width="9" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" transform="rotate(-90 ${C} ${C})" opacity=".35"/>
   <circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="3.4" fill="#fffef6" stroke="${gold}" stroke-width="1"/>`:''}
   <circle cx="${C}" cy="${C}" r="30" fill="none" stroke="${gold}" stroke-width=".8" opacity=".55"/>
   <circle cx="${C}" cy="${C}" r="${(22+2*Math.sin(T*.7)).toFixed(2)}" fill="url(#dsun)" opacity="${S.dead?.4:1}"/>`;
  if(onlyMarkup)return m;
  if(a!=null){/* the heavens turn to light: a point of light swells, floods everything white, and clouds part to show the new sky */
    const cos=drawCosmic(true),s1=Math.min(1,a/.4),flood=a<.4?s1*s1:a<.55?1:Math.max(0,1-(a-.55)/.45),part=Math.max(0,(a-.5)/.5);
    const beams=Array.from({length:16},(_,i)=>{const t=i*Math.PI/8+.1,[x,y]=P(20+180*s1,t);return `<path d="M${C} ${C} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#fffbe8" stroke-width="${(1+3*s1).toFixed(2)}" stroke-linecap="round" opacity="${(a<.45?.9*(1-s1*.6):0).toFixed(2)}"/>`}).join('');
    const clouds=[-1,1].map(sg=>`<g transform="translate(${(sg*part*170).toFixed(1)} 0)" opacity="${(1-part).toFixed(3)}">${cloud(C+sg*30,C-40,2.2,0)}${cloud(C+sg*40,C+40,2.6,1)}</g>`).join('');
    m=(a<.5?`<g opacity="${(1-s1).toFixed(3)}">${cos}</g>`:`<g opacity="${part.toFixed(3)}">${m}</g>`)+beams+`<defs><radialGradient id="flood"><stop offset="0" stop-color="#fffef8"/><stop offset=".55" stop-color="#fff6d6" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs><circle cx="${C}" cy="${C}" r="${(12+260*s1).toFixed(1)}" fill="url(#flood)" opacity="${Math.min(1,flood*1.3).toFixed(3)}"/>`+(a>=.5?clouds:'');
    document.getElementById('flash').style.opacity=(a<.3?0:a<.5?(a-.3)/.2:a<.62?1:Math.max(0,1-(a-.62)/.38)).toFixed(3);
  }else document.getElementById('flash').style.opacity=0;
  svg.innerHTML=m;
}
const VOID_DUR=8500,END_DUR=24000;
const voidP=()=>S.voidAt&&Date.now()-S.voidAt<VOID_DUR?(Date.now()-S.voidAt)/VOID_DUR:null;
const endP=()=>S.endAt&&Date.now()-S.endAt<END_DUR?(Date.now()-S.endAt)/END_DUR:null;
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
/* the abyss: an ink well. The dim cold ring is the years left; soft plumes of ink creep in from the dark as life runs down (they fade out at their bases), and a few whispers surface near the well. After the ending, the First Sigil burns there instead */
const WHISPERS=['give it back','we remember you','closer','stay','it is ours','down','sleep','you were never alone'];
function voidMarkup(f,T){
  const C=110,P=(r,a)=>[C+r*Math.sin(a),C-r*Math.cos(a)],k=spinK(),reach=1-f,n=10;
  const tend=Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n+.4+Math.sin(T*.05+i)*.05,r0=150,r1=92-reach*34+Math.sin(T*.25*k+i*2)*3,M=14,L=[],R=[];
    for(let j=0;j<=M;j++){const q=j/M,r=r0-(r0-r1)*q,aa=a+Math.sin(T*.18*k+i+q*3)*.09*q+Math.sin(q*2.4+i)*.12,w=(11+(i%3))*(1-q)**.8+.3,[x,y]=P(r,aa),nx=Math.cos(aa),ny=Math.sin(aa);L.push([x+nx*w,y+ny*w]);R.unshift([x-nx*w,y-ny*w])}
    const d='M'+L.concat(R).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')+'Z';
    return `<path d="${d}" fill="#000"/><path d="${d}" fill="none" stroke="#7b68a0" stroke-width=".5" opacity=".18"/>`}).join('');
  const ripples=[0,1,2].map(i=>{const q=1-(T*.08*k+i/3)%1;return `<circle cx="${C}" cy="${C}" r="${(8+q*36).toFixed(1)}" fill="none" stroke="#5d4a7e" stroke-width=".6" opacity="${(.35*(1-q)).toFixed(2)}"/>`}).join('');
  const [px,py]=P(84,f*2*Math.PI),g=(.08+.08*Math.sin(T*.7)).toFixed(2);
  const wh=S.dead||f<=0?'':[0,1,2,3].map(i=>{const q=(T*.03+i/4)%1,w=WHISPERS[(i+4*Math.floor(T*.03+i/4))%WHISPERS.length],a=i*1.7+2.2+q*.3,[x,y]=P(66+q*16,a);return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-family="IM Fell English,Georgia,serif" font-style="italic" font-size="7" fill="#6e6382" opacity="${(Math.sin(q*Math.PI)*.22).toFixed(3)}">${w}</text>`}).join('');
  return `<defs><filter id="vsm" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14"/><feGaussianBlur stdDeviation="1.6"/></filter>
   <filter id="vtb" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="5"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation="1.8"/></filter>
   <radialGradient id="vhz" cx="${C}" cy="${C}" r="150" gradientUnits="userSpaceOnUse"><stop offset=".3" stop-color="#2e2044" stop-opacity=".7"/><stop offset=".62" stop-color="#2a1d3d" stop-opacity=".42"/><stop offset="1" stop-color="#2a1d3d" stop-opacity="0"/></radialGradient>
   <radialGradient id="vfade" cx="${C}" cy="${C}" r="142" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 ${C*.18}) scale(1 .82)"><stop offset=".74" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
   <mask id="vmask" maskUnits="userSpaceOnUse" x="-40" y="-40" width="300" height="300"><rect x="-40" y="-40" width="300" height="300" fill="url(#vfade)"/></mask>
   <filter id="vbl"><feGaussianBlur stdDeviation="5"/></filter>
   <radialGradient id="vpl"><stop offset="0" stop-color="#0b0712"/><stop offset=".75" stop-color="#020203"/><stop offset="1" stop-color="#100b18"/></radialGradient></defs>
   <circle cx="${C}" cy="${C}" r="150" fill="url(#vhz)" opacity="${S.dead?.5:1}"/>
   <g style="transform-origin:110px 110px;transform:rotate(${(T*2.2*k%360).toFixed(1)}deg)" filter="url(#vsm)">
    <circle cx="${C}" cy="${C}" r="96" fill="none" stroke="#141019" stroke-width="6" opacity=".5"/>
    <circle cx="${C}" cy="${C}" r="84" fill="none" stroke="#0c0a10" stroke-width="9" opacity=".85"/>
    <circle cx="${C}" cy="${C}" r="70" fill="none" stroke="#141019" stroke-width="2" opacity=".6"/>
   </g>
   <g mask="url(#vmask)"><g filter="url(#vtb)" opacity=".95">${tend}</g></g>
   ${f>0?`<g filter="url(#vsm)"><circle cx="${C}" cy="${C}" r="84" fill="none" stroke="#4f3f6c" stroke-width="3.5" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" transform="rotate(-90 110 110)" opacity=".9"/></g>`:''}
   ${f>0?`<circle cx="${C}" cy="${C}" r="84" fill="none" stroke="#a99cc0" stroke-width="1" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" transform="rotate(-90 110 110)" opacity=".55"/>`:''}
   <circle cx="${C}" cy="${C}" r="60" fill="url(#vpl)"/>
   ${ripples}
   <g fill="none" stroke="#5d4a7e" stroke-width="1.1" opacity="${g}"><circle cx="${C}" cy="${C-6}" r="9"/><path d="M${C-10} ${C-25} A10 10 0 0 0 ${C+10} ${C-25} M${C} ${C+3} L${C} ${C+24} M${C-9} ${C+15} L${C+9} ${C+15}"/></g>
   ${f>0?`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6" fill="#a99cc0"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="#4f3f6c" opacity=".12"/>`:''}
   ${wh}`;
}
function firstSigil(T,k=1){
  return `<circle cx="110" cy="110" r="96" fill="#fff" opacity="${(.05*k).toFixed(3)}" filter="url(#vblur2)"/><g style="filter:grayscale(1) brightness(2.6)" opacity="${k.toFixed(3)}">${bareSigil()}</g>`;
}
/* the ending, full screen: the void swallows everything, every layer flashes past, the First Sigil is traced line by line, it ignites, and the work is finished */
const END_WORDS=[['Ash','#57e389'],['Sigils','#a970ff'],['Secrets','#c9c3d8'],['Blood','#d8483a'],['Stars','#7fd3ff'],['Gods','#ffd66b'],['The Deep','#b3a4d6']];
let endOn=false,endShake=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1;
const bareSigil=()=>drawCandle(true).replace(/<circle[^>]*filter="url\(#soft\)"[^>]*\/>/,'');
function traceSigil(p){let i=0;const m=bareSigil();const N=(m.match(/<(path|circle)\b/g)||[]).length||1;
  return m.replace(/<(path|circle)\b/g,(x,tag)=>{const k=i++,q=Math.max(0,Math.min(1,(p-k/N*.75)/.25));return `<${tag} pathLength="1" stroke-dasharray="${q.toFixed(3)} 1" style="opacity:${q>0?1:0}"`})}
function drawEnding(){
  const el=$('ending');
  if(!S.endModal){if(endOn){endOn=false;el.classList.remove('on');document.body.style.transform=''}return}
  if(!endOn){endOn=true;el.classList.add('on');$('endOk').hidden=true;$('endTitle').textContent='';$('endSub').textContent=''}
  const t=S.endAt?Date.now()-S.endAt:1e9,p=Math.min(1,t/END_DUR),T=performance.now()/1000,C=110,sv=$('endSvg'),w=$('endWord');
  // 1. the void swallows the page (0 to .14)
  const swallow=ease(p/.14);el.style.background=`rgba(0,0,0,${p<.14?swallow:1})`;
  document.body.style.transform=endShake&&p<.15?`translate(${(Math.sin(T*53)*6*swallow).toFixed(1)}px,${(Math.cos(T*47)*5*swallow).toFixed(1)}px)`:'';
  let m=`<defs><filter id="eb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><radialGradient id="eburst"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff6e0" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  if(p<.16){const k=1+5*ease(p/.16);m+=`<g transform="translate(${C} ${C}) rotate(${(p*900).toFixed(1)}) scale(${k.toFixed(3)}) translate(${-C} ${-C})" opacity="${(1-ease((p-.1)/.06)).toFixed(3)}">${voidMarkup(.6,T*4)}</g>`}
  // 2. silence, then a single point of light (.16 to .2)
  const pt=p>=.17&&p<.47;if(pt)m+=`<circle cx="${C}" cy="${C}" r="${(1.6+.6*Math.sin(T*3)).toFixed(2)}" fill="#fff"/><circle cx="${C}" cy="${C}" r="8" fill="#fff" opacity=".15" filter="url(#eb)"/>`;
  // 3. every layer flashes past (.2 to .45)
  if(p>=.2&&p<.45){const q=(p-.2)/.25*END_WORDS.length,i=Math.floor(q),f=q-i,[word,col]=END_WORDS[Math.min(i,END_WORDS.length-1)];w.textContent=word;w.style.color=col;w.style.opacity=(f<.25?f/.25:f>.75?(1-f)/.25:1).toFixed(3);w.style.textShadow=`0 0 40px ${col}`}
  else{w.textContent='';w.style.opacity=0}
  // 4. the First Sigil is traced line by line (.47 to .72)
  const tr=Math.max(0,Math.min(1,(p-.47)/.25));
  if(p>=.47){const lit=p>=.72;m+=`<circle cx="${C}" cy="${C}" r="100" fill="#fff" opacity="${(lit?.12:.04*tr).toFixed(3)}" filter="url(#eb)"/><g style="filter:grayscale(1) brightness(${lit?3:2.4})">${lit?bareSigil():traceSigil(tr)}</g>`}
  // 5. it ignites: a burst floods the screen (.72 to .84)
  if(p>=.72&&p<.86){const b=(p-.72)/.14,peak=b<.25?b/.25:1-(b-.25)/.75;
    m+=Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,L=60+400*ease(b);return `<path d="M${C} ${C} L${(C+L*Math.sin(a)).toFixed(1)} ${(C-L*Math.cos(a)).toFixed(1)}" stroke="#fff" stroke-width="${(3*(1-b)).toFixed(2)}" opacity="${(.8*(1-b)).toFixed(2)}"/>`}).join('')+`<circle cx="${C}" cy="${C}" r="${(20+700*ease(b*1.6)).toFixed(1)}" fill="url(#eburst)" opacity="${peak.toFixed(3)}"/>`;
    el.style.background=`rgb(${Math.round(255*peak)},${Math.round(252*peak)},${Math.round(244*peak)})`}
  // 6. the words, and the way back to the world (.86 on)
  if(p>=.86&&!$('endTitle').textContent){$('endTitle').textContent='The Great Work is finished';$('endSub').textContent='Out of the deep the soul drew the sigil it was given in its first life. It is the same sigil, and it is not: every life it has lived is in it now. The wheel stops. You may keep living as long as you like; Restart is open in Settings.'}
  const tx=ease((p-.86)/.1);$('endTitle').style.opacity=tx;$('endSub').style.opacity=tx;
  if(p>=.97&&$('endOk').hidden){$('endOk').hidden=false;$('endOk').focus()}
  sv.innerHTML=m;
}
function drawVoid(){
  if(S.voidPending&&owed<1&&!document.hidden){S.voidPending=false;S.voidAt=Date.now()}
  if(S.voidPending)return drawDivine();
  const a=voidP(),e=endP(),f=S.dead?0:Math.max(0,1-(age()-START_AGE)/(lifespan()-START_AGE)),C=110,T=performance.now()/1000,fl=document.getElementById('flash');
  const defs=`<defs><filter id="vblur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
  let m=S.completed&&!S.endModal?defs+`<g opacity=".25">${voidMarkup(0,T)}</g>`+firstSigil(T):voidMarkup(f,T);
  if(a!=null){/* a darkness opens in the light, swallows the heavens in a spiral, and the void is left */
    const pull=ease(a/.55),hole=ease(a/.3),rise=ease((a-.55)/.45),swirl=pull*720;
    const div=drawDivine(true);
    m=(a<.6?`<g transform="translate(${C} ${C}) rotate(${swirl.toFixed(1)}) scale(${(1-pull).toFixed(3)}) translate(${-C} ${-C})" opacity="${(1-pull*.9).toFixed(3)}">${div}</g>`:'')
     +(a<.6?`<circle cx="${C}" cy="${C}" r="${(2+60*hole*(1-pull*.5)).toFixed(1)}" fill="#000"/><circle cx="${C}" cy="${C}" r="${(4+62*hole*(1-pull*.5)).toFixed(1)}" fill="none" stroke="#5d4a7e" stroke-width="1.5" opacity="${(hole*.8).toFixed(2)}"/>`:'')
     +(rise>0?`<g opacity="${rise.toFixed(3)}">${voidMarkup(f,T)}</g>`:'');
    fl.style.background='radial-gradient(circle at 50% 40%,#0b0712 0,#030204 60%,#000 100%)';
    fl.style.opacity=(a<.25?0:a<.45?(a-.25)/.2:a<.6?1:Math.max(0,1-(a-.6)/.4)).toFixed(3);
  }else{fl.style.opacity=0;fl.style.background=''}
  drawEnding();
  svg.innerHTML=m;
}
