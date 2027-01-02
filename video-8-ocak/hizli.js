// render.js'nin paralel hali: node hizli.js sayfa.html kareler  -> süreyi sayfadan okur, olaylar.json yazar
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
(async()=>{const [s,o]=process.argv.slice(2);fs.rmSync(o,{recursive:true,force:true});fs.mkdirSync(o,{recursive:true});const b=await chromium.launch({args:['--allow-file-access-from-files']});
const ac=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('file://'+path.resolve(s));await p.waitForFunction(()=>window.ready===true);return p;};
const P=await Promise.all([ac(),ac(),ac(),ac()]);const [L,ol]=await P[0].evaluate(()=>[SURE,OLAY]);fs.writeFileSync(path.join(path.dirname(s),'olaylar.json'),JSON.stringify(ol));
const n=Math.round(L*30);let i=0;await Promise.all(P.map(async p=>{while(i<n){const k=i++;await p.evaluate(t=>window.seek(t),k/30);await p.screenshot({path:`${o}/${String(k+1).padStart(5,'0')}.png`});}}));await b.close();console.log('kare',n);})();
