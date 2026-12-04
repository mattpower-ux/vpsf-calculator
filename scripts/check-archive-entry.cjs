const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const {saveEvaluation}=await import(pathToFileURL(path.resolve('frontend/src/evaluationArchive.js')));
 const {saveAnalysisDraft}=await import(pathToFileURL(path.resolve('frontend/src/analysisDraft.js')));
 const saved={};const storage={getItem:key=>saved[key]||null,setItem:(key,value)=>saved[key]=value};
 const home={address:'123 Archive Test Lane',analysisLevel:'inclusive'};
 const result={total:200,scores:{energy:50,water:20,health:40,resilience:20,carbon:30,financial:40,community:0}};
 saveEvaluation(home,result,storage);saveEvaluation({...home,address:'456 Second Property'},result,storage);saveAnalysisDraft({...home,address:'789 Draft Home'},storage);
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const [width,mode] of [[390,'mobile'],[1440,'desktop']]){
  const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(5000);
  await page.addInitScript(saved=>Object.entries(saved).forEach(([k,v])=>localStorage.setItem(k,v)),saved);
  await page.route(/\/api\/(?!client\.js)/,r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  await page.goto((process.env.TEST_BASE_URL||'http://127.0.0.1:5193/')+'?view='+mode);
  const archive=page.getByRole('button',{name:'Archived Scores',exact:true});await archive.waitFor();
  assert.equal(await page.getByRole('button',{name:'Resume draft',exact:true}).count(),0);
  assert.ok(await archive.evaluate(el=>Boolean(document.querySelector('.existingHomeCard').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)));
  await archive.click();await page.getByRole('heading',{name:'Archived Scores',exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'View saved score',exact:true}).count(),2);
  await page.screenshot({path:'output/archived-scores-'+mode+'.png',fullPage:true});
  await page.getByRole('button',{name:'Back to address search',exact:true}).click();await archive.waitFor();
  await archive.click();await page.getByRole('button',{name:'Resume draft',exact:true}).click();
  await page.locator(mode==='desktop'?'.desktopPillarWizard':'.depthReview').waitFor();
  await page.getByRole('button',{name:'My Scores',exact:true}).click();
  await page.getByRole('button',{name:'Archived Scores',exact:true}).click();
  await page.getByRole('button',{name:'Back to My Scores',exact:true}).click();
  await page.getByRole('button',{name:'Archived Scores',exact:true}).click();
  await page.locator('article').filter({hasText:'456 Second Property'}).getByRole('button',{name:'View saved score',exact:true}).click();
  await page.getByRole('heading',{name:'VPSF Score Overview',exact:true}).waitFor();
  console.log(mode+' archive placement, two saved properties, resume and return navigation passed');await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
