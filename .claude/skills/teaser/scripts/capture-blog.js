const { chromium } = require('playwright');
const URL='http://localhost:5173/resumes/new?view=site&site=escape-site', HIDE='.ws-bar,.ws-float,.ws-form-note{display:none!important}';
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1440,height:1700}}); const p=await c.newPage();
 for (const [path,file] of [['/blog/b1','new/blog1.png'],['/blog/b2','new/blog2.png'],['/blog/b3','new/blog3.png']]) {
  await p.goto(URL,{waitUntil:'networkidle'}); await p.waitForTimeout(1200);
  await p.evaluate(path=>{const s=document.querySelector('.ws-select'); s.value=path; s.dispatchEvent(new Event('change',{bubbles:true}));},path); await p.waitForTimeout(1800);
  await p.addStyleTag({content:HIDE}); await p.waitForTimeout(400);
  await p.evaluate(async()=>{const v=document.querySelector('.ws-view'); for(let y=0;y<v.scrollHeight;y+=400){v.scrollTop=y; await new Promise(r=>setTimeout(r,40));} v.scrollTop=0;}); await p.waitForTimeout(900);
  const r=await p.evaluate(()=>{const b=document.querySelector('.ws-view').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:Math.min(b.height,innerHeight-b.y)}});
  await p.screenshot({path:file,clip:r}); }
 await b.close(); console.log('ok'); })();
