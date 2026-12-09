// usage: node tools/check-saves.js [file]
// Loads each test save in saves/ into the built game, lets it run a few seconds,
// opens every visible tab, and reports page errors and whether the save under
// ashborn.v1 still parses.
const p=require('puppeteer-core'),fs=require('fs'),path=require('path');
const SRC=process.argv[2]||path.join(__dirname,'../dist/index.html');
const dir=path.join(__dirname,'../saves');
(async()=>{const b=await p.launch({executablePath:(process.env.CHROME||"/usr/bin/google-chrome"),args:['--no-sandbox']});let bad=0;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt'))){
 const st=JSON.parse(Buffer.from(fs.readFileSync(path.join(dir,f),'utf8').trim().slice(9),'base64').toString());st.t=Date.now();
 const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.evaluateOnNewDocument(s=>{if(!sessionStorage.done){localStorage.clear();localStorage.setItem('ashborn.v1',s);sessionStorage.done=1}},JSON.stringify(st));
 await pg.goto('file://'+path.resolve(SRC));await new Promise(r=>setTimeout(r,3000));
 const tabs=await pg.$$eval('[role=tab]:not([hidden])',t=>t.map(x=>x.dataset.tab));
 for(const t of tabs){await pg.click(`[data-tab="${t}"]`).catch(()=>{});await new Promise(r=>setTimeout(r,150))}
 await pg.evaluate(()=>dispatchEvent(new Event('beforeunload')));
 const out=await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ashborn.v1'));return {lives:s.lives,day:Math.floor(s.day),keys:Object.keys(s).length}});
 if(errs.length)bad++;console.log(f.padEnd(20),JSON.stringify(out),'tabs',tabs.length,'errors',JSON.stringify(errs));await pg.close()}
await b.close();process.exit(bad?1:0)})();
