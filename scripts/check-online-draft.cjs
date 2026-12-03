const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');const fs=require('node:fs');
(async()=>{
 const {saveEvaluation}=await import(pathToFileURL(path.resolve(__dirname,'../frontend/src/evaluationArchive.js')));
 let saved;saveEvaluation({address:'123 Evidence Test Lane',analysisLevel:'inclusive',hvac:'Heat Pump (Electric)',provenance:{hvac:{origin:'user-confirmed'}}},{total:200,scores:{energy:50,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}},{getItem:()=>null,setItem:(key,value)=>{saved={key,value}}});
 const entries=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../backend/app/data/help_guide.json'),'utf8'));
 const browser=await chromium.launch({channel:'chrome',headless:true});try {for(const [width,mode] of [[390,'mobile']]) {
 const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(10000);page.on('pageerror',e=>console.error('PAGE ERROR:',e.message));
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),saved);
 await page.route(/\/api\/(?!client\.js)/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(r.request().url().includes('/help/guide')?{topics:entries,faqs:entries.filter(e=>e.faq)}:[])}));
 await page.goto('http://127.0.0.1:5193/?view='+mode);
 await page.getByRole('button',{name:'My Scores',exact:true}).click().catch(async e=>{console.error((await page.locator('body').innerText()).slice(0,1200));throw e;});
 await page.getByRole('button',{name:/ARCHIVE/i}).click();
 await page.getByRole('button',{name:'View saved score',exact:true}).click();
 await page.getByRole('button',{name:'Review missing details',exact:true}).click();
 if(mode==='mobile') await page.locator('.evidenceChecklist > details').filter({has:page.locator('summary').filter({hasText:/^Energy/})}).locator('summary').first().click();

 const save=page.locator('.mobileDraftBar').getByRole('button',{name:'Save draft',exact:true});
 let online;
 await page.route('**/api/analysis-draft',async route=>{
  const req=route.request();assert.match(req.headers().authorization,/^Bearer [a-f0-9]{64}$/);
  if(req.method()==='PUT') online={version:1,savedAt:new Date().toISOString(),home:req.postDataJSON().home};
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(online)});
 });
 await page.locator('label').filter({has:page.getByText('HVAC age',{exact:true})}).locator('select').selectOption('6-10 years');
 await page.locator('.depthReview').evaluate(el=>el.scrollTop=el.scrollHeight);
 const box=await save.boundingBox();assert.ok(box.y>=0&&box.y+box.height<=1000,'Save stays visible after scrolling');
 await save.click();await page.locator('.mobileDraftBar').getByText('Draft saved online and on this device.',{exact:true}).waitFor();
 assert.equal(online.home.hvacAge,'6-10 years');assert.equal(online.home.exteriorPhoto,undefined);
 const link=await page.locator('.mobileDraftBar a').getAttribute('href');
 await page.locator('.mobileDraftBar summary').click();
 await page.screenshot({path:path.resolve('.impeccable/review/mobile-draft-save.png')});
 await page.route('**/api/analysis-draft',route=>route.fulfill({status:503,body:'{}'}));
 await save.click();await page.locator('.mobileDraftBar').getByRole('alert').filter({hasText:'Saved on this device only'}).waitFor();
 await page.unroute('**/api/analysis-draft');
 await page.route('**/api/analysis-draft',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(online)}));
 await page.goto(link);
 await page.getByRole('button',{name:'Resume online draft',exact:true}).click();
 await page.getByRole('heading',{name:'Document Your Home',exact:true}).waitFor();
 assert.equal(await page.locator('label').filter({has:page.getByText('HVAC age',{exact:true})}).locator('select').inputValue(),'6-10 years');
 console.log('mobile online save, offline fallback, recovery and persistent save passed');await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
