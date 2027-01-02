// Kare kare render: node render.js sayfa.html kare_klasoru sure_sn [test,saniyeleri]
// Sayfada duraklatılmış bir GSAP timeline, window.seek(t) ve window.ready=true olmalı.
// Sonra: ffmpeg -framerate 30 -i kare_klasoru/%05d.png -i ses.mp3 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest video.mp4
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
(async()=>{const [page_,outdir,dur,test]=process.argv.slice(2);fs.mkdirSync(outdir,{recursive:true});
  const browser=await chromium.launch({args:['--allow-file-access-from-files']});
  const page=await browser.newPage({viewport:{width:1080,height:1920}});
  page.on('pageerror',e=>console.log('HATA',e.message));
  await page.goto('file://'+path.resolve(page_));await page.waitForFunction(()=>window.ready===true);await page.evaluate(()=>document.fonts.ready);
  const times=test?test.split(',').map(Number):[...Array(Math.round(Number(dur)*30)).keys()].map(i=>i/30);
  for(let i=0;i<times.length;i++){await page.evaluate(t=>window.seek(t),times[i]);
    await page.screenshot({path:path.join(outdir,test?`t_${times[i]}.png`:`${String(i+1).padStart(5,'0')}.png`)});}
  await browser.close();console.log('kare',times.length);})();
