const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');const fs=require('node:fs');
(async()=>{
 const {saveEvaluation}=await import(pathToFileURL(path.resolve(__dirname,'../frontend/src/evaluationArchive.js')));
 let saved;saveEvaluation({address:'123 Evidence Test Lane',analysisLevel:'inclusive',hvac:'Heat Pump (Electric)',provenance:{hvac:{origin:'user-confirmed'}}},{total:200,scores:{energy:50,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}},{getItem:()=>null,setItem:(key,value)=>{saved={key,value}}});
 const entries=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../backend/app/data/help_guide.json'),'utf8'));
 const browser=await chromium.launch({channel:'chrome',headless:true});try {for(const [width,mode] of [[390,'mobile'],[1440,'desktop']]) {
 const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(10000);page.on('pageerror',e=>console.error('PAGE ERROR:',e.message));
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),saved);
 await page.route(/\/api\/(?!client\.js)/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(r.request().url().includes('/help/guide')?{topics:entries,faqs:entries.filter(e=>e.faq)}:[])}));
 await page.goto('http://127.0.0.1:5193/?view='+mode);
 await page.getByRole('button',{name:'My Scores',exact:true}).click().catch(async e=>{console.error((await page.locator('body').innerText()).slice(0,1200));throw e;});
 await page.getByRole('button',{name:/ARCHIVE/i}).click();
 await page.getByRole('button',{name:'View saved score',exact:true}).click();
 await page.getByRole('button',{name:'Review missing details',exact:true}).click();
 if(mode==='mobile') await page.locator('.evidenceChecklist > details').filter({has:page.locator('summary').filter({hasText:/^Energy/})}).locator('summary').first().click();
 for(const [label,expected] of [['Insulation-Attic',['None','R-13','R-34 plus']],['Insulation-Walls',['Unknown','R-13','R-19','Greater than R-19']]]) {
 const field=page.locator('label').filter({has:page.getByText(label,{exact:true})}).locator('select');
 assert.equal(await field.evaluate(el=>el.tagName),'SELECT');
 const options=await field.locator('option').allTextContents();
 for(const value of expected) {
  assert.ok(options.includes(value));await field.selectOption(value);assert.equal(await field.inputValue(),value);
 }
 }
 await page.getByText('Insulation-Attic',{exact:true}).scrollIntoViewIfNeeded();await page.screenshot({path:'output/insulation-'+mode+'.png',fullPage:true});console.log(mode+' attic and wall insulation dropdowns passed');await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
