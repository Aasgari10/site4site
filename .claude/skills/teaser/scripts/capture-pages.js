const { chromium } = require('playwright');
const URL='http://localhost:5173/resumes/new?view=site&site=escape-site', HIDE='.ws-bar,.ws-float,.ws-form-note{display:none!important}';
async function warm(p){ await p.evaluate(async()=>{const v=document.querySelector('.ws-view'); for(let y=0;y<v.scrollHeight;y+=400){v.scrollTop=y; await new Promise(r=>setTimeout(r,40));} v.scrollTop=0;}); await p.waitForTimeout(1000); }
async function open(p){ await p.goto(URL,{waitUntil:'networkidle'}); await p.addStyleTag({content:HIDE}); await p.waitForTimeout(1200); await warm(p); }
async function go(p,t){ await p.evaluate(t=>[...document.querySelectorAll('.ws-view a')].find(a=>a.textContent.trim()===t).click(),t); await p.waitForTimeout(1500); await warm(p); }
const view=async p=>p.evaluate(()=>{const b=document.querySelector('.ws-view').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:Math.min(b.height,innerHeight-b.y)}});
async function at(p,file,y){ await p.evaluate(y=>{document.querySelector('.ws-view').scrollTop=y},y); await p.waitForTimeout(600); await p.screenshot({path:file,clip:await view(p)}); }
async function yOf(p,text){ return p.evaluate(t=>{const v=document.querySelector('.ws-view'); const el=[...v.querySelectorAll('h1,h2,h3')].find(e=>e.textContent.includes(t)); return el? Math.max(0,el.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 120):-1},text); }
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1440,height:1700}}); const p=await c.newPage();
 await open(p); await at(p,'t-h0.png',0);
 const heads=await p.evaluate(()=>[...document.querySelectorAll('.ws-view h1,.ws-view h2')].map(e=>e.textContent.trim().slice(0,30)));
 console.log(JSON.stringify(heads), await p.evaluate(()=>document.querySelector('.ws-view').scrollHeight));
 let y=await yOf(p,'ماجرای فرار'); await at(p,'t-h1.png',y); y=await yOf(p,'اتاق‌های ما'); await at(p,'t-h2.png',y);
 await open(p); await go(p,'اتاق‌ها'); await at(p,'t-r0.png',0);
 await open(p); await go(p,'رزرو اتاق'); await at(p,'t-b0.png',150);
 await open(p); await go(p,'رویدادها'); await at(p,'t-e0.png',0);
 await open(p); await go(p,'درباره‌ی ما'); await at(p,'t-a0.png',0);
 await b.close(); console.log('ok'); })();
