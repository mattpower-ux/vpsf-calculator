const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');const fs=require('node:fs');
(async()=>{
 const {saveEvaluation}=await import(pathToFileURL(path.resolve(__dirname,'../frontend/src/evaluationArchive.js')));
 let saved;saveEvaluation({address:'53017 Double View Lane',city:'Idyllwild',state:'CA',zip:'92549',analysisLevel:'inclusive',hvac:'Heat Pump (Electric)',provenance:{hvac:{origin:'user-confirmed'}}},{total:200,scores:{energy:50,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}},{getItem:()=>null,setItem:(key,value)=>{saved={key,value}}});
 const entries=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../backend/app/data/help_guide.json'),'utf8'));
 const browser=await chromium.launch({channel:'chrome',headless:true});try {for(const [width,mode] of [[1440,'mobile'],[390,'mobile'],[320,'mobile']]) {
 const page=await browser.newPage({viewport:{width,height:740}});page.setDefaultTimeout(10000);page.on('pageerror',e=>console.error('PAGE ERROR:',e.message));
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),saved);
 await page.route(/\/api\/(?!client\.js)/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(r.request().url().includes('/help/guide')?{topics:entries,faqs:entries.filter(e=>e.faq)}:[])}));
 await page.goto('http://127.0.0.1:5193/?view='+mode);
 await page.getByRole('button',{name:'My Scores',exact:true}).click().catch(async e=>{console.error((await page.locator('body').innerText()).slice(0,1200));throw e;});
 await page.getByRole('button',{name:/ARCHIVE/i}).click();
 await page.getByRole('button',{name:'View saved score',exact:true}).click();
 await page.getByRole('button',{name:'My Scores',exact:true}).click();
 await page.getByRole('button',{name:'VPSF Report Card',exact:true}).click();
 const fit=await page.locator('.homeLabel').evaluate(el=>{const screen=el.closest('.screen');return {card:el.getBoundingClientRect().toJSON(),screen:screen.getBoundingClientRect().toJSON()};});
 assert.ok(fit.card.bottom <= fit.screen.bottom+1,JSON.stringify({width,mode,fit}));
 await page.screenshot({path:path.resolve(__dirname,'../.impeccable/review/report-fit-'+mode+'-'+width+'.png')});
 assert.equal(await page.locator('.labelPillar').count(),7);
 await page.getByRole('button',{name:'Print Options',exact:true}).click();
 await page.getByRole('button',{name:/^Print Scorecard Only/}).waitFor();
 await page.getByRole('button',{name:/^Print Full Report/}).waitFor();
 await page.getByRole('button',{name:/^Print Scorecard Only/}).click();
 await page.getByLabel('Email address',{exact:false}).waitFor();
 const dialog=await page.locator('.printOptionsPanel').boundingBox();
 assert.ok(dialog.x>=0 && dialog.x+dialog.width<=width && dialog.y+dialog.height<=740,'print panel stays in viewport');
 await page.screenshot({path:path.resolve(__dirname,'../.impeccable/review/report-print-'+mode+'-'+width+'.png')});
 console.log(mode+' '+width+' report card and Print Options fit');await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
