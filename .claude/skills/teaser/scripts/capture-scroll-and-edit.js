const { chromium } = require('playwright'); const fs=require('fs');
const URL='http://localhost:5173/resumes/new?view=site&site=escape-site', HIDE='.ws-bar,.ws-float,.ws-form-note{display:none!important}';
const pad=n=>String(n).padStart(4,'0');
async function warm(p){ await p.evaluate(async()=>{const v=document.querySelector('.ws-view'); for(let y=0;y<v.scrollHeight;y+=400){v.scrollTop=y; await new Promise(r=>setTimeout(r,40));} v.scrollTop=0;}); await p.waitForTimeout(1000); }
async function open(p,hide=true){ await p.goto(URL,{waitUntil:'networkidle'}); if(hide) await p.addStyleTag({content:HIDE}); await p.waitForTimeout(1200); await warm(p); }
const view=async p=>p.evaluate(()=>{const b=document.querySelector('.ws-view').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:Math.min(b.height,innerHeight-b.y)}});
async function scrollFilm(p,dir,n,y1){ fs.mkdirSync(dir,{recursive:true}); const r=await view(p);
 for(let f=0;f<n;f++){const k=f/(n-1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; await p.evaluate(y=>{document.querySelector('.ws-view').scrollTop=y},Math.round(y1*e)); await p.waitForTimeout(25); await p.screenshot({path:`${dir}/${pad(f)}.png`,clip:r});} }
async function go(p,t){ await p.evaluate(t=>[...document.querySelectorAll('.ws-view a')].find(a=>a.textContent.trim()===t).click(),t); await p.waitForTimeout(1500); await warm(p); }
(async()=>{ const b=await chromium.launch();
 // desktop scroll of the home page
 let c=await b.newContext({viewport:{width:1440,height:900}}); let p=await c.newPage();
 await open(p); await p.screenshot({path:'d-home.png',clip:await view(p)}); await scrollFilm(p,'dscroll',120,2600);
 // stills: rooms, booking (top and calendar)
 await open(p); await go(p,'اتاق‌ها'); await p.screenshot({path:'s-rooms.png',clip:await view(p)});
 await p.evaluate(()=>{document.querySelector('.ws-view').scrollTop=700}); await p.waitForTimeout(500); await p.screenshot({path:'s-rooms2.png',clip:await view(p)});
 await open(p); await go(p,'رزرو اتاق'); await p.evaluate(()=>{document.querySelector('.ws-view').scrollTop=250}); await p.waitForTimeout(500); await p.screenshot({path:'s-book.png',clip:await view(p)});
 await p.evaluate(()=>{document.querySelector('.ws-view').scrollTop=750}); await p.waitForTimeout(500); await p.screenshot({path:'s-cal.png',clip:await view(p)});
 await c.close();
 // live edit (editor bar visible)
 c=await b.newContext({viewport:{width:1440,height:900}}); p=await c.newPage(); fs.mkdirSync('edit',{recursive:true});
 await p.goto(URL,{waitUntil:'networkidle'}); await p.waitForTimeout(1200); await warm(p);
 let n=0; const s=async()=>p.screenshot({path:`edit/${pad(n++)}.png`});
 await s(); await p.click('.ws-edit'); await p.waitForTimeout(700); await s();
 const h=await p.evaluate(()=>{const el=document.querySelector('[data-edit="site.shop.heroTitle"]'); const r=el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}});
 await p.mouse.click(h.x,h.y); await p.waitForTimeout(500); await s();
 for (const ch of [...'۶۰ دقیقه تا آزادی']) { await p.keyboard.type(ch); await p.waitForTimeout(60); await s(); }
 await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ثبت').click()); await p.waitForTimeout(700); await s();
 await p.click('.ws-edit'); await p.waitForTimeout(600); await s();
 console.log('edit frames',n); await c.close();
 // mobile scroll
 c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}); p=await c.newPage();
 await open(p); await scrollFilm(p,'mscroll',75,1800); await c.close();
 await b.close(); console.log('ok'); })();
