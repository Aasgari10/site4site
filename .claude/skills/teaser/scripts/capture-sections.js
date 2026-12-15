const { chromium } = require('playwright');
const URL='http://localhost:5173/resumes/new?view=site&site=escape-site', HIDE='.ws-bar,.ws-float,.ws-form-note{display:none!important}';
async function warm(p){ await p.evaluate(async()=>{const v=document.querySelector('.ws-view'); for(let y=0;y<v.scrollHeight;y+=400){v.scrollTop=y; await new Promise(r=>setTimeout(r,40));} v.scrollTop=0;}); await p.waitForTimeout(1000); }
async function open(p){ await p.goto(URL,{waitUntil:'networkidle'}); await p.addStyleTag({content:HIDE}); await p.waitForTimeout(1200); await warm(p); }
async function go(p,t){ await p.evaluate(t=>[...document.querySelectorAll('.ws-view a')].find(a=>a.textContent.trim()===t).click(),t); await p.waitForTimeout(1500); await warm(p); }
const view=async p=>p.evaluate(()=>{const b=document.querySelector('.ws-view').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:Math.min(b.height,innerHeight-b.y)}});
async function at(p,file,y){ await p.evaluate(y=>{document.querySelector('.ws-view').scrollTop=y},y); await p.waitForTimeout(600); await p.screenshot({path:file,clip:await view(p)}); }
async function yOf(p,text){ return p.evaluate(t=>{const v=document.querySelector('.ws-view'); const el=[...v.querySelectorAll('h1,h2,h3')].find(e=>e.textContent.includes(t)); return el? Math.max(0,el.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 80):-1},text); }
(async()=>{ const b=await chromium.launch(); let c=await b.newContext({viewport:{width:1440,height:1700}}); let p=await c.newPage();
 await open(p);
 for (const [f,h] of [['team','نسل تازه'],['fit','مناسب‌اند'],['puzzle','معماها'],['quotes','بازیکن‌ها'],['faq','پاسخ همه'],['gift','بهترین هدیه']]) { const y=await yOf(p,h); console.log(f,y); await at(p,`new/${f}.png`,y); }
 await open(p); await p.evaluate(()=>[...document.querySelectorAll('.ws-view a')].find(a=>a.textContent.trim()==='فرار از زندان').click()); await p.waitForTimeout(1500); await warm(p); await at(p,'new/room.png',0); await at(p,'new/room2.png',1100);
 await open(p); await go(p,'تماس با ما'); await at(p,'new/contact.png',0);
 await c.close();
 // admin panel at 1440x900
 c=await b.newContext({viewport:{width:1440,height:900}}); p=await c.newPage();
 await p.goto(URL,{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
 await p.evaluate(()=>[...document.querySelectorAll('.ws-bar button, .ws-bar a')].find(e=>e.textContent.includes('مدیریت')).click()); await p.waitForTimeout(2000);
 await p.addStyleTag({content:'[class*="demo"],[class*="Demo"]{display:none!important}'});
 const tab=async(t,f)=>{ await p.evaluate(t=>[...document.querySelectorAll('button,a')].find(e=>e.textContent.trim().includes(t)).click(),t); await p.waitForTimeout(1500); await p.screenshot({path:f}); };
 await p.screenshot({path:'new/p-dash.png'});
 await tab('پیام‌ها و نوبت‌ها','new/p-msgs.png'); await tab('تقویم سانس‌ها','new/p-cal.png'); await tab('اتاق‌ها','new/p-rooms.png'); await tab('گزارش‌ها','new/p-report.png');
 await b.close(); console.log('ok'); })();
