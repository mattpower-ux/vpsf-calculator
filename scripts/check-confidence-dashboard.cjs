const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');const fs=require('node:fs');
(async()=>{
 const {saveEvaluation}=await import(pathToFileURL(path.resolve(__dirname,'../frontend/src/evaluationArchive.js')));
 let saved;saveEvaluation({address:'123 Evidence Test Lane',analysisLevel:'inclusive',hvac:'Heat Pump (Electric)',provenance:{hvac:{origin:'user-confirmed'}}},{total:200,scores:{energy:50,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}},{getItem:()=>null,setItem:(key,value)=>{saved={key,value}}});
 const entries=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../backend/app/data/help_guide.json'),'utf8'));
 const browser=await chromium.launch({channel:'chrome',headless:true});try {for(const [width,mode] of [[1440,'mobile'],[390,'mobile'],[320,'mobile'],[1440,'desktop']]) {
 const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(10000);page.on('pageerror',e=>console.error('PAGE ERROR:',e.message));
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),saved);
 await page.route(/\/api\/(?!client\.js)/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(r.request().url().includes('/help/guide')?{topics:entries,faqs:entries.filter(e=>e.faq)}:[])}));
 await page.goto('http://127.0.0.1:5193/?view='+mode);
 await page.getByRole('button',{name:'My Scores',exact:true}).click().catch(async e=>{console.error((await page.locator('body').innerText()).slice(0,1200));throw e;});
 await page.getByRole('button',{name:/ARCHIVE/i}).click();
 await page.getByRole('button',{name:'View saved score',exact:true}).click();
 await page.getByRole('meter',{name:'Data Confidence'}).waitFor();
 assert.equal(await page.getByRole('meter').getAttribute('aria-valuenow'),'1');
 assert.equal(await page.locator('.dashboardReportPanel').evaluate(el=>el.scrollHeight > el.clientHeight+1),false,'score panel must not clip its contents');
 const panel=await page.locator('.dashboardReportPanel').boundingBox();
 for(const selector of ['.scoreOverviewCopy','.dataConfidence','.pillarGrid']) {
  const box=await page.locator(selector).boundingBox();
  assert.ok(box.x >= panel.x && box.x+box.width <= panel.x+panel.width+1, mode+' '+width+' '+selector+' must fit inside the score panel');
 }
 await page.getByRole('heading',{name:'Data Confidence',exact:true}).scrollIntoViewIfNeeded();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.screenshot({path:path.resolve(__dirname,'../.impeccable/review/confidence-dashboard-'+mode+'-'+width+'.png'),fullPage:true});
 await page.getByRole('button',{name:'Review missing details',exact:true}).click();
 await page.getByRole('heading',{name:mode==='desktop'?'Energy':'Document Your Home',exact:true}).waitFor();
 await page.getByRole('button',{name:'Help?',exact:true}).click();
 await page.getByText('What does Data Confidence tell me about my score?',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Browse the full guide'}).click();
 await page.getByRole('heading',{name:/guide/i}).first().waitFor();
 assert.equal(await page.getByText('Basic and Superior',{exact:true}).count(),0);
 console.log(width+' real dashboard confidence, review navigation, Help and Guide passed');await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
