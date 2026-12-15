const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:360,height:640},deviceScaleFactor:3});
 await p.goto('file://'+__dirname+'/compose.html'); await p.evaluate(()=>document.fonts.ready);
 fs.mkdirSync(__dirname+'/frames',{recursive:true});
 const only=process.argv[2]?process.argv[2].split(',').map(Number):null;
 for (let f=0; f<978; f++){ if(only && !only.includes(f)) continue; await p.evaluate(f=>window.render(f),f); await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:`${__dirname}/frames/${String(f).padStart(4,'0')}.png`}); }
 await b.close(); })();
