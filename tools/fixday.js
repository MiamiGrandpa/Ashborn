// sets the endgame test save so its life ends ~150 s from load at 1x, with a birth snapshot so challenges can begin mid-life
const p=require('puppeteer-core'),fs=require('fs');fs.writeFileSync(require("os").tmpdir()+"/shotcopy.html",fs.readFileSync(require("path").join(__dirname,"../dist/index.html"),"utf8").replace("let acc=0,last=performance.now();","window.G={lifespan,quick,godSpeed,vigilSnapTake};let acc=0,last=performance.now();"));
(async()=>{const b=await p.launch({executablePath:(process.env.CHROME||"/usr/bin/google-chrome"),args:['--no-sandbox']});
const f=require("path").join(__dirname,"../saves/endgame-test.txt");const st=JSON.parse(Buffer.from(fs.readFileSync(f,'utf8').trim().slice(9),'base64').toString());st.t=Date.now();st.day=0;
let pg=await b.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.evaluateOnNewDocument(s=>{if(!sessionStorage.done){localStorage.setItem('ashborn.v1',s);sessionStorage.done=1}},JSON.stringify(st));
await pg.goto("file://"+require("os").tmpdir()+"/shotcopy.html");await new Promise(r=>setTimeout(r,800));
const r=await pg.evaluate(()=>({L:G.lifespan(),q:G.quick(),g:G.godSpeed(),snap:G.vigilSnapTake()}));st.vigilSnap=r.snap;delete r.snap;console.log(r);
const remYears=150*20*r.q/365;st.day=Math.round((r.L-14-remYears)*365);st.t=Date.now();
const code='ASHBORN1:'+Buffer.from(JSON.stringify(st),'utf8').toString('base64');fs.writeFileSync(f,code+'\n');console.log('day',st.day,'years left',remYears);await b.close()})();
